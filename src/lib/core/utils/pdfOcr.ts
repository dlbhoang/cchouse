import { execFile } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

// OCR PDF scan ngay trên server: pdftoppm (poppler-utils) dựng ảnh từng trang, tesseract đọc chữ tiếng Việt.
// Server cần: apt-get install -y poppler-utils tesseract-ocr tesseract-ocr-vie
export async function ocrPdf(pdf: Uint8Array, maxPages = 20): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "rule-ocr-"));
  try {
    const input = path.join(dir, "in.pdf");
    await writeFile(input, pdf);
    await run("pdftoppm", ["-r", "300", "-png", "-l", String(maxPages), input, path.join(dir, "page")], {
      timeout: 120_000,
    });
    // pdftoppm đặt tên page-01.png, page-02.png... (đệm số 0) nên sắp xếp chữ là đúng thứ tự trang.
    const pages = (await readdir(dir)).filter((f) => f.endsWith(".png")).sort();
    const out: string[] = [];
    for (const page of pages) {
      const { stdout } = await run("tesseract", [path.join(dir, page), "-", "-l", "vie", "--psm", "4"], {
        timeout: 120_000,
        maxBuffer: 10 * 1024 * 1024,
      });
      out.push(stdout);
    }
    return out.join("\n\n").normalize("NFC").trim();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
