"use client";
import { Button, Card, Image, Popconfirm, Space, Statistic, Table, Tag } from "antd";
import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { FormatDate } from "@/lib/core/utils/myFormat";
import imagesApi, { type IImageReviewItem } from "@/services/api/imagesApi";

const PAGE_SIZE = 20;

// Mục 12-13: ảnh tin bị cờ chất lượng chờ duyệt + báo cáo cho quản lý. API chỉ mở cho role 1, 2 và admin.
const ImageReviewPage = () => {
  const [pageIndex, setPageIndex] = useState(1);
  const [busyId, setBusyId] = useState<number>();
  const report = useSWR("Images/QualityReport", () => imagesApi.qualityReport());
  const list = useSWR(["Images/Review", pageIndex], () => imagesApi.review(pageIndex, PAGE_SIZE));
  const r = report.data?.data;

  const review = async (id: number, approve: boolean) => {
    setBusyId(id);
    try {
      await imagesApi.setReview(id, approve);
      await Promise.all([list.mutate(), report.mutate()]);
    } finally {
      setBusyId(undefined);
    }
  };

  const exportCsv = async () => {
    const blob = (await imagesApi.exportReview()) as unknown as Blob;
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "anh-cho-duyet.csv";
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <>
      <TitlePage title={AppRoutes.imageReview.name} />
      <Card loading={report.isLoading} style={{ marginBottom: 16 }}>
        {r && (
          <Space size={32} wrap>
            <Statistic title="Ảnh đã chấm" value={`${r.Checked}/${r.Total}`} />
            <Statistic title="Chờ duyệt" value={r.Pending} />
            <Statistic title="Độ phân giải thấp" value={r.LowResolution} />
            <Statistic title="Ảnh mờ" value={r.Blurry} />
            <Statistic title="Trùng tin khác" value={r.Duplicate} />
            <Statistic title="Quá hạn 3 tháng" value={r.Expired} />
            <Statistic title="Hết hạn trong 7 ngày" value={r.ExpiringSoon} />
            <Statistic title="Độ nét trung vị" value={r.MedianSharpness ?? "--"} precision={0} />
            {r.Unreadable > 0 && <Statistic title="Không đọc được" value={r.Unreadable} />}
          </Space>
        )}
      </Card>

      <Space style={{ marginBottom: 12 }}>
        <Button onClick={exportCsv} disabled={!r?.Pending}>Xuất CSV ảnh chờ duyệt</Button>
      </Space>

      <Table<IImageReviewItem>
        rowKey="Id"
        loading={list.isLoading}
        dataSource={list.data?.data ?? []}
        pagination={{ current: pageIndex, pageSize: PAGE_SIZE, total: list.data?.totalRow, onChange: setPageIndex, showSizeChanger: false }}
        columns={[
          { title: "Ảnh", width: 110, render: (_, x) => <Image src={x.Path} width={96} height={72} style={{ objectFit: "cover" }} alt={`Ảnh tin ${x.PropId}`} /> },
          { title: "Tin", width: 90, render: (_, x) => <Link href={`${AppRoutes.property.url}/${x.PropId}`}>#{x.PropId}</Link> },
          { title: "Lý do", render: (_, x) => x.Reason?.split("; ").map((reason) => <Tag color="orange" key={reason}>{reason}</Tag>) },
          { title: "Người đăng", dataIndex: "CreatedBy", width: 140 },
          { title: "Ngày ảnh", width: 110, render: (_, x) => (x.UploadedAt ? FormatDate(x.UploadedAt) : "--") },
          {
            title: "Duyệt",
            width: 170,
            render: (_, x) => (
              <Space>
                <Button size="small" type="primary" loading={busyId === x.Id} onClick={() => review(x.Id, true)}>Giữ ảnh</Button>
                <Popconfirm title="Gỡ ảnh này khỏi tin?" onConfirm={() => review(x.Id, false)}>
                  <Button size="small" danger loading={busyId === x.Id}>Gỡ</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </>
  );
};

export default ImageReviewPage;
