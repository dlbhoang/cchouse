"use client";

import { Button, Empty, Input, Modal, Select, Space, Tag, Typography, message } from "antd";
import { useEffect, useState } from "react";
import { useSWRConfig } from "swr";
import type { IStreetProposal } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import streetApi from "@/services/api/streetApi";

type ReviewFields = {
  ShortName: string;
  VerificationSource: string;
  ReviewNote: string;
  RoadClassification?: number;
};

const classifications = [
  { value: 1, label: "Đường công cộng" },
  { value: 2, label: "Đường nội bộ" },
];

export default function StreetProposalQueue() {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [proposals, setProposals] = useState<IStreetProposal[]>([]);
  const [reviewFields, setReviewFields] = useState<Record<number, ReviewFields>>({});

  const loadProposals = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await streetApi.getProposals();
      const pending = response.data ?? [];
      setProposals(pending);
      setReviewFields((current) => {
        const next = { ...current };
        for (const proposal of pending) {
          next[proposal.Id] ??= {
            ShortName: proposal.Name,
            VerificationSource: "",
            ReviewNote: "",
            RoadClassification: proposal.SuggestedRoadClassification === 0
              ? undefined
              : proposal.SuggestedRoadClassification,
          };
        }
        return next;
      });
    } catch (error) {
      console.error("Failed to load street proposals.", error);
      setProposals([]);
      setLoadError(true);
      message.error("Không thể tải danh sách đề xuất đường.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof ReviewFields>(
    id: number,
    key: K,
    value: ReviewFields[K]
  ) => {
    setReviewFields((current) => ({
      ...current,
      [id]: { ...current[id], [key]: value },
    }));
  };

  const review = async (proposal: IStreetProposal, approve: boolean) => {
    const fields = reviewFields[proposal.Id];
    if (approve && (!fields?.ShortName.trim() || !fields.VerificationSource.trim() || !fields.RoadClassification)) {
      message.error("Cần nhập tên hiển thị, nguồn xác minh và phân loại đường trước khi duyệt.");
      return;
    }

    setLoading(true);
    try {
      await streetApi.reviewProposal(proposal.Id, {
        Approve: approve,
        ShortName: fields?.ShortName ?? "",
        VerificationSource: fields?.VerificationSource ?? "",
        ReviewNote: fields?.ReviewNote ?? "",
        RoadClassification: fields?.RoadClassification ?? 0,
      });
      message.success(approve ? "Đã duyệt và thêm đường vào danh mục." : "Đã từ chối đề xuất.");
      if (approve) {
        await mutate((key) => Array.isArray(key) && String(key[0]).startsWith("addr-street-"));
      }
      await loadProposals();
    } catch (error) {
      console.error("Failed to review street proposal.", error);
      message.error("Không thể xử lý đề xuất đường.");
    } finally {
      setLoading(false);
    }
  };

  // Figma không có nút này: chỉ hiện khi thật sự có đề xuất chờ duyệt.
  useEffect(() => {
    streetApi.getProposals().then((response) => setProposals(response.data ?? [])).catch(() => setLoadError(true));
  }, []);

  return (
    <>
      {(proposals.length > 0 || loadError) && (
        <Button
          onClick={() => {
            setOpen(true);
            void loadProposals();
          }}
        >
          Đề xuất đường{proposals.length > 0 && ` (${proposals.length})`}
        </Button>
      )}
      <Modal
        title="Đề xuất bổ sung tên đường"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={760}
        destroyOnHidden
      >
        <div className="max-h-[calc(70*var(--app-vh))] space-y-3 overflow-y-auto py-1">
          {loadError && !loading ? (
            <Empty description="Tải đề xuất thất bại. Kiểm tra API hoặc quyền truy cập rồi thử lại." />
          ) : proposals.length === 0 && !loading ? (
            <Empty description="Không có đề xuất đang chờ duyệt" />
          ) : proposals.map((proposal) => {
            const fields = reviewFields[proposal.Id] ?? {
              ShortName: proposal.Name,
              VerificationSource: "",
              ReviewNote: "",
            };
            return (
              <section key={proposal.Id} className="space-y-3 rounded-lg border border-[#e5e5e5] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Typography.Title level={5} className="!mb-1">{proposal.Name}</Typography.Title>
                    <Typography.Text type="secondary">
                      {proposal.WardName}{proposal.DistrictName ? `, ${proposal.DistrictName}` : ""}
                    </Typography.Text>
                  </div>
                  <Tag color="gold">Chờ duyệt</Tag>
                </div>
                <Typography.Paragraph className="!mb-0">
                  Lý do đề xuất: {proposal.Reason || "Không có"}
                </Typography.Paragraph>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    aria-label="Tên hiển thị"
                    placeholder="Tên hiển thị"
                    value={fields.ShortName}
                    onChange={(event) => updateField(proposal.Id, "ShortName", event.target.value)}
                  />
                  <Input
                    aria-label="Nguồn xác minh"
                    placeholder="Nguồn xác minh chính thức"
                    value={fields.VerificationSource}
                    onChange={(event) => updateField(proposal.Id, "VerificationSource", event.target.value)}
                  />
                  <Select
                    aria-label="Phân loại đường"
                    className="w-full"
                    placeholder="Chọn phân loại đường"
                    options={classifications}
                    value={fields.RoadClassification}
                    onChange={(value: number) => updateField(proposal.Id, "RoadClassification", value)}
                  />
                  <Input
                    aria-label="Ghi chú xử lý"
                    placeholder="Ghi chú xử lý (không bắt buộc)"
                    value={fields.ReviewNote}
                    onChange={(event) => updateField(proposal.Id, "ReviewNote", event.target.value)}
                  />
                </div>
                <Space>
                  <Button
                    type="primary"
                    loading={loading}
                    onClick={() => void review(proposal, true)}
                  >
                    Duyệt và thêm vào danh mục
                  </Button>
                  <Button
                    danger
                    loading={loading}
                    onClick={() => void review(proposal, false)}
                  >
                    Từ chối
                  </Button>
                </Space>
              </section>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
