import { useState } from "react";
import { Tooltip } from "antd";
import { useSession } from "next-auth/react";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import type { IFeedResponse } from "@/services/api/feed/IFeed";
import { shareFeed } from "../share-feed";

export default function GalleryActions({ data }: { data: IFeedResponse }) {
  const { data: session } = useSession();
  const { data: saved, mutate } = userAdminApi.useGetSaveProps(session?.user.Id ?? 0);
  const [saving, setSaving] = useState(false);
  const propertyId = data.Property.RefPropId;
  const inCart = saved?.data?.some(item => item.Id === propertyId) ?? false;
  const toggleCart = async () => {
    if (!propertyId || saving) return;
    setSaving(true);
    try { await userAdminApi.toggleSaveProp(propertyId); await mutate(); }
    catch { /* API client displays the error; retain the current saved state. */ }
    finally { setSaving(false); }
  };
  return <div className="feed-gallery-actions" aria-label="Thao tác tin đăng">
    <Tooltip title={!propertyId ? "Tin chưa liên kết với BĐS nội bộ" : inCart ? "Bỏ khỏi giỏ BĐS" : "Thêm vào giỏ BĐS"}><button type="button" aria-label={inCart ? "Bỏ khỏi giỏ BĐS" : "Thêm vào giỏ BĐS"} aria-pressed={inCart} disabled={!propertyId || !saved || saving} onClick={toggleCart}><img src="/images/feed-detail/cart.svg" alt="" /></button></Tooltip>
    <Tooltip title="Chức năng yêu thích của tài khoản quản trị đang được bổ sung"><button type="button" aria-label="Yêu thích tin đăng" disabled><img src="/images/feed-detail/favorite.svg" alt="" /></button></Tooltip>
    <Tooltip title="Chia sẻ tin đăng"><button type="button" aria-label="Chia sẻ tin đăng" disabled={!data.Id} onClick={() => shareFeed(data.Id)}><img src="/images/feed-detail/gallery-share.svg" alt="" /></button></Tooltip>
  </div>;
}
