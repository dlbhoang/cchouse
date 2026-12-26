// LoginForm.tsx
import { Button, Checkbox, Flex, Input, Typography } from 'antd';
import { Eye, EyeOff } from 'lucide-react';
import { getSession, signIn } from 'next-auth/react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { Modal as LucideModal } from '@/lib/components/antd-lucide';
import { NotiBase } from '@/lib/components/shared/NotiBase';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import { IUserLogin } from '@/lib/interfaces/IUser';
import { usePropStore } from '@/lib/stored';
import { performLogout } from '@/services/auth/logout';

const { Text, Link } = Typography;
const rememberedLoginKey = 'cchouse-remembered-login';

type Props = {
  isVisible: boolean;
  onModeChange: () => void;
  onForgotPassword: () => void;
  onMustChangePassword?: () => void;
};

// Auth.js v5 luôn trả "CredentialsSignin" — map message từ API sang tiếng Việt
const parseAuthError = (error: string): string => {
  const normalized = (error ?? '').trim();
  if (!normalized || normalized === 'CredentialsSignin') {
    return 'Số điện thoại hoặc mật khẩu không đúng';
  }

  const lower = normalized.toLowerCase();
  if (
    lower.includes('đăng nhập ở thiết bị khác') ||
    lower.includes('device') ||
    lower.includes('already logged in')
  ) {
    return 'Tài khoản đang đăng nhập ở thiết bị khác. Vui lòng đăng xuất trước khi đăng nhập';
  }
  if (lower.includes('tài khoản') || lower.includes('account')) {
    return 'Số điện thoại chưa được đăng ký trong hệ thống';
  }
  if (lower.includes('mật khẩu') || lower.includes('password')) {
    return 'Mật khẩu không đúng';
  }
  return normalized;
};

const hasMustChangePassword = (user?: any) =>
  Boolean(user?.MustChangePassword ?? user?.mustChangePassword ?? false);

const showRejectedAccount = async (error: string, onModeChange: () => void) => {
  const rejectedPrefix = 'Tài khoản bị từ chối|';
  if (error.startsWith(rejectedPrefix)) {
    const [, reason, rejectedBy, rejectedAt] = error.split('|');
    await performLogout({ redirect: false });
    LucideModal.info({
      title: 'Tài khoản bị từ chối',
      content: (
        <div>
          <p>
            <strong>Lý do:</strong> {reason || 'Không có lý do'}
          </p>
          <p>
            <strong>Người từ chối:</strong> {rejectedBy || 'Không rõ'}
          </p>
          <p>
            <strong>Ngày giờ:</strong> {rejectedAt || 'Không rõ'}
          </p>
        </div>
      ),
      okText: 'Đăng ký lại',
      onOk: onModeChange,
    });
    return true;
  }

  if (
    error.toLowerCase().includes('đăng nhập ở thiết bị khác') ||
    error.toLowerCase().includes('device') ||
    error.toLowerCase().includes('already logged in')
  ) {
    await performLogout({ redirect: false });
    LucideModal.warning({
      title: 'Tài khoản đang được sử dụng',
      content:
        'Tài khoản đang đăng nhập ở thiết bị khác. Vui lòng đăng xuất trước khi đăng nhập',
      okText: 'Đã hiểu',
      okButtonProps: {
        style: {
          background: 'var(--Brand-Main, #0588F0)',
          borderColor: 'var(--Brand-Main, #0588F0)',
          color: '#fff',
        },
      },
    });
    return true;
  }

  return false;
};

const getLoginErrorMessage = async (values: IUserLogin) => {
  try {
    const response = await fetch('/api/proxy/AdminAuth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Username: values.username,
        Password: values.password,
      }),
    });
    if (response.ok) return '';
    const payload = await response.json();
    return payload?.message ?? '';
  } catch {
    return '';
  }
};

