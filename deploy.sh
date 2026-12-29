#!/usr/bin/env bash
set -Eeuo pipefail

# =========================================================
# C.C.HOUSE - DEPLOY API + ADMIN (an toàn, giữ nguyên production config)
#
# Dùng:
#   ./deploy.sh               # API + Admin + Agent gọi điện (livekit-agent)
#   ./deploy.sh --api-only
#   ./deploy.sh --admin-only
#   ./deploy.sh --agent-only
#   ./deploy.sh --no-agent    # API + Admin như trước
#
# Nguyên tắc:
#   - API deploy IN-PLACE vào REMOTE_API_DIR (mặc định /opt/cchouse/api)
#   - KHÔNG ghi đè appsettings*.json, service app-core, nginx
#   - KHÔNG có connection string / JWT secret trên máy Mac hay Git
#   - Backup trước khi ghi, rollback tự động nếu lỗi
#   - Admin chạy ở service riêng, secret tự sinh TRÊN VPS
#   - Mặc định HTTPS: đặt ADMIN_DOMAIN=ten.mien.cua.ban trong ../.deploy.env.
#     Chạy HTTP bằng IP (mật khẩu đi không mã hoá): thêm ADMIN_SCHEME=http.
#     Trước lần đầu: trỏ DNS về VPS, nginx có server_name đó và đã cấp chứng chỉ
#     (vd: certbot --nginx -d ten.mien.cua.ban).
#   - Agent: secret LiveKit nằm ở /etc/cchouse/agent.env trên VPS, tạo tay 1 lần
#     (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, SIP_OUTBOUND_TRUNK_ID),
#     chown root:root, chmod 600. VPS cần uv (https://docs.astral.sh/uv/).
# =========================================================

ADMIN="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$ADMIN/.." && pwd)"
API="${API_SRC:-$ROOT/cchouse_api_verify}"   # bản đang chạy trên máy test; API_SRC: build API từ worktree khác
AGENT="$ROOT/livekit-agent"

# File tuỳ chọn, CHỈ chứa biến không bí mật (ADMIN_DOMAIN, HOST, ...).
ENV_FILE="$ROOT/.deploy.env"
if [[ -f "$ENV_FILE" ]]; then
    set -a
    # shellcheck disable=SC1090
    source "$ENV_FILE"
    set +a
fi

HOST="${HOST:-cchouse-new}"
ADMIN_DOMAIN="${ADMIN_DOMAIN:-}"
ADMIN_SCHEME="${ADMIN_SCHEME:-https}"
WEBSITE_URL="${WEBSITE_URL:-$ADMIN_SCHEME://$ADMIN_DOMAIN}"

REMOTE_API_DIR="${REMOTE_API_DIR:-/opt/cchouse/api}"
API_SERVICE="${API_SERVICE:-app-core}"
API_PORT="${API_PORT:-5224}"
HEALTH_PATH="${HEALTH_PATH:-/api/Ward/461/MergedTo}"

REMOTE_ADMIN_DIR="${REMOTE_ADMIN_DIR:-/opt/cchouse/admin/current}"
ADMIN_SERVICE="${ADMIN_SERVICE:-cchouse-admin}"
ADMIN_PORT="${ADMIN_PORT:-3003}"

RELEASES="${RELEASES:-/opt/cchouse/admin/releases}"
BACKUPS="${BACKUPS:-/opt/cchouse/backups}"

AGENT_BASE="${AGENT_BASE:-/opt/cchouse/agent}"
AGENT_SERVICE="${AGENT_SERVICE:-cchouse-agent}"

DO_API=1
DO_ADMIN=1
DO_AGENT=1
case "${1:-}" in
    "") ;;
    --api-only)   DO_ADMIN=0; DO_AGENT=0 ;;
    --admin-only) DO_API=0; DO_AGENT=0 ;;
    --agent-only) DO_API=0; DO_ADMIN=0 ;;
    --no-agent)   DO_AGENT=0 ;;
    *) echo "Tham số không hợp lệ: $1" >&2; exit 1 ;;
esac

