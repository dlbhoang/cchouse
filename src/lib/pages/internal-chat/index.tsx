"use client";

import { Empty, Spin, Typography } from "antd";
import { MessagesSquare } from "lucide-react";
import { useState } from "react";
import { ChatBox, ConversationList, useIsChatStaff } from "@/components/features/internal-chat/chat-parts";
import { type ChatConv, convKey } from "@/services/api/internalChatApi";

export default function InternalChatPage() {
  const { isStaff, status } = useIsChatStaff();
  const [conv, setConv] = useState<ChatConv>();

  if (status === "loading") return <Spin className="m-8 block" />;

  return (
    <div className="p-4">
      <Typography.Title level={4} className="!mb-1 flex items-center gap-2">
        <MessagesSquare size={20} /> Chat nội bộ
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        {isStaff
          ? "Hộp thư Ban quản lý (dùng chung cho admin, thư ký) và tin nhắn riêng với đồng nghiệp."
          : "Nhắn Ban quản lý (admin, thư ký) hoặc nhắn riêng cho đồng nghiệp."}
      </Typography.Paragraph>

      <div className="flex h-[calc(var(--app-vh100)-220px)] min-h-[420px] overflow-hidden rounded-lg border bg-white">
        <div className="flex w-80 shrink-0 flex-col border-r">
          <ConversationList activeKey={conv && convKey(conv)} onSelect={setConv} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {conv ? (
            <>
              <div className="border-b px-4 py-2 font-semibold">{conv.name}</div>
              <div className="flex min-h-0 flex-1">
                <ChatBox key={convKey(conv)} conv={conv} />
              </div>
            </>
          ) : (
            <Empty className="m-auto" description="Chọn một cuộc trò chuyện" />
          )}
        </div>
      </div>
    </div>
  );
}