const LoginForm = ({
  isVisible,
  onModeChange,
  onForgotPassword,
  onMustChangePassword,
}: Props) => {
  const isMobile = useMediaQuery({ query: '(max-width: 480px)' });
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(
    null
  );
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const { showHappyBirthdayModal } = usePropStore();

  useLayoutEffect(() => {
    const rememberedLogin = localStorage.getItem(rememberedLoginKey);
    if (!rememberedLogin) return;

    try {
      // Chỉ nhớ email. Mật khẩu không bao giờ được lưu ở trình duyệt.
      const values = JSON.parse(rememberedLogin) as { email?: string };
      setEmail(values.email ?? '');
      setRememberPassword(Boolean(values.email));
      // Dọn dữ liệu cũ nếu trước đây từng lưu mật khẩu.
      localStorage.setItem(
        rememberedLoginKey,
        JSON.stringify({ email: values.email ?? '' })
      );
    } catch {
      localStorage.removeItem(rememberedLoginKey);
    }
  }, []);

  useEffect(() => {
    if (rememberPassword && email) {
      localStorage.setItem(rememberedLoginKey, JSON.stringify({ email }));
    }
  }, [email, rememberPassword]);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Vui lòng nhập email';
    if (!password) e.password = 'Vui lòng nhập mật khẩu';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const onFinish = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      const values: IUserLogin = { username: email.trim(), password };
      const result = await signIn('credentials', {
        redirect: false,
        ...values,
      });

      if (result?.ok && !result?.error) {
        const session = await getSession();

        if (hasMustChangePassword(session?.user)) {
          onMustChangePassword?.();
          NotiBase(
            'info',
            'Tài khoản cần đổi mật khẩu trước khi sử dụng. Vui lòng đổi mật khẩu để tiếp tục.'
          );
          return;
        }

        NotiBase(
          'success',
          'Đăng nhập thành công, hệ thống đang chuyển hướng...'
        );
        setTimeout(() => {
          window.location.href = `${AppRoutes.property.url}?TransType=1`;
        }, 1000);
        showHappyBirthdayModal();
      } else {
        const loginError =
          result?.error === 'CredentialsSignin'
            ? await getLoginErrorMessage(values)
            : (result?.error ?? '');
        const rejected = await showRejectedAccount(loginError, onModeChange);
        if (!rejected) NotiBase('error', parseAuthError(loginError));
        setLoading(false);
      }
    } catch {
      setLoading(false);
      NotiBase('error', 'Đã xảy ra lỗi, vui lòng thử lại');
    }
  };

  const _openTermsModal = () =>
    LucideModal.info({
      icon: null,
      className: 'terms-modal',
      width: isMobile ? 'calc(var(--app-vw100) - 24px)' : 760,
      centered: true,
      closable: true,
      maskClosable: true,
      title:
        'ĐIỀU KHOẢN & CHÍNH SÁCH BẢO MẬT THÔNG TIN CÔNG TY KHI SỬ DỤNG PHẦN MỀM C.C.HOUSE.',
      content: (
        <div className="terms-modal-content">
          <Text>
            <strong>1. </strong>Điều khoản áp dụng đối với toàn bộ nhân sự được
            cấp quyền sử dụng phần mềm C.C.House.
          </Text>
          <Text>
            <strong>2. </strong>Cam kết nhân sự kiểm tra &amp; đối chiếu thông
            tin Bất động sản trước khi nhập vào hệ thống quản lý bất động sản
            chung.
          </Text>
          <Text>
            <strong>3. </strong>Chịu trách nhiệm về các nội dung quảng cáo,
            thông tin, hình ảnh, video liên quan về bất động sản là đúng thực
            tế.
          </Text>
          <Text>
            <strong>4. </strong>Bảo mật thông tin, dữ liệu, tài khoản cá nhân.
            Nghiêm cấm tuyệt đối không chia sẻ, sao chép hoặc Copy cho bất kỳ
            đối tượng nào chưa được sự đồng ý văn bản của giám đốc C.C.House.
          </Text>
          <Text>
            <strong>5. </strong>Trường hợp gây thất thoát ảnh hưởng sẽ bị truy
            cứu trách nhiệm và đền bù thiệt hại cho công ty. Nếu trường hợp vi
            phạm nghiêm trọng Công ty chuyển đến cơ quan chính quyền xử lý.
          </Text>
          <Text>
            <strong>6. </strong>Nhân sự thuộc phòng kinh doanh Bất động sản tuân
            thủ các quy định liên quan và có chứng chỉ hành nghề môi giới, hoàn
            thành nghĩa vụ thuế.
          </Text>
        </div>
      ),
      footer: null,
    });

  if (!isVisible) return null;

  return (
    <Flex vertical gap={isMobile ? 14 : 20}>
      {/* ── Fields ── */}
      <Flex vertical gap={isMobile ? 10 : 14}>
        {/* Email */}
        <Flex vertical gap={4}>
          <div
            className={`login-field ${focusedField === 'email' || email ? 'is-raised' : ''}`}
          >
            <Text
              className="login-field-label"
              type="secondary"
              style={{ fontSize: 12 }}
            >
              Email <span className="login-field-required">*</span>
            </Text>
            <Input
              id="login-email"
              aria-label="Email"
              type="email"
              value={email}
              placeholder={
                focusedField === 'email' ? 'nguyenvana.cchouse@gmail.com' : ''
              }
              autoComplete="email"
              size="large"
              status={errors.email ? 'error' : undefined}
              className="login-field-input"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: 500,
                lineHeight: '20px',
                color: '#A1A1AA',
                height: 40,
              }}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email)
                  setErrors((p) => ({ ...p, email: undefined }));
              }}
              onPressEnter={() => document.getElementById('pw-input')?.focus()}
            />
          </div>
          {errors.email && (
            <Text type="danger" style={{ fontSize: 11 }}>
              {errors.email}
            </Text>
          )}
        </Flex>

        {/* Mật khẩu */}
        <Flex vertical gap={4}>
          <div
            className={`login-field ${focusedField === 'password' || password ? 'is-raised' : ''}`}
          >
            <Text
              className="login-field-label"
              type="secondary"
              style={{ fontSize: 12 }}
            >
              Mật khẩu <span className="login-field-required">*</span>
            </Text>
            <Input
              id="pw-input"
              aria-label="Mật khẩu"
              type={showPw ? 'text' : 'password'}
              value={password}
              placeholder={focusedField === 'password' ? '*********' : ''}
              autoComplete="current-password"
              size="large"
              status={errors.password ? 'error' : undefined}
              className="login-field-input"
              style={{ fontSize: 14, height: 40 }}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              suffix={
                <button
                  type="button"
                  className="password-visibility"
                  aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPw}
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              }
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password)
                  setErrors((p) => ({ ...p, password: undefined }));
              }}
              onPressEnter={onFinish}
            />
          </div>
          {errors.password && (
            <Text type="danger" style={{ fontSize: 11 }}>
              {errors.password}
            </Text>
          )}
        </Flex>
      </Flex>

      <Flex align="center" justify="space-between">
        <Checkbox
          checked={rememberPassword}
          className="login-checkbox"
          onChange={(event) => {
            const checked = event.target.checked;
            setRememberPassword(checked);
            if (!checked) localStorage.removeItem(rememberedLoginKey);
          }}
        >
          <Text style={{ fontSize: isMobile ? 12 : 14 }}>
            Nhớ email đăng nhập
          </Text>
        </Checkbox>
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onForgotPassword();
          }}
          style={{ fontSize: isMobile ? 12 : 14 }}
        >
          Quên mật khẩu
        </Link>
      </Flex>

      {/* ── Buttons ── */}
      <Flex vertical gap={8}>
        <Button
          type="primary"
          size="large"
          block
          loading={loading}
          onClick={onFinish}
          style={{
            background: '#0588F0',
            borderColor: '#0588F0',
            borderRadius: 8,
            height: isMobile ? 42 : 48,
            fontSize: isMobile ? 14 : 16,
            fontWeight: 600,
          }}
        >
          Đăng nhập
        </Button>
      </Flex>

      {/* ── Chưa có tài khoản ── */}
      <Flex justify="center">
        <Text type="secondary" style={{ fontSize: isMobile ? 12 : 13 }}>
          Chưa có tài khoản?{' '}
          <Link
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onModeChange();
            }}
            style={{ fontSize: isMobile ? 12 : 13 }}
          >
            Đăng ký
          </Link>
        </Text>
      </Flex>

      {/* ── Điều khoản ── */}
    </Flex>
  );
};

export default LoginForm;