STAMP="$(date +%Y%m%d_%H%M%S)"
WORK="$(mktemp -d)"
API_TAR="/tmp/cchouse-api-$STAMP.tar.gz"
ADMIN_TAR="/tmp/cchouse-admin-$STAMP.tar.gz"
AGENT_TAR="/tmp/cchouse-agent-$STAMP.tar.gz"

fail() { echo "DEPLOY FAILED: $*" >&2; exit 1; }
step() { printf '\n========== %s ==========\n' "$1"; }
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

# Chứng chỉ cấp theo tên miền, nên không nhận IP. Kiểm cả ký tự vì giá trị đi vào lệnh trên VPS.
if [[ "$DO_ADMIN" -eq 1 ]]; then
    [[ "$ADMIN_SCHEME" =~ ^https?$ ]] || fail "ADMIN_SCHEME chỉ nhận http hoặc https"
    if [[ "$ADMIN_SCHEME" == "https" ]]; then
        [[ "$ADMIN_DOMAIN" =~ ^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$ ]] \
            || fail "Thiếu hoặc sai ADMIN_DOMAIN (tên miền, không phải IP, không kèm https://). Đặt trong $ENV_FILE"
    else
        [[ "$ADMIN_DOMAIN" =~ ^[A-Za-z0-9.-]+$ ]] || fail "Thiếu hoặc sai ADMIN_DOMAIN. Đặt trong $ENV_FILE"
    fi
    [[ "$WEBSITE_URL" =~ ^$ADMIN_SCHEME://[A-Za-z0-9./:-]+$ || "$WEBSITE_URL" =~ ^https://[A-Za-z0-9./:-]+$ ]] \
        || fail "WEBSITE_URL phải bắt đầu bằng $ADMIN_SCHEME://"
fi

REMOTE_VARS="STAMP='$STAMP' ADMIN_DOMAIN='$ADMIN_DOMAIN' ADMIN_SCHEME='$ADMIN_SCHEME' WEBSITE_URL='$WEBSITE_URL' DO_API='$DO_API' DO_ADMIN='$DO_ADMIN' \
REMOTE_API_DIR='$REMOTE_API_DIR' API_SERVICE='$API_SERVICE' API_PORT='$API_PORT' HEALTH_PATH='$HEALTH_PATH' \
REMOTE_ADMIN_DIR='$REMOTE_ADMIN_DIR' ADMIN_SERVICE='$ADMIN_SERVICE' ADMIN_PORT='$ADMIN_PORT' \
RELEASES='$RELEASES' BACKUPS='$BACKUPS' API_TAR='$API_TAR' ADMIN_TAR='$ADMIN_TAR' \
DO_AGENT='$DO_AGENT' AGENT_BASE='$AGENT_BASE' AGENT_SERVICE='$AGENT_SERVICE' AGENT_TAR='$AGENT_TAR'"

# ---------------------------------------------------------
# 1. KIỂM TRA LOCAL
# ---------------------------------------------------------
step "1/7 - Kiểm tra máy local"

command -v ssh >/dev/null || fail "Thiếu ssh"
command -v scp >/dev/null || fail "Thiếu scp"
command -v tar >/dev/null || fail "Thiếu tar"

if [[ "$DO_API" -eq 1 ]]; then
    command -v dotnet >/dev/null || fail "Thiếu dotnet SDK"
    [[ -f "$API/cchouse.api/cchouse.api.csproj" ]] || fail "Thiếu API csproj: $API"
fi
if [[ "$DO_ADMIN" -eq 1 ]]; then
    command -v npm >/dev/null || fail "Thiếu npm"
    [[ -f "$ADMIN/package.json" ]] || fail "Thiếu Admin package.json"
fi
if [[ "$DO_AGENT" -eq 1 ]]; then
    for f in agent.py prompt.md pyproject.toml uv.lock .python-version; do
        [[ -f "$AGENT/$f" ]] || fail "Thiếu $AGENT/$f"
    done
fi

ssh -o BatchMode=yes -o ConnectTimeout=10 "$HOST" 'echo SSH_KEY_OK' \
    || fail "SSH key không kết nối được VPS ($HOST)"

# ---------------------------------------------------------
# 2. PREFLIGHT TRÊN VPS (chỉ đọc, chưa sửa gì)
# ---------------------------------------------------------
step "2/7 - Preflight VPS (chỉ đọc)"

ssh "$HOST" "$REMOTE_VARS bash -s" <<'REMOTE'
set -Eeuo pipefail
err() { echo "PREFLIGHT FAILED: $*" >&2; exit 1; }

command -v rsync >/dev/null || err "VPS thiếu rsync (apt-get install -y rsync)"

if [[ "$DO_API" -eq 1 ]]; then
    [[ -d "$REMOTE_API_DIR" ]]                    || err "Không có thư mục API: $REMOTE_API_DIR"
    [[ -f "$REMOTE_API_DIR/cchouse.api.dll" ]]    || err "Không thấy cchouse.api.dll trong $REMOTE_API_DIR"
    [[ -f "$REMOTE_API_DIR/appsettings.json" ]]   || err "Không thấy appsettings.json trong $REMOTE_API_DIR"
    systemctl cat "$API_SERVICE" >/dev/null 2>&1  || err "Không có service $API_SERVICE"
    SERVICE_TXT="$(systemctl cat "$API_SERVICE")"
    grep -qF "$REMOTE_API_DIR" <<<"$SERVICE_TXT" \
        || err "Service $API_SERVICE không trỏ tới $REMOTE_API_DIR - dừng để tránh deploy nhầm chỗ"
    echo "API dir     : $REMOTE_API_DIR (owner $(stat -c '%U:%G' "$REMOTE_API_DIR"))"
    echo "API service :"; systemctl cat "$API_SERVICE" | grep -E '^(WorkingDirectory|ExecStart|User|Environment)' \
        | sed -E 's/^(Environment="?[A-Za-z0-9_]+)=.*/\1=***/' || true   # chỉ in tên biến, giá trị có thể là secret
    command -v curl >/dev/null || err "VPS thiếu curl"
    curl -fsS -o /dev/null --max-time 15 "http://127.0.0.1:$API_PORT$HEALTH_PATH" \
        || err "API tại 127.0.0.1:$API_PORT không phản hồi: kiểm tra service $API_SERVICE"
fi

if [[ "$DO_ADMIN" -eq 1 ]]; then
    command -v node >/dev/null || err "VPS thiếu Node.js 20+"
    [[ "$(node -p 'Number(process.versions.node.split(".")[0])')" -ge 20 ]] \
        || err "Node.js trên VPS < 20"
    command -v curl >/dev/null || err "VPS thiếu curl"
    if [[ -e "$REMOTE_ADMIN_DIR" && ! -L "$REMOTE_ADMIN_DIR" ]]; then
        err "$REMOTE_ADMIN_DIR tồn tại nhưng không phải symlink"
    fi
    if ! systemctl cat "$ADMIN_SERVICE" >/dev/null 2>&1 \
       && ss -tln | grep -q "127.0.0.1:$ADMIN_PORT "; then
        err "Port $ADMIN_PORT đang được một Admin khác dùng và service $ADMIN_SERVICE chưa tồn tại. Hãy cấu hình ADMIN_SERVICE/REMOTE_ADMIN_DIR theo Admin hiện có, hoặc dùng --api-only"
    fi
fi

if [[ "$DO_AGENT" -eq 1 ]]; then
    UV="$(command -v uv || echo /root/.local/bin/uv)"
    [[ -x "$UV" ]] || err "VPS thiếu uv (cài: https://docs.astral.sh/uv/getting-started/installation/), hoặc dùng --no-agent"
    [[ -f /etc/cchouse/agent.env ]] \
        || err "Thiếu /etc/cchouse/agent.env (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, SIP_OUTBOUND_TRUNK_ID), hoặc dùng --no-agent"
    for k in LIVEKIT_URL LIVEKIT_API_KEY LIVEKIT_API_SECRET; do
        grep -q "^$k=." /etc/cchouse/agent.env || err "/etc/cchouse/agent.env thiếu $k"
    done
    if [[ -e "$AGENT_BASE/current" && ! -L "$AGENT_BASE/current" ]]; then
        err "$AGENT_BASE/current tồn tại nhưng không phải symlink"
    fi
fi
echo "PREFLIGHT: PASS"
REMOTE

# ---------------------------------------------------------
# 3. BUILD API
# ---------------------------------------------------------
if [[ "$DO_API" -eq 1 ]]; then
    step "3/7 - Build API .NET 8"

    mkdir -p "$WORK/api"
    # Bỏ các biến MSBuild do VS Code C# Dev Kit chèn vào terminal (gây lỗi MSB4062).
    ( cd "$API" && env \
        -u CustomAfterMicrosoftCommonTargets \
        -u CustomAfterMicrosoftCommonCrossTargetingTargets \
        -u CustomBeforeMicrosoftCommonTargets \
        -u CustomBeforeMicrosoftCommonCrossTargetingTargets \
        dotnet publish cchouse.api/cchouse.api.csproj \
        -c Release -f net8.0 -p:UseAppHost=false -o "$WORK/api" )

    [[ -f "$WORK/api/cchouse.api.dll" ]] || fail "Không thấy cchouse.api.dll sau build"

    # Không bao giờ gửi cấu hình / log lên VPS.
    rm -f  "$WORK"/api/appsettings*.json
    rm -rf "$WORK/api/Logs"
    find "$WORK/api" -name '._*' -delete

    COPYFILE_DISABLE=1 tar -czf "$WORK/api.tar.gz" -C "$WORK/api" .
fi

# ---------------------------------------------------------
# 4. BUILD ADMIN
# ---------------------------------------------------------
if [[ "$DO_ADMIN" -eq 1 ]]; then
    step "4/7 - Build Admin Next.js"

    cd "$ADMIN"
    # Next build needs TypeScript for tsconfig path aliases; package build re-runs npm i and requires bun.
    npm install --include=dev --no-audit --no-fund

    export NODE_ENV=production
    export NEXT_TELEMETRY_DISABLED=1
    # Secret thật nằm trên VPS (/etc/cchouse/admin.env). Giá trị này chỉ để build.
    export NEXTAUTH_SECRET="build-only-placeholder"
    export AUTH_SECRET="build-only-placeholder"
    export AUTH_TRUST_HOST=true
    export AUTH_URL="$ADMIN_SCHEME://$ADMIN_DOMAIN"
    export NEXTAUTH_URL="$ADMIN_SCHEME://$ADMIN_DOMAIN"
    export NEXT_PUBLIC_API_URL="$ADMIN_SCHEME://$ADMIN_DOMAIN/api"
    export NEXT_PUBLIC_LOGIN="$ADMIN_SCHEME://$ADMIN_DOMAIN/login"
    export NEXT_PUBLIC_WEBSITE_URL="$WEBSITE_URL"

    # Thư mục riêng: `next dev` đang chạy sẽ ghi đè .next giữa lúc build và làm hỏng bản deploy.
    export NEXT_DIST_DIR=.next-prod
    rm -rf "$NEXT_DIST_DIR"
    ./node_modules/.bin/next build

    STANDALONE="$ADMIN/$NEXT_DIST_DIR/standalone"
    [[ -f "$STANDALONE/server.js" ]] || fail "Không thấy standalone/server.js"

    mkdir -p "$STANDALONE/$NEXT_DIST_DIR"
    rm -rf "$STANDALONE/$NEXT_DIST_DIR/static"
    cp -a "$ADMIN/$NEXT_DIST_DIR/static" "$STANDALONE/$NEXT_DIST_DIR/static"
    if [[ -d "$ADMIN/public" ]]; then
        rm -rf "$STANDALONE/public"
        cp -a "$ADMIN/public" "$STANDALONE/public"
    fi

    COPYFILE_DISABLE=1 tar --exclude='.env*' --exclude='.runtime' -czf "$WORK/admin.tar.gz" -C "$STANDALONE" .
fi

# Agent Python: chỉ gửi mã nguồn; venv dựng trên VPS bằng uv theo uv.lock.
if [[ "$DO_AGENT" -eq 1 ]]; then
    COPYFILE_DISABLE=1 tar -czf "$WORK/agent.tar.gz" -C "$AGENT" \
        agent.py prompt.md pyproject.toml uv.lock .python-version
fi

# ---------------------------------------------------------
# 5. UPLOAD
# ---------------------------------------------------------
step "5/7 - Upload lên VPS"

[[ "$DO_API"   -eq 1 ]] && scp "$WORK/api.tar.gz"   "$HOST:$API_TAR"
[[ "$DO_ADMIN" -eq 1 ]] && scp "$WORK/admin.tar.gz" "$HOST:$ADMIN_TAR"
[[ "$DO_AGENT" -eq 1 ]] && scp "$WORK/agent.tar.gz" "$HOST:$AGENT_TAR"

# ---------------------------------------------------------
# 6. DEPLOY TRÊN VPS
# ---------------------------------------------------------
step "6/7 - Backup + Deploy + Health check"

ssh "$HOST" "$REMOTE_VARS bash -s" <<'REMOTE'
set -Eeuo pipefail

API_BACKUP="$BACKUPS/api-$STAMP"
ADMIN_RELEASE="$RELEASES/admin-$STAMP"
TMP_API="$(mktemp -d)"

API_SWITCHED=0
ADMIN_SWITCHED=0
AGENT_SWITCHED=0
OLD_ADMIN=""
OLD_AGENT=""
ENV_BACKUP=""

# Giữ nguyên secret, chỉ thay các dòng URL (kể cả file cũ còn http://).
set_admin_urls() {
    local file="$1" new="$1.new"
    ( umask 077
      grep -vE '^(AUTH_URL|NEXTAUTH_URL|NEXT_PUBLIC_API_URL|API_INTERNAL_URL|NEXT_PUBLIC_LOGIN|NEXT_PUBLIC_WEBSITE_URL)=' "$file" > "$new" || true
      cat >> "$new" <<EOF
AUTH_URL=$ADMIN_SCHEME://$ADMIN_DOMAIN
NEXTAUTH_URL=$ADMIN_SCHEME://$ADMIN_DOMAIN
NEXT_PUBLIC_API_URL=$ADMIN_SCHEME://$ADMIN_DOMAIN/api
API_INTERNAL_URL=http://127.0.0.1:$API_PORT/api
NEXT_PUBLIC_LOGIN=$ADMIN_SCHEME://$ADMIN_DOMAIN/login
NEXT_PUBLIC_WEBSITE_URL=$WEBSITE_URL
EOF
    )
    cat "$new" > "$file"   # giữ owner và quyền của file gốc
    rm -f "$new"
}

rollback() {
    local status=$?
    trap - EXIT

    if [[ "$status" -ne 0 ]]; then
        echo "Deploy lỗi (exit $status) - rollback..." >&2

        if [[ "$API_SWITCHED" -eq 1 && -d "$API_BACKUP" ]]; then
            # Không dùng --delete để không xoá dữ liệu app ghi trong thư mục API.
            rsync -a --exclude 'Logs/' "$API_BACKUP/" "$REMOTE_API_DIR/" || true
            systemctl restart "$API_SERVICE" || true
            echo "Đã khôi phục API từ $API_BACKUP" >&2
        fi

        if [[ -n "$ENV_BACKUP" && -f "$ENV_BACKUP" ]]; then
            cat "$ENV_BACKUP" > /etc/cchouse/admin.env || true
        fi

        if [[ "$ADMIN_SWITCHED" -eq 1 ]]; then
            if [[ -n "$OLD_ADMIN" && -d "$OLD_ADMIN" ]]; then
                ln -sfn "$OLD_ADMIN" "$REMOTE_ADMIN_DIR"
                systemctl restart "$ADMIN_SERVICE" || true
            else
                systemctl stop "$ADMIN_SERVICE" || true
                rm -f "$REMOTE_ADMIN_DIR"
            fi
            echo "Đã khôi phục Admin" >&2
        fi

        if [[ "$AGENT_SWITCHED" -eq 1 ]]; then
            if [[ -n "$OLD_AGENT" && -d "$OLD_AGENT" ]]; then
                ln -sfn "$OLD_AGENT" "$AGENT_BASE/current"
                systemctl restart "$AGENT_SERVICE" || true
            else
                systemctl stop "$AGENT_SERVICE" || true
                rm -f "$AGENT_BASE/current"
            fi
            echo "Đã khôi phục Agent" >&2
        fi
    fi

    rm -rf "$TMP_API"
    rm -f "$API_TAR" "$ADMIN_TAR" "$AGENT_TAR"
    [[ -z "$ENV_BACKUP" ]] || rm -f "$ENV_BACKUP"
    exit "$status"
}
trap rollback EXIT

# ----------------------------- API -----------------------------
if [[ "$DO_API" -eq 1 ]]; then
    [[ -f "$API_TAR" ]] || { echo "Thiếu $API_TAR"; exit 1; }

    tar -xzf "$API_TAR" -C "$TMP_API"
    [[ -f "$TMP_API/cchouse.api.dll" ]] || { echo "Gói API thiếu cchouse.api.dll"; exit 1; }

    # Backup toàn bộ thư mục API hiện tại (gồm appsettings), chỉ root đọc được.
    mkdir -p "$BACKUPS"
    chmod 700 "$BACKUPS"
    rsync -a --exclude 'Logs/' "$REMOTE_API_DIR/" "$API_BACKUP/"
    echo "Backup API: $API_BACKUP"

    OWNER="$(stat -c '%U:%G' "$REMOTE_API_DIR")"

    API_SWITCHED=1
    rsync -a \
        --exclude 'appsettings*.json' \
        --exclude 'Logs/' \
        --exclude '._*' \
        "$TMP_API/" "$REMOTE_API_DIR/"
    chown -R "$OWNER" "$REMOTE_API_DIR"

    systemctl restart "$API_SERVICE"
    sleep 4
    systemctl is-active --quiet "$API_SERVICE" || {
        journalctl -u "$API_SERVICE" -n 60 --no-pager || true
        exit 1
    }

    API_OK=0
    for _ in $(seq 1 10); do
        if curl -fsS --max-time 10 "http://127.0.0.1:$API_PORT$HEALTH_PATH" >/dev/null; then
            API_OK=1; break
        fi
        sleep 3
    done
    [[ "$API_OK" -eq 1 ]] || {
        journalctl -u "$API_SERVICE" -n 60 --no-pager || true
        echo "API health check thất bại"
        exit 1
    }
    echo "API HEALTH: PASS"
fi

# ----------------------------- ADMIN ---------------------------
if [[ "$DO_ADMIN" -eq 1 ]]; then
    [[ -f "$ADMIN_TAR" ]] || { echo "Thiếu $ADMIN_TAR"; exit 1; }

    mkdir -p "$ADMIN_RELEASE" /etc/cchouse
    tar -xzf "$ADMIN_TAR" -C "$ADMIN_RELEASE"
    [[ -f "$ADMIN_RELEASE/server.js" ]] || { echo "Gói Admin thiếu server.js"; exit 1; }
    chown -R www-data:www-data "$ADMIN_RELEASE"

    # OCR cho Nội quy dạng scan (hỏi đáp quy định). Cài lỗi chỉ cảnh báo: Admin vẫn chạy, chỉ bỏ qua bản scan.
    if ! { command -v pdftoppm >/dev/null && tesseract --list-langs 2>/dev/null | grep -qx vie; }; then
        echo "Cài OCR (poppler-utils, tesseract-ocr, tesseract-ocr-vie)..."
        OCR_PKGS=(poppler-utils tesseract-ocr tesseract-ocr-vie)
        APT=(env DEBIAN_FRONTEND=noninteractive apt-get -o DPkg::Lock::Timeout=120 -y -q)
        if command -v apt-get >/dev/null \
            && { "${APT[@]}" install --no-install-recommends "${OCR_PKGS[@]}" \
                 || { "${APT[@]}" update && "${APT[@]}" install --no-install-recommends "${OCR_PKGS[@]}"; }; }; then
            echo "OCR: đã cài"
        else
            echo "CẢNH BÁO: không cài được OCR, Nội quy dạng scan sẽ bị bỏ qua" >&2
        fi
    fi

    # Env của Admin: chỉ tạo nếu chưa có; secret sinh ngay trên VPS.
    if [[ ! -f /etc/cchouse/admin.env ]]; then
        SECRET="$(openssl rand -base64 32)"
        umask 077
        cat > /etc/cchouse/admin.env <<EOF
NODE_ENV=production
HOSTNAME=127.0.0.1
PORT=$ADMIN_PORT
NEXTAUTH_SECRET=$SECRET
AUTH_SECRET=$SECRET
AUTH_TRUST_HOST=true
EOF
        chmod 600 /etc/cchouse/admin.env
        echo "Đã tạo /etc/cchouse/admin.env (secret sinh trên VPS)"
    fi

    ENV_BACKUP="/etc/cchouse/admin.env.bak-$STAMP"
    cp -p /etc/cchouse/admin.env "$ENV_BACKUP"
    set_admin_urls /etc/cchouse/admin.env

    # Service Admin: chỉ tạo nếu chưa có.
    UNIT="/etc/systemd/system/$ADMIN_SERVICE.service"
    if [[ ! -f "$UNIT" ]]; then
        cat > "$UNIT" <<UNITEOF
[Unit]
Description=CCHOUSE Admin
After=network.target

[Service]
WorkingDirectory=$REMOTE_ADMIN_DIR
ExecStart=/usr/bin/node $REMOTE_ADMIN_DIR/server.js
User=www-data
Group=www-data
Restart=always
RestartSec=5
EnvironmentFile=/etc/cchouse/admin.env

[Install]
WantedBy=multi-user.target
UNITEOF
        systemctl enable "$ADMIN_SERVICE"
    fi

    # Service có sẵn có thể không đọc admin.env, khi đó Admin chạy mà không có secret.
    mkdir -p "$UNIT.d"
    # agent.env (tuỳ chọn, dấu -): key LiveKit cho trang Gọi thử AI (/admin/goi-thu-ai/call).
    printf '[Service]\nEnvironmentFile=/etc/cchouse/admin.env\nEnvironmentFile=-/etc/cchouse/agent.env\n' > "$UNIT.d/cchouse-env.conf"
    systemctl daemon-reload

    OLD_ADMIN="$(readlink -f "$REMOTE_ADMIN_DIR" 2>/dev/null || true)"
    ADMIN_SWITCHED=1
    ln -sfn "$ADMIN_RELEASE" "$REMOTE_ADMIN_DIR"
    systemctl restart "$ADMIN_SERVICE"
    sleep 4
    systemctl is-active --quiet "$ADMIN_SERVICE" || {
        journalctl -u "$ADMIN_SERVICE" -n 60 --no-pager || true
        exit 1
    }

    ADMIN_OK=0
    for _ in $(seq 1 10); do
        CODE="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 \
            "http://127.0.0.1:$ADMIN_PORT/login" || true)"
        if [[ "$CODE" =~ ^(200|301|302|307)$ ]]; then ADMIN_OK=1; break; fi
        sleep 3
    done
    [[ "$ADMIN_OK" -eq 1 ]] || {
        journalctl -u "$ADMIN_SERVICE" -n 60 --no-pager || true
        echo "Admin health check thất bại"
        exit 1
    }
    # /login vẫn 200 khi thiếu secret, nên phải kiểm cả endpoint phiên đăng nhập.
    curl -fsS -o /dev/null --max-time 10 "http://127.0.0.1:$ADMIN_PORT/api/auth/session" || {
        journalctl -u "$ADMIN_SERVICE" -n 60 --no-pager || true
        echo "Admin không tạo được phiên đăng nhập (kiểm tra secret)"
        exit 1
    }
    echo "ADMIN HEALTH: PASS"
fi

# ----------------------------- AGENT ---------------------------
if [[ "$DO_AGENT" -eq 1 ]]; then
    [[ -f "$AGENT_TAR" ]] || { echo "Thiếu $AGENT_TAR"; exit 1; }
    UV="$(command -v uv || echo /root/.local/bin/uv)"
    AGENT_RELEASE="$AGENT_BASE/releases/agent-$STAMP"

    mkdir -p "$AGENT_RELEASE" "$AGENT_BASE/results"
    tar -xzf "$AGENT_TAR" -C "$AGENT_RELEASE"
    # Python do uv tải về đặt trong AGENT_BASE để www-data đọc được (không nằm trong /root).
    ( cd "$AGENT_RELEASE" && UV_PYTHON_INSTALL_DIR="$AGENT_BASE/python" UV_CACHE_DIR="$AGENT_BASE/.uv-cache" \
        "$UV" sync --frozen --no-dev )
    [[ -x "$AGENT_RELEASE/.venv/bin/python" ]] || { echo "uv sync không tạo được .venv"; exit 1; }
    # Kết quả cuộc gọi giữ chung qua các bản deploy.
    ln -sfn "$AGENT_BASE/results" "$AGENT_RELEASE/results"
    chown -R www-data:www-data "$AGENT_RELEASE" "$AGENT_BASE/results"
    chmod 755 "$AGENT_BASE"
    [[ ! -d "$AGENT_BASE/python" ]] || chmod -R a+rX "$AGENT_BASE/python"

    AUNIT="/etc/systemd/system/$AGENT_SERVICE.service"
    if [[ ! -f "$AUNIT" ]]; then
        cat > "$AUNIT" <<UNITEOF
[Unit]
Description=CCHOUSE LiveKit call agent
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=$AGENT_BASE/current
ExecStart=$AGENT_BASE/current/.venv/bin/python agent.py start
User=www-data
Group=www-data
Restart=always
RestartSec=5
EnvironmentFile=/etc/cchouse/agent.env
# Cho cuộc gọi đang dở thời gian kết thúc trước khi dừng.
KillSignal=SIGTERM
TimeoutStopSec=600

[Install]
WantedBy=multi-user.target
UNITEOF
        systemctl daemon-reload
        systemctl enable "$AGENT_SERVICE"
    fi

    OLD_AGENT="$(readlink -f "$AGENT_BASE/current" 2>/dev/null || true)"
    AGENT_SWITCHED=1
    ln -sfn "$AGENT_RELEASE" "$AGENT_BASE/current"
    AGENT_SINCE="$(date '+%Y-%m-%d %H:%M:%S')"
    systemctl restart "$AGENT_SERVICE"

    # Agent không mở cổng HTTP: coi là sống khi service còn chạy và đã đăng ký worker với LiveKit.
    AGENT_OK=0
    for _ in $(seq 1 20); do
        systemctl is-active --quiet "$AGENT_SERVICE" || break
        if journalctl -u "$AGENT_SERVICE" --since "$AGENT_SINCE" --no-pager -q | grep -qi 'registered worker'; then
            AGENT_OK=1; break
        fi
        sleep 3
    done
    [[ "$AGENT_OK" -eq 1 ]] || {
        journalctl -u "$AGENT_SERVICE" -n 60 --no-pager || true
        echo "Agent health check thất bại (chưa đăng ký worker với LiveKit)"
        exit 1
    }
    echo "AGENT HEALTH: PASS"
fi

# Giữ 5 bản gần nhất.
ls -1dt "$RELEASES"/admin-* 2>/dev/null | tail -n +6 | xargs -r rm -rf
ls -1dt "$AGENT_BASE"/releases/agent-* 2>/dev/null | tail -n +6 | xargs -r rm -rf
ls -1dt "$BACKUPS"/api-*    2>/dev/null | tail -n +6 | xargs -r rm -rf

# Thành công: tắt cờ để trap không rollback.
API_SWITCHED=0
ADMIN_SWITCHED=0
AGENT_SWITCHED=0
echo "STAMP: $STAMP"
REMOTE

# ---------------------------------------------------------
# 7. KẾT QUẢ
# ---------------------------------------------------------
step "7/7 - Hoàn tất"

echo "DEPLOY SUCCESS ($STAMP)"
echo "API   : $REMOTE_API_DIR  (service $API_SERVICE, 127.0.0.1:$API_PORT)"
echo "Admin : $REMOTE_ADMIN_DIR (service $ADMIN_SERVICE, 127.0.0.1:$ADMIN_PORT)"
echo "Agent : $AGENT_BASE/current (service $AGENT_SERVICE, kết quả cuộc gọi ở $AGENT_BASE/results)"
echo "Backup: $BACKUPS/api-$STAMP"
echo "Lưu ý : script KHÔNG sửa nginx. Admin cần route nginx riêng tới 127.0.0.1:$ADMIN_PORT."