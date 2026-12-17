"use client";

import { Avatar, Badge } from "antd";
import { Maximize2, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import internalChatApi, { type ChatConv, convKey } from "@/services/api/internalChatApi";
import { ChatBox, ConversationList } from "./chat-parts";

// Số cửa sổ mở cùng lúc theo bề rộng màn hình (mỗi cửa sổ ~320px), như Messenger trên Facebook.
const maxWindows = () => (window.innerWidth >= 1100 ? 3 : window.innerWidth >= 768 ? 2 : 1);

function ChatWindow({ conv, onClose }: { conv: ChatConv; onClose: () => void }) {
  return (
    <div className="flex h-[min(460px,calc(var(--app-vh100)-140px))] w-[min(320px,calc(var(--app-vw100)-32px))] flex-col overflow-hidden rounded-xl border bg-white shadow-2xl">
      <header className="flex items-center gap-2 bg-[#0688f0] px-3 py-2 text-white">
        <Avatar size="small" src={conv.avatar || undefined}>
          {conv.name?.[0]}
        </Avatar>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-semibold">{conv.name}</span>
          {/* Admin/thư ký có thể mở cả hộp thư BQL lẫn tin riêng với cùng một người. */}
          <span className="block text-xs text-white/80">
            {conv.kind === "staff" ? (conv.peerId ? "Hộp thư Ban quản lý" : "Admin, thư ký") : "Tin nhắn riêng"}
          </span>
        </span>
        <button
          type="button"
          className="rounded p-1 hover:bg-white/20"
          onClick={onClose}
          aria-label={`Đóng cửa sổ chat với ${conv.name}`}
        >
          <X size={18} />
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <ChatBox conv={conv} />
      </div>
    </div>
  );
}

// Bong bóng chat nổi kiểu Messenger, có ở mọi trang admin.
export default function ChatWidget() {
  const pathname = usePathname();
  const [listOpen, setListOpen] = useState(false);
  const [windows, setWindows] = useState<ChatConv[]>([]);
  const { data: unreadData } = internalChatApi.useUnread();
  const unread = Number(unreadData?.data) || 0;

  // Trang chat đầy đủ đã có sẵn khung chat, không cần bong bóng.
  if (pathname === AppRoutes.internalChat.url) return null;

  const openChat = (conv: ChatConv) => {
    const key = convKey(conv);
    // Cửa sổ mới nằm sát bong bóng; quá số cửa sổ thì đóng cái cũ nhất.
    setWindows((prev) => [conv, ...prev.filter((w) => convKey(w) !== key)].slice(0, maxWindows()));
    setListOpen(false);
  };
  const closeChat = (key: string) => setWindows((prev) => prev.filter((w) => convKey(w) !== key));

  return (
    <div className="fixed bottom-24 right-4 z-[60] flex flex-col-reverse items-end gap-3 md:bottom-6 md:right-6 md:flex-row-reverse">
      <div className="flex flex-col items-end gap-3">
        {listOpen && (
          <section
            aria-label="Danh sách chat"
            className="flex h-[min(520px,calc(var(--app-vh100)-140px))] w-[min(340px,calc(var(--app-vw100)-32px))] flex-col overflow-hidden rounded-xl border bg-white shadow-2xl"
          >
            <header className="flex items-center gap-2 bg-[#0688f0] px-3 py-2 text-white">
              <span className="flex-1 font-semibold">Chat nội bộ</span>
              <Link
                href={AppRoutes.internalChat.url}
                className="rounded p-1 text-white hover:bg-white/20 hover:text-white"
                aria-label="Mở trang chat đầy đủ"
                title="Mở trang chat đầy đủ"
                onClick={() => setListOpen(false)}
              >
                <Maximize2 size={16} />
              </Link>
              <button
                type="button"
                className="rounded p-1 hover:bg-white/20"
                onClick={() => setListOpen(false)}
                aria-label="Đóng danh sách chat"
              >
                <X size={18} />
              </button>
            </header>
            <ConversationList onSelect={openChat} />
          </section>
        )}
        <Badge count={listOpen ? 0 : unread} overflowCount={99} offset={[-4, 4]}>
          <button
            type="button"
            onClick={() => setListOpen((v) => !v)}
            className="flex size-14 items-center justify-center rounded-full bg-[#0688f0] text-white shadow-lg transition hover:bg-[#0d74ce] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0688f0]"
            aria-label={listOpen ? "Đóng chat nội bộ" : unread > 0 ? `Mở chat nội bộ, ${unread} tin chưa đọc` : "Mở chat nội bộ"}
            aria-expanded={listOpen}
          >
            {listOpen ? <X size={24} /> : <MessageCircle size={26} />}
          </button>
        </Badge>
      </div>
      {/* Danh sách đang mở thì ẩn cửa sổ trên điện thoại cho đỡ chật. */}
      {windows.map((conv) => (
        <div key={convKey(conv)} className={listOpen ? "max-md:hidden" : undefined}>
          <ChatWindow conv={conv} onClose={() => closeChat(convKey(conv))} />
        </div>
      ))}
    </div>
  );
}

