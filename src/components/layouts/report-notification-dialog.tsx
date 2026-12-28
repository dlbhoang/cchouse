"use client";

import dayjs from "dayjs";
import { useState } from "react";
import { mutate } from "swr";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import FeedModalPreview from "@/lib/components/admin/feed/modal/preview";
import feedApi from "@/services/api/feed/feedApi";
import type { IFeedResponse } from "@/services/api/feed/IFeed";
import type { IReportSpamResponse } from "@/services/api/reportSpam/IReportSpam";
import reportSpamApi from "@/services/api/reportSpam/reportSpamApi";

type Props = {
  report: IReportSpamResponse;
  onClose: () => void;
};

export default function ReportNotificationDialog({ report, onClose }: Props) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feed, setFeed] = useState<IFeedResponse>();
  const pending = report.Status === 0;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch {
      // axiosClient đã báo lỗi, giữ popup để thử lại.
    } finally {
      setBusy(false);
    }
  };
  const openFeed = () => run(async () => {
    if (!report.FeedId) return;
    setFeed((await feedApi.getById(report.FeedId)).data);
  });
  const process = () => run(async () => {
    if (!report.Id) return;
    await reportSpamApi.process(report.Id, note.trim());
    void mutate((key) => Array.isArray(key) && key[0] === reportSpamApi.mutateKey);
    onClose();
  });

  return <>
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent overlayClassName="bg-black/30" className="w-[min(768px,calc(var(--app-vw100)-32px))] max-w-none max-h-[calc(var(--app-vh100)-32px)] overflow-hidden rounded-2xl border-0 p-0 gap-0 shadow-none [&>button]:right-6 [&>button]:top-8 [&>button>svg]:size-6">
        <header className="min-h-[88px] bg-[#f5f5f5] px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
            <span className="rounded-[10px] bg-[#e5e5e5] px-2.5 py-0.5 text-[#0a0a0a]">{report.Id}</span>
            <time>{dayjs(report.CreatedDate).format("DD/MM/YYYY HH:mm")}</time>
          </div>
          <DialogTitle className="mt-1 text-lg font-bold leading-7 text-[#0a0a0a]">Tin đăng số {report.FeedId} bị báo cáo vi phạm</DialogTitle>
        </header>
        <div className="max-h-[min(630px,calc(var(--app-vh100)-220px))] space-y-6 overflow-y-auto p-6 text-base leading-6">
          <section>
            <h3 className="font-bold">Các loại vi phạm</h3>
            <ul className="mt-2 list-disc pl-6">{report.SpamTypeNames.map((name) => <li key={name}>{name}</li>)}</ul>
            {report.Descriptions && <p className="mt-2 whitespace-pre-wrap">{report.Descriptions}</p>}
          </section>
          <section>
            <h3 className="font-bold">Người báo cáo</h3>
            <dl className="mt-2 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-2.5">
              <dt className="text-[#737373]">Họ tên:</dt><dd className="font-medium">{report.ReporterName || "—"}</dd>
              <dt className="text-[#737373]">Điện thoại:</dt><dd className="font-medium">{report.ReporterPhone || "—"}</dd>
              <dt className="text-[#737373]">Email:</dt><dd className="break-words font-medium">{report.ReporterEmail || "—"}</dd>
            </dl>
          </section>
          {pending ? (
            <label className="block font-bold">
              Ghi chú xử lý
              <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} rows={3} className="mt-2 w-full rounded-[10px] border border-[#e5e5e5] p-3 font-normal" />
            </label>
          ) : (
            <div className="rounded-lg bg-[#dcfce7] px-4 py-2 font-medium text-[#17803d]">{report.StatusName}{report.Note && `: ${report.Note}`}</div>
          )}
        </div>
        <footer className="flex flex-wrap justify-end gap-2 bg-white p-6 pt-0">
          <Button variant="outline" disabled={busy} onClick={openFeed} className="h-10 rounded-[10px] px-4 text-base">Xem tin đăng</Button>
          {pending && <Button disabled={busy} onClick={process} className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base">Đã xử lý</Button>}
        </footer>
      </DialogContent>
    </Dialog>
    {feed && <FeedModalPreview readOnly isModalOpen data={feed} handleCancel={() => setFeed(undefined)} onSubmit={() => undefined} />}
  </>;
}
