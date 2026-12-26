"use client";
import { Button, Input } from "antd";
import type { TextAreaRef } from "antd/es/input/TextArea";
import { useRef, useState } from "react";
import { useDayHistory } from "@/components/features/internal-chat/day-history";

type Turn = { question: string; reply?: string; error?: string };

// Trợ lý tra nhà đất: hỏi tiếng Việt tự nhiên, trả lời dạng reply có trích câu hỏi.
export default function PropChat() {
  const [turns, setTurns] = useDayHistory<Turn>("cchouse:prop-chat");
  const [question, setQuestion] = useState("");
  const inputRef = useRef<TextAreaRef>(null);
  const [pending, setPending] = useState<string>();

  const ask = async () => {
    // Bộ gõ tiếng Việt chưa đẩy chữ đang ghép dấu vào state: đọc thẳng từ ô nhập, tránh dư chữ cuối.
    const q = (inputRef.current?.resizableTextArea?.textArea.value ?? question).trim();
    if (!q || pending) return;
    setQuestion("");
    setPending(q);
    let turn: Turn = { question: q };
    try {
      const res = await fetch("/api/prop-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, history: turns.map((t) => t.question) }),
      });
      const data = await res.json().catch(() => ({}));
      turn = res.ok ? { question: q, reply: data.reply } : { question: q, error: data.message || "Có lỗi, Sếp thử lại giúp em." };
    } catch {
      turn = { question: q, error: "Không kết nối được, Sếp thử lại giúp em." };
    }
    setTurns((prev) => [...prev, turn]);
    setPending(undefined);
  };

  const bubble = "max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm";
  const quote = (q: string) => <span className="mb-1 block border-l-2 border-gray-400 pl-2 text-xs text-gray-500 line-clamp-2">{q}</span>;

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-2 p-2">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto" aria-live="polite">
        {turns.length === 0 && !pending && (
          <p className="text-sm text-muted-foreground">Hỏi như nhắn tin, ví dụ: "Em ơi, Bình Thạnh đất 75 dưới 10 tỷ giá tốt".</p>
        )}
        {turns.map((t, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className={`${bubble} self-end bg-primary text-primary-foreground`}>{t.question}</div>
            <div className={`${bubble} self-start bg-muted ${t.error ? "text-destructive" : ""}`}>
              {quote(t.question)}
              {t.reply ?? t.error}
            </div>
          </div>
        ))}
        {pending && (
          <div className="flex flex-col gap-2">
            <div className={`${bubble} self-end bg-primary text-primary-foreground`}>{pending}</div>
            <div className={`${bubble} self-start bg-muted text-muted-foreground`}>Dạ, em đang tra…</div>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Input.TextArea
          ref={inputRef}
          aria-label="Câu hỏi tra nhà đất"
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
        <Button type="primary" loading={Boolean(pending)} onClick={ask}>
          Gửi
        </Button>
      </div>
    </div>
  );
}
