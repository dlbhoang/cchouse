"use client";
import { Alert, Button, Spin } from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import FeedModalPreview from "@/lib/components/admin/feed/modal/preview";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import feedApi from "@/services/api/feed/feedApi";
import type { IFeedResponse } from "@/services/api/feed/IFeed";

export default function FeedDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [data, setData] = useState<IFeedResponse>();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const back = () => {
    const returnTo = params?.get("returnTo");
    router.push(returnTo === AppRoutes.feed.url || returnTo?.startsWith(`${AppRoutes.feed.url}?`) ? returnTo : AppRoutes.feed.url);
  };
  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    setData(undefined);
    feedApi.getById(id).then(result => {
      if (!result.data?.Id) throw new Error("Feed not found");
      if (active) setData(result.data);
    }).catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, revision]);
  if (loading) return <div style={{ padding: 48, textAlign: "center" }}><Spin size="large" /></div>;
  if (failed || !data) return <Alert type="error" message="Không tải được tin đăng" action={<><Button onClick={() => setRevision(value => value + 1)}>Thử lại</Button><Button onClick={back}>Quay lại</Button></>} />;
  return <FeedModalPreview asPage isModalOpen data={data} showEdit handleCancel={back} onSubmit={() => {}} />;
}
