"use client";

import { Avatar, Badge, Segmented } from "antd";
import { BookOpen, Maximize2, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import RuleChat from "@/app/admin/hoi-dap-quy-dinh/rule-chat";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import internalChatApi, {
  type ChatConv,
  convKey,
} from "@/services/api/internalChatApi";
import { ChatBox, ConversationList } from "./chat-parts";
import PropChat from "./prop-chat";

// Số cửa sổ mở cùng lúc theo bề rộng màn hình (mỗi cửa sổ ~320px), như Messenger trên Facebook.
const maxWindows = () =>
  window.innerWidth >= 1100 ? 3 : window.innerWidth >= 768 ? 2 : 1;

type WindowProps = {
  title: string;
  subtitle: string;
  avatar?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
};

function ChatWindow({
  title,
  subtitle,
  avatar,
  onClose,
  children,
}: WindowProps) {
  return (
    <div className="flex h-[min(460px,calc(var(--app-vh100)-140px))] w-[min(320px,calc(var(--app-vw100)-32px))] flex-col overflow-hidden rounded-xl border bg-white shadow-2xl">
      <header className="flex items-center gap-2 bg-[#0688f0] px-3 py-2 text-white">
        {avatar}
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-semibold">{title}</span>
          <span className="block text-xs text-white/80">{subtitle}</span>
        </span>
        <button
          type="button"
          className="-m-1.5 rounded p-2.5 hover:bg-white/20"
          onClick={onClose}
          aria-label={`Đóng cửa sổ ${title}`}
        >
          <X size={18} />
        </button>
      </header>
      <div className="flex min-h-0 flex-1">{children}</div>
    </div>
  );
}

// Bong bóng chat nổi kiểu Messenger, có ở mọi trang admin.
export default function ChatWidget() {
  const pathname = usePathname();
  const [listOpen, setListOpen] = useState(false);
  const [windows, setWindows] = useState<ChatConv[]>([]);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "prop">("chat");
  const { data: unreadData } = internalChatApi.useUnread();
  const unread = Number(unreadData?.data) || 0;

  // Trang chat đầy đủ đã có sẵn khung chat, không cần bong bóng.
  if (pathname === AppRoutes.internalChat.url) return null;

  const openChat = (conv: ChatConv) => {
    const key = convKey(conv);
    // Cửa sổ mới nằm sát bong bóng; quá số cửa sổ thì đóng cái cũ nhất.
    setWindows((prev) =>
      [conv, ...prev.filter((w) => convKey(w) !== key)].slice(0, maxWindows()),
    );
    setListOpen(false);
  };
  const closeChat = (key: string) =>
    setWindows((prev) => prev.filter((w) => convKey(w) !== key));

  return (
    // Khi đang mở khung chat thì nằm trên nút nổi của trang (antd z-index 1000), để không bị che nút Gửi.
    <div
      className={`fixed bottom-24 right-4 ${listOpen || windows.length || ruleOpen ? "z-[1001]" : "z-[60]"} flex flex-col-reverse items-end gap-3 md:bottom-6 md:right-6 md:flex-row-reverse`}
    >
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
            <Segmented
              block
              className="!m-2 shrink-0"
              value={tab}
              onChange={(v) => setTab(v as typeof tab)}
              options={[
                { value: "chat", label: "Tin nhắn riêng" },
                { value: "prop", label: "Trợ lý tra nhà" },
              ]}
            />
            {/* Ẩn chứ không gỡ, để câu đang tra dở không mất khi chuyển tab. */}
            <div className={tab === "prop" ? "flex min-h-0 flex-1" : "hidden"}>
              <PropChat />
            </div>
            <div
              className={
                tab === "chat" ? "flex min-h-0 flex-1 flex-col" : "hidden"
              }
            >
              <button
                type="button"
                className="flex items-center gap-3 border-b px-3 py-2 text-left hover:bg-gray-50"
                onClick={() => {
                  setRuleOpen(true);
                  setListOpen(false);
                }}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[#0688f0]">
                  <BookOpen size={16} />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block font-medium">Hỏi đáp quy định</span>
                  <span className="block truncate text-xs text-gray-500">
                    Tra nhanh quy định CCHouse
                  </span>
                </span>
              </button>
              <ConversationList onSelect={openChat} />
            </div>
          </section>
        )}
        <Badge
          count={listOpen ? 0 : unread}
          overflowCount={99}
          offset={[-4, 4]}
        >
          <button
            type="button"
            onClick={() => setListOpen((v) => !v)}
            className="flex size-14 items-center justify-center rounded-full bg-[#0688f0] text-white shadow-lg transition hover:bg-[#0d74ce] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0688f0]"
            aria-label={
              listOpen
                ? "Đóng chat nội bộ"
                : unread > 0
                  ? `Mở chat nội bộ, ${unread} tin chưa đọc`
                  : "Mở chat nội bộ"
            }
            aria-expanded={listOpen}
          >
            {listOpen ? <X size={24} /> : <MessageCircle size={26} />}
          </button>
        </Badge>
      </div>
      {/* Danh sách đang mở thì ẩn cửa sổ trên điện thoại cho đỡ chật. */}
      {ruleOpen && (
        <div
          className={listOpen || windows.length ? "max-md:hidden" : undefined}
        >
          <ChatWindow
            title="Hỏi đáp quy định"
            subtitle="Nguyên văn quy định công ty"
            onClose={() => setRuleOpen(false)}
          >
            <RuleChat compact />
          </ChatWindow>
        </div>
      )}
      {windows.map((conv) => (
        <div
          key={convKey(conv)}
          className={listOpen ? "max-md:hidden" : undefined}
        >
          <ChatWindow
            title={conv.name}
            // Admin/thư ký có thể mở cả hộp thư BQL lẫn tin riêng với cùng một người.
            subtitle={
              conv.kind === "staff"
                ? conv.peerId
                  ? "Hộp thư Ban quản lý"
                  : "Admin, thư ký"
                : "Tin nhắn riêng"
            }
            avatar={
              <Avatar size="small" src={conv.avatar || undefined}>
                {conv.name?.[0]}
              </Avatar>
            }
            onClose={() => closeChat(convKey(conv))}
          >
            <ChatBox conv={conv} />
          </ChatWindow>
        </div>
      ))}
    </div>
  );
}
