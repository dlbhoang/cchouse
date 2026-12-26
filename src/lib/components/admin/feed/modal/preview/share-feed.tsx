import { Input, message } from "antd";
import { Modal } from "@/lib/components/antd-lucide";

export async function shareFeed(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) return;
  const url = `${window.location.origin}/admin/feed/${id}/detail`;
  try { await navigator.clipboard.writeText(url); message.success("Đã sao chép liên kết tin đăng"); }
  catch { Modal.info({ title: "Liên kết tin đăng", content: <Input readOnly value={url} aria-label="Liên kết tin đăng" onFocus={event => event.target.select()} /> }); }
}
