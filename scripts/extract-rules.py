"""Trích văn bản các PDF "Quy định chung" vào src/data/rule-docs.json.
Chạy lại khi PDF đổi: uv run --with pypdf --with pypdfium2 scripts/extract-rules.py
PDF scan được OCR bằng tesseract (cần gói tiếng Việt, TESSDATA_PREFIX trỏ tới thư mục có vie.traineddata)."""
import io, json, subprocess, sys, tempfile, unicodedata
from pathlib import Path
import pypdf, pypdfium2

ROOT = Path(__file__).resolve().parent.parent
# Nội quy (/admin/rule) không ở đây: API /api/rule-chat đọc nó từ config RuleUrl lúc chạy.
DOCS = [  # file trong public/rule, tiêu đề, route xem PDF
    ("0475f108-c1d4-464d-a91e-9ca345fa2f80.pdf", "Sử dụng phần mềm", "/admin/su-dung"),
    ("hoa-hong-nha-ban.pdf", "Hoa hồng nhà bán", "/admin/hoa-hong-nha-ban"),
    ("hoa-hong-nha-thue.pdf", "Hoa hồng nhà thuê", "/admin/hoa-hong-nha-thue"),
    ("trang-phuc.pdf", "Trang phục đi làm", "/admin/trang-phuc"),
    ("marketing.pdf", "Marketing", "/admin/marketing"),
]

def ocr(pdf: bytes) -> str:
    out = []
    for page in pypdfium2.PdfDocument(pdf):
        with tempfile.NamedTemporaryFile(suffix=".png") as f:
            page.render(scale=300 / 72).to_pil().save(f.name)
            out.append(subprocess.run(["tesseract", f.name, "-", "-l", "vie", "--psm", "4"],
                                      check=True, capture_output=True, text=True).stdout)
    return "\n\n".join(out)

docs = []
for file, title, url in DOCS:
    pdf = (ROOT / "public/rule" / file).read_bytes()
    text = "\n\n".join(p.extract_text() or "" for p in pypdf.PdfReader(io.BytesIO(pdf)).pages)
    if len(text.split()) < 30:  # không có lớp chữ -> bản scan
        text = ocr(pdf)
    docs.append({"title": title, "url": url, "text": unicodedata.normalize("NFC", text).strip()})
    print(f"{title}: {len(text.split())} từ", file=sys.stderr)

out = ROOT / "src/data/rule-docs.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(docs, ensure_ascii=False, indent=1) + "\n")
