import { Button, Input, Modal, message, Space } from "antd";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import type { IStreetResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { SelectType } from "@/lib/types/common";
import streetApi from "@/services/api/streetApi";
import SelectBase from "../base/SelectBase";

type Props = SelectType & {
  isNew?: boolean;
  scopeByWard?: boolean;
  /** Quận/huyện cũ: đường cũ chưa gắn phường được liệt kê theo quận. */
  districtId?: string | number | null;
  allowProposal?: boolean;
  /** Nút + cạnh ô để đề xuất tên đường chưa có trong danh mục. */
  proposalButton?: boolean;
};

export const StreetSelect = ({
  parentVal,
  value,
  mode,
  isNew,
  scopeByWard = false,
  districtId,
  allowProposal = false,
  proposalButton = false,
  onChange,
  ...props
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IStreetResponse[]>([]);
  const [selectedStreet, setSelectedStreet] = useState<IStreetResponse>();
  const [searchText, setSearchText] = useState("");
  const [proposalOpen, setProposalOpen] = useState(false);
  const [proposalName, setProposalName] = useState("");
  const [proposalReason, setProposalReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!parentVal) {
      setData([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const fetchData = async () => {
      try {
        const result = await streetApi.get({
          ...(scopeByWard
            ? isNew
              ? { WardId: parentVal }
              : { DistrictId: Number(districtId) }
            : isNew
              ? { ProvinceId: parentVal }
              : { DistrictId: parentVal }),
          IsNew: isNew,
          pageIndex: 1,
          pageSize: 10000,
        });
        const streets = result.data ?? [];
        if (active)
          setData(
            scopeByWard && !isNew
              ? streets.filter((e) => !e.OldWardId || e.OldWardId === Number(parentVal))
              : streets
          );
      } catch (error) {
        if (!active) return;
        console.error("Failed to load streets.", error);
        setData([]);
        message.error("Không thể tải dữ liệu tên đường.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchData();
    return () => {
      active = false;
    };
  }, [parentVal, isNew, scopeByWard, districtId]);

  // Đường đã lưu có thể không nằm trong danh sách lọc theo phường/quận; tải riêng để không hiện số ID thay cho tên.
  useEffect(() => {
    const id = Number(value);
    if (mode || !value || !Number.isFinite(id) || loading || data.some((e) => Number(e.Id) === id)) return;
    let active = true;
    streetApi
      .getById(id)
      .then((result) => active && setSelectedStreet(result.data))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [value, mode, loading, data]);

  const submitProposal = async () => {
    const name = proposalName.trim();
    const reason = proposalReason.trim();
    if (!parentVal || !name || !reason) {
      message.error("Nhập tên đường và lý do đề xuất.");
      return;
    }
    try {
      setSubmitting(true);
      await streetApi.submitProposal({
        WardId: Number(parentVal),
        IsNew: Boolean(isNew),
        Name: name,
        Reason: reason,
      });
      setProposalOpen(false);
      setProposalReason("");
      message.success("Đề xuất đã gửi, chờ quản trị viên xác minh và phê duyệt.");
    } catch (error) {
      console.error("Failed to submit street proposal.", error);
      message.error("Không thể gửi đề xuất tên đường.");
    } finally {
      setSubmitting(false);
    }
  };

  const openProposal = () => {
    setProposalName(searchText.trim());
    setProposalReason("");
    setProposalOpen(true);
  };

  const emptyContent = parentVal ? (
    <div className="flex flex-col items-center gap-2 p-2 text-center">
      <span>Danh mục chưa có tên đường phù hợp với phường/xã đã chọn.</span>
      {allowProposal && scopeByWard && (
        <Button
          type="link"
          onMouseDown={(event) => event.preventDefault()}
          onClick={openProposal}
        >
          Đề xuất bổ sung tên đường
        </Button>
      )}
    </div>
  ) : undefined;

  const select = (
      <SelectBase
        value={value}
        mode={mode}
        placeholder="Đường"
        allowClear
        options={(selectedStreet && !data.some((e) => Number(e.Id) === Number(selectedStreet.Id)) && Number(selectedStreet.Id) === Number(value) ? [...data, selectedStreet] : data).map((e) => ({
          label: `${e.Name}${e.RoadClassification === 2 ? " (Đường nội bộ)" : ""}`,
          value: e.Id,
          slug: e.Slug,
        }))}
        onChange={onChange}
        onSearch={setSearchText}
        loading={loading}
        notFoundContent={!loading ? emptyContent : undefined}
        {...props}
      />
  );

  return (
    <>
      {proposalButton ? (
        <Space.Compact block>
          {select}
          <Button
            icon={<Plus size={16} />}
            disabled={!parentVal}
            aria-label="Đề xuất bổ sung tên đường"
            title={parentVal ? "Đề xuất bổ sung tên đường" : "Chọn phường / xã trước"}
            className="!h-10 !w-10"
            onClick={openProposal}
          />
        </Space.Compact>
      ) : select}
      <Modal
        title="Đề xuất bổ sung tên đường"
        open={proposalOpen}
        confirmLoading={submitting}
        onCancel={() => setProposalOpen(false)}
        onOk={() => void submitProposal()}
        okText="Gửi đề xuất"
        cancelText="Hủy"
      >
        <p className="mb-3 text-sm text-neutral-600">
          Đề xuất sẽ không được thêm vào danh mục cho đến khi quản trị viên xác minh và phê duyệt.
        </p>
        <Input
          value={proposalName}
          maxLength={255}
          placeholder="Tên đường cần đề xuất"
          onChange={(event) => setProposalName(event.target.value)}
        />
        <Input.TextArea
          className="mt-3"
          value={proposalReason}
          maxLength={1000}
          rows={3}
          placeholder="Lý do đề xuất hoặc nguồn tham khảo (nếu có)"
          onChange={(event) => setProposalReason(event.target.value)}
        />
      </Modal>
    </>
  );
};
