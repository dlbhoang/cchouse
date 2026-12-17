import useSWR from "swr";
import type { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "./api_config";
import imagesApi from "./imagesApi";

const url = "InternalChat";
// shortcut: polling 5s thay cho realtime (backend chưa có SignalR, proxy Next.js không chuyển WebSocket); đổi sang SignalR khi cần tức thời.
const POLL_MS = 5000;
// Chat gửi liên tục: không hiện toast "Đã gửi tin nhắn" / "Tải file thành công"; lỗi vẫn báo.
const SILENT = { silent: true };

export interface IInternalChatMessage {
  Id: number;
  EmployeeId: number;
  SenderId: number;
  SenderName: string;
  SenderAvatar?: string | null;
  FromStaff: boolean;
  Content: string;
  ImageUrl?: string | null;
  CreatedDate: string;
}

export type ChatKind = "staff" | "direct";

// Kind "staff" = hộp thư Ban quản lý (PeerId = Id nhân viên); "direct" = tin nhắn riêng (PeerId = người kia).
export interface IInternalChatConversation {
  Kind: ChatKind;
  PeerId: number;
  PeerName: string;
  PeerAvatar?: string | null;
  LastMessage: string;
  LastMessageDate: string;
  UnreadCount: number;
}

/** Một cuộc trò chuyện đang mở. peerId bỏ trống = hộp thư Ban quản lý của chính nhân viên. */
export type ChatConv = { kind: ChatKind; peerId?: number; name: string; avatar?: string | null };

export const convKey = (c: Pick<ChatConv, "kind" | "peerId">) => `${c.kind}:${c.peerId ?? "me"}`;

const internalChatApi = {
  unreadKey: `${url}/Unread`,
  conversationsKey: `${url}/Conversations`,
  useUnread() {
    return useSWR(
      `${url}/Unread`,
      (route) => axiosClient.get<any, ISingleData<number>>(route),
      { refreshInterval: POLL_MS }
    );
  },
  useConversations() {
    return useSWR(
      `${url}/Conversations`,
      (route) => axiosClient.get<any, IListData<IInternalChatConversation>>(route),
      { refreshInterval: POLL_MS }
    );
  },
  useMessages(conv?: Pick<ChatConv, "kind" | "peerId">) {
    const key = !conv
      ? null
      : conv.kind === "direct"
        ? `${url}/Direct/${conv.peerId}`
        : `${url}/Messages${conv.peerId ? `?employeeId=${conv.peerId}` : ""}`;
    return useSWR(key, (route) => axiosClient.get<any, IListData<IInternalChatMessage>>(route), {
      refreshInterval: POLL_MS,
    });
  },
  send(conv: Pick<ChatConv, "kind" | "peerId">, content: string, imageUrl?: string) {
    return conv.kind === "direct"
      ? axiosClient.post<any, ISingleData<IInternalChatMessage>>(`${url}/Direct`, {
          RecipientId: conv.peerId,
          Content: content,
          ImageUrl: imageUrl,
        }, SILENT)
      : axiosClient.post<any, ISingleData<IInternalChatMessage>>(`${url}/Messages`, {
          EmployeeId: conv.peerId,
          Content: content,
          ImageUrl: imageUrl,
        }, SILENT);
  },
  // Upload qua Images/Upload có sẵn (kiểm tra định dạng + chữ ký file, tối đa 8MB) vào thư mục InternalChat.
  async uploadImage(file: File) {
    const form = new FormData();
    form.append("Files", file);
    form.append("TableName", "InternalChat");
    const res: any = await imagesApi.upload(form);
    const imageUrl = Array.isArray(res?.data) ? res.data[0] : undefined;
    if (typeof imageUrl !== "string") throw new Error("Tải ảnh thất bại.");
    return imageUrl;
  },
};

export default internalChatApi;
