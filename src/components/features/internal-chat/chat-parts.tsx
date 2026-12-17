"use client";

import dayjs from "dayjs";
import { Alert, Avatar, Badge, Button, Empty, Input, List, Segmented, Spin, Tag, message } from "antd";
import { ImagePlus, Send } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import internalChatApi, { type ChatConv, type ChatKind, convKey } from "@/services/api/internalChatApi";

export const CHAT_STAFF_ROLES = [1, 2];
const MAX_LENGTH = 2000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // khớp RequestSizeLimit của Images/Upload
const IMAGE_TYPES = "image/jpeg,image/png,image/gif,image/webp";
export const MANAGEMENT_NAME = "Ban quản lý";

export function useIsChatStaff() {
  const { data: session, status } = useSession();
  return { isStaff: CHAT_STAFF_ROLES.includes(session?.user.RoleId ?? 0), status };
}

export function formatChatTime(value: string) {
  const date = dayjs(value);
  return date.isSame(dayjs(), "day") ? date.format("HH:mm") : date.format("DD/MM HH:mm");
}

function firstImage(files?: FileList | null) {
  return Array.from(files ?? []).find((f) => f.type.startsWith("image/"));
}

export function ChatBox({ conv }: { conv: ChatConv }) {
  const { data: session } = useSession();
  const { mutate: globalMutate } = useSWRConfig();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [dragging, setDragging] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { data, error, isLoading, mutate } = internalChatApi.useMessages(conv);
  const messages = Array.isArray(data?.data) ? data.data : [];
  const lastId = messages.at(-1)?.Id;
  // Đang ở cuối thì bám đáy: ảnh tải xong làm khung cao thêm vẫn thấy tin mới nhất.
  const stickRef = useRef(true);
  const scrollToEnd = () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });

  useEffect(() => {
    if (!lastId) return;
    stickRef.current = true;
    scrollToEnd();
    // Mở tin là đã đọc: cập nhật badge ngay, không chờ lượt polling sau.
    globalMutate(internalChatApi.unreadKey);
    globalMutate(internalChatApi.conversationsKey);
  }, [lastId, globalMutate]);

  const afterSend = async () => {
    await mutate();
    globalMutate(internalChatApi.conversationsKey);
  };

  const send = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      await internalChatApi.send(conv, content);
      setText("");
      await afterSend();
    } catch (err: any) {
      message.error(err?.message || "Gửi tin nhắn thất bại.");
    } finally {
      setSending(false);
    }
  };

  // Chọn, dán (Ctrl+V) hay kéo thả ảnh đều gửi luôn, như Messenger.
  const sendImage = async (file?: File) => {
    if (!file || sending) return;
    if (!IMAGE_TYPES.split(",").includes(file.type)) {
      message.error("Chỉ gửi được ảnh JPG, PNG, GIF hoặc WEBP.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      message.error("Ảnh tối đa 8MB.");
      return;
    }
    setSending(true);
    try {
      const imageUrl = await internalChatApi.uploadImage(file);
      await internalChatApi.send(conv, "", imageUrl);
      await afterSend();
    } catch (err: any) {
      message.error(err?.message || "Gửi ảnh thất bại.");
    } finally {
      setSending(false);
    }
  };

  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes("Files");

  return (
    <section
      aria-label={`Trò chuyện với ${conv.name}`}
      className="relative flex h-full min-h-0 w-full flex-col"
      onDragOver={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setDragging(false);
        const file = firstImage(e.dataTransfer.files);
        if (file) sendImage(file);
        else message.error("Chỉ kéo thả được ảnh.");
      }}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-md border-2 border-dashed border-[#0688f0] bg-[#eff6ff]/90 text-sm font-medium text-[#0d74ce]">
          Thả ảnh vào đây để gửi
        </div>
      )}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-3"
        aria-live="polite"
        onScroll={(e) => {
          const el = e.currentTarget;
          stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
      >
        {isLoading && <Spin className="block" />}
        {error && <Alert type="error" showIcon message="Không tải được tin nhắn." />}
        {!isLoading && !error && messages.length === 0 && (
          <Empty
            description={
              conv.kind === "staff" && !conv.peerId
                ? "Gửi câu hỏi cho admin, thư ký. Ban quản lý sẽ trả lời tại đây."
                : "Chưa có tin nhắn. Hãy gửi lời chào!"
            }
          />
        )}
        {messages.map((m) => {
          const mine = m.SenderId === session?.user.Id;
          const who = mine
            ? "Bạn"
            : conv.kind === "staff" && m.FromStaff
              ? `${m.SenderName} (${MANAGEMENT_NAME})`
              : m.SenderName;
          return (
            <div key={m.Id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] ${mine ? "text-right" : ""}`}>
                <div className="mb-1 text-xs text-gray-500">
                  {who} · {formatChatTime(m.CreatedDate)}
                </div>
                {m.ImageUrl && (
                  <a href={m.ImageUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
                    <img
                      src={m.ImageUrl}
                      alt={`Ảnh từ ${mine ? "bạn" : m.SenderName}`}
                      loading="lazy"
                      className="max-h-60 max-w-full rounded-2xl border object-contain"
                      onLoad={() => stickRef.current && scrollToEnd()}
                    />
                  </a>
                )}
                {m.Content && (
                  <div
                    className={`inline-block whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-left ${
                      mine ? "bg-[#0688f0] text-white" : "bg-gray-100 text-gray-900"
                    } ${m.ImageUrl ? "mt-1" : ""}`}
                  >
                    {m.Content}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-end gap-1 border-t p-2">
        <input
          ref={fileRef}
          type="file"
          accept={IMAGE_TYPES}
          className="hidden"
          onChange={(e) => {
            sendImage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <Button
          type="text"
          icon={<ImagePlus size={18} />}
          onClick={() => fileRef.current?.click()}
          disabled={sending}
          aria-label="Gửi ảnh"
          title="Gửi ảnh (hoặc dán Ctrl+V, kéo thả ảnh vào khung chat)"
        />
        <Input.TextArea
          aria-label="Nội dung tin nhắn"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => {
            const file = firstImage(e.clipboardData.files);
            if (file) {
              e.preventDefault();
              sendImage(file);
            }
          }}
          onPressEnter={(e) => {
            if (!e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          autoSize={{ minRows: 1, maxRows: 5 }}
          maxLength={MAX_LENGTH}
          placeholder="Aa (Enter gửi, dán/kéo thả ảnh)"
        />
        <Button
          type="primary"
          icon={<Send size={16} />}
          loading={sending}
          onClick={send}
          disabled={!text.trim()}
          aria-label="Gửi"
        />
      </div>
    </section>
  );
}

/** Danh sách chat + ô chọn người để bắt đầu. */
export function ConversationList({
  activeKey,
  onSelect,
}: {
  activeKey?: string;
  onSelect: (conv: ChatConv) => void;
}) {
  const { isStaff } = useIsChatStaff();
  const [startKind, setStartKind] = useState<ChatKind>("direct");
  const { data, error, isLoading } = internalChatApi.useConversations();
  const items = Array.isArray(data?.data) ? [...data.data] : [];

  // Nhân viên luôn thấy mục Ban quản lý, kể cả khi chưa nhắn lần nào.
  if (!isStaff && !items.some((x) => x.Kind === "staff"))
    items.unshift({ Kind: "staff", PeerId: 0, PeerName: MANAGEMENT_NAME, LastMessage: "Hỏi admin, thư ký", LastMessageDate: "", UnreadCount: 0 });

  const toConv = (x: (typeof items)[number]): ChatConv => ({
    kind: x.Kind,
    // Hộp thư của chính nhân viên không cần Id.
    peerId: x.Kind === "staff" && !isStaff ? undefined : x.PeerId,
    name: x.PeerName,
    avatar: x.PeerAvatar,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2 border-b p-2">
        {isStaff && (
          <Segmented
            block
            size="small"
            value={startKind}
            onChange={(v) => setStartKind(v as ChatKind)}
            options={[
              { label: "Nhắn riêng", value: "direct" },
              { label: `Với tư cách ${MANAGEMENT_NAME}`, value: "staff" },
            ]}
          />
        )}
        <UserAdminSelect
          className="w-full"
          showSearch
          exceptCurrentUser
          placeholder={startKind === "staff" && isStaff ? "Nhắn nhân viên (Ban quản lý)..." : "Nhắn cho đồng nghiệp..."}
          value={undefined}
          onChange={(value: any, option: any) =>
            value &&
            onSelect({
              kind: isStaff ? startKind : "direct",
              peerId: Number(value),
              name: option?.label ?? "Đồng nghiệp",
            })
          }
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {error && <Alert className="m-2" type="error" showIcon message="Không tải được danh sách." />}
        <List
          loading={isLoading}
          dataSource={items}
          locale={{ emptyText: "Chưa có cuộc trò chuyện" }}
          renderItem={(x) => {
            const conv = toConv(x);
            const active = convKey(conv) === activeKey;
            const select = () => onSelect(conv);
            return (
              <List.Item
                className={`cursor-pointer !px-3 hover:bg-gray-50 ${active ? "bg-[#eff6ff]" : ""}`}
                role="button"
                tabIndex={0}
                aria-current={active}
                onClick={select}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select();
                  }
                }}
              >
                <List.Item.Meta
                  avatar={
                    <Badge count={active ? 0 : x.UnreadCount} size="small">
                      <Avatar src={x.PeerAvatar || undefined}>{x.PeerName?.[0]}</Avatar>
                    </Badge>
                  }
                  title={
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate ${x.UnreadCount > 0 ? "font-semibold" : ""}`}>
                        {x.PeerName}
                        {isStaff && x.Kind === "staff" && (
                          <Tag className="!ml-1 !mr-0" color="blue">
                            BQL
                          </Tag>
                        )}
                      </span>
                      {x.LastMessageDate && (
                        <span className="shrink-0 text-xs font-normal text-gray-400">
                          {formatChatTime(x.LastMessageDate)}
                        </span>
                      )}
                    </div>
                  }
                  description={<span className="line-clamp-1">{x.LastMessage}</span>}
                />
              </List.Item>
            );
          }}
        />
      </div>
    </div>
  );
}
