// Danh sách nằm ở backend (Shared.Domain/Utils/NoteAbbreviation.cs), đọc qua useNoteAbbreviations().
export type AbbreviationList = {
  Honorifics: Record<string, string>;
  Words: Record<string, string>;
};

export type Abbreviation = { abbr: string; full: string };

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Trả về từ viết tắt đầu tiên trong ghi chú, hoặc null. Chưa có danh sách thì không chặn (backend vẫn chặn). */
export const findAbbreviation = (text: string, list?: AbbreviationList): Abbreviation | null => {
  if (!list || !text) return null;

  // "A Trung", "C.Lan", "e Hoa": chữ cái danh xưng đứng trước tên viết hoa. "Block A" không bị chặn.
  const keys = Object.keys(list.Honorifics).map(escapeRegex).join("|");
  if (keys) {
    // Thêm cả bản viết hoa của khoá vì JS không có (?i:) cục bộ như .NET.
    const both = `${keys}|${keys.toUpperCase()}`;
    const honorific = new RegExp(`(?:^|[^\\p{L}\\p{N}])(${both})[.\\s]+\\p{Lu}`, "u").exec(text);
    if (honorific) return { abbr: honorific[1], full: list.Honorifics[honorific[1].toLowerCase()] };
  }

  for (const word of text.split(/[^\p{L}\p{N}]+/u)) {
    const full = list.Words[word.toLowerCase()];
    if (full) return { abbr: word, full };
  }
  return null;
};

/** Thay từ viết tắt bằng từ đầy đủ theo cùng danh sách, để ghi chú điền tự động không bị rule chặn. */
export const expandAbbreviations = (text: string, list?: AbbreviationList) => {
  if (!list || !text) return text;
  const keys = Object.keys(list.Honorifics).map(escapeRegex).join("|");
  const withTitles = keys
    ? text.replace(
        new RegExp(`(^|[^\\p{L}\\p{N}])(${keys}|${keys.toUpperCase()})[.\\s]+(?=\\p{Lu})`, "gu"),
        (_, before: string, abbr: string) => `${before}${list.Honorifics[abbr.toLowerCase()]} `,
      )
    : text;
  return withTitles.replace(/[\p{L}\p{N}]+/gu, (word) => {
    const full = list.Words[word.toLowerCase()];
    if (!full) return word;
    return /^\p{Lu}/u.test(word) ? full[0].toUpperCase() + full.slice(1) : full;
  });
};

export const abbreviationMessage = (found: Abbreviation) =>
  `Không được viết tắt "${found.abbr}", hãy viết đầy đủ "${found.full}".`;

/** Rule cho antd Form.Item. */
export const noAbbreviationRule = (list?: AbbreviationList) => ({
  validator: async (_: unknown, value?: string) => {
    const found = findAbbreviation(value ?? "", list);
    if (found) throw new Error(abbreviationMessage(found));
  },
});
