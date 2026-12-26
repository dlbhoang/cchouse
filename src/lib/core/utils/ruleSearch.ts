// Tìm kiếm BM25 trên văn bản "Quy định chung" của CCHouse, không dùng dịch vụ ngoài.
export type RuleDoc = { title: string; url: string; text: string };
export type RuleHit = { title: string; url: string; text: string; score: number };
type Chunk = { title: string; url: string; text: string; terms: Map<string, number>; len: number };
export type RuleIndex = { chunks: Chunk[]; df: Map<string, number>; avgLen: number };

// Bỏ dấu để khớp cả khi gõ không dấu và khi OCR nhận sai dấu.
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9%]+/g, " ")
    .trim();

// Từ hỏi/đệm không mang nội dung.
const STOP = new Set(
  "la cua va cho toi minh em anh chi ban gi nao khong bao nhieu the sao vay nhe a o thi ma voi nhu duoc co can phai neu khi hay hoac".split(" "),
);

// Tiếng Việt ghép từ theo âm tiết nên dùng thêm cặp âm tiết ("hoa hong", "trang phuc").
function terms(text: string, dropStop: boolean) {
  const words = normalize(text).split(" ").filter(Boolean);
  const out: string[] = [];
  words.forEach((w, i) => {
    if (!(dropStop && STOP.has(w))) out.push(w);
    if (i > 0) out.push(`${words[i - 1]}_${w}`);
  });
  return out;
}

const HEADING = /^\s*([IVX]+\.|\d+\.|[a-z]\.|-)\s/;

function chunkText(text: string) {
  const chunks: string[] = [];
  let cur: string[] = [];
  let words = 0;
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (words >= 80 || (words >= 30 && HEADING.test(line))) {
      chunks.push(cur.join("\n"));
      cur = [];
      words = 0;
    }
    cur.push(line);
    words += line.split(/\s+/).length;
  }
  if (cur.length) chunks.push(cur.join("\n"));
  return chunks;
}

export function buildIndex(docs: RuleDoc[]): RuleIndex {
  const chunks: Chunk[] = docs.flatMap((d) =>
    chunkText(d.text).map((text) => {
      const list = terms(`${d.title} ${text}`, false);
      const tf = new Map<string, number>();
      for (const t of list) tf.set(t, (tf.get(t) ?? 0) + 1);
      return { title: d.title, url: d.url, text, terms: tf, len: list.length };
    }),
  );
  const df = new Map<string, number>();
  for (const c of chunks) for (const t of c.terms.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = chunks.reduce((s, c) => s + c.len, 0) / Math.max(chunks.length, 1);
  return { chunks, df, avgLen };
}

export function searchRules(index: RuleIndex, query: string, limit = 3): RuleHit[] {
  const q = [...new Set(terms(query, true))];
  const words = q.filter((t) => !t.includes("_"));
  const n = index.chunks.length;
  const scored = index.chunks.map((c) => {
    // Phải khớp ít nhất nửa số từ của câu hỏi, tránh trả về đoạn chỉ trùng một từ lẻ.
    const matched = words.filter((t) => c.terms.has(t)).length;
    if (matched < words.length / 2) return { title: c.title, url: c.url, text: c.text, score: 0 };
    let score = 0;
    for (const t of q) {
      const f = c.terms.get(t);
      if (!f) continue;
      const df = index.df.get(t) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * c.len) / index.avgLen));
    }
    return { title: c.title, url: c.url, text: c.text, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0]?.score ?? 0;
  // Đoạn yếu hơn nhiều so với đoạn tốt nhất thường lạc đề.
  return scored.filter((h) => h.score > 0 && h.score >= top * 0.5).slice(0, limit);
}
