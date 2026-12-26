"use client";
import { Button, Input } from "antd";
import Link from "next/link";
import type { TextAreaRef } from "antd/es/input/TextArea";
import { useRef, useState } from "react";
import { useDayHistory } from "@/components/features/internal-chat/day-history";

type Result = { title: string; url: string; text: string };
type Turn = { question: string; results?: Result[]; error?: string };

// compact: dùng trong cửa sổ bong bóng chat, bỏ tiêu đề và khoảng trống.
export default function RuleChat({ compact = false }: { compact?: boolean }) {
  const [turns, setTurns] = useDayHistory<Turn>("cchouse:rule-chat");
  const [question, setQuestion] = useState("");
  const inputRef = useRef<TextAreaRef>(null);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    // Bộ gõ tiếng Việt chưa đẩy chữ đang ghép dấu vào state: đọc thẳng từ ô nhập, tránh dư chữ cuối.
    const q = (inputRef.current?.resizableTextArea?.textArea.value ?? question).trim();
    if (!q || loading) return;
    setQuestion("");
    setLoading(true);
    let turn: Turn = { question: q };
    try {
      const res = await fetch("/api/rule-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q }),
      });
      const data = await res.json().catch(() => ({}));
      turn = res.ok ? { question: q, results: data.results ?? [] } : { question: q, error: data.message || "Có lỗi, vui lòng thử lại." };
    } catch {
      turn = { question: q, error: "Không kết nối được, vui lòng thử lại." };
    }
    setTurns((prev) => [...prev, turn]);
    setLoading(false);
  };

  return (
    <div className={`mx-auto flex h-full min-h-0 w-full flex-col ${compact ? "gap-2 p-2" : "max-w-3xl gap-4 p-4"}`}>
      {!compact && <h1 className="text-2xl font-bold">Hỏi đáp quy định CCHouse</h1>}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto" aria-live="polite">
        {turns.length === 0 && (
          <p className="text-muted-foreground">
            Hỏi về thời gian làm việc, sử dụng phần mềm, hoa hồng nhà bán/nhà thuê, trang phục, marketing. Kết quả là nguyên văn quy định của công ty.
          </p>
        )}
        {turns.map((t, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="max-w-[85%] self-end whitespace-pre-wrap rounded-lg bg-primary px-3 py-2 text-primary-foreground">
              {t.question}
            </div>
            {t.error && <div className="self-start text-destructive">{t.error}</div>}
            {t.results?.length === 0 && (
              <div className="self-start rounded-lg bg-muted px-3 py-2">
                Quy định CCHouse hiện không có nội dung này. Vui lòng hỏi quản lý.
              </div>
            )}
            {t.results?.map((r, j) => (
              <div key={j} className="max-w-[85%] self-start rounded-lg bg-muted px-3 py-2">
                <Link href={r.url} className="text-sm font-medium underline">
                  {r.title}
                </Link>
                <p className="mt-1 whitespace-pre-wrap text-sm">{r.text}</p>
              </div>
            ))}
          </div>
        ))}
        {loading && <div className="self-start text-muted-foreground">Đang tìm…</div>}
      </div>
      <div className="flex gap-2">
        <Input.TextArea
          ref={inputRef}
          aria-label="Câu hỏi về quy định"
          value={question}
          maxLength={500}
          autoSize={{ minRows: 1, maxRows: 4 }}
          placeholder="Nhập câu hỏi…"
          onChange={(e) => setQuestion(e.target.value)}
          onPressEnter={(e) => {
            if (e.nativeEvent.isComposing) return; // Enter để chốt dấu, chưa phải gửi
            if (!e.shiftKey) {
              e.preventDefault();
              ask();
            }
          }}
        />
        <Button type="primary" loading={loading} onClick={ask}>
          Gửi
        </Button>
      </div>
    </div>
  );
}
