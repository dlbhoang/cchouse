import { Button, Checkbox, Modal, Switch, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Eye, SquarePen, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import { FormatNumber } from "@/lib/core/utils/myFormat";
import { IPropTypeResponse } from "@/lib/interfaces/Property/IPropType";
import propTypeApi from "@/services/api/property/propTypeApi";

type Props = {
  data: IPropTypeResponse[];
  loading: boolean;
  onView: (item: IPropTypeResponse) => void;
  onEdit: (item: IPropTypeResponse) => void;
  handleMutate: () => void;
};

const PropTypeTable = ({ data, loading, onView, onEdit, handleMutate }: Props) => {
  const { data: session } = useSession();
  const [savingId, setSavingId] = useState<number>();
  const canManage = [1, 2].includes(session?.user?.RoleId ?? 0);

  const run = async (id: number, action: () => Promise<unknown>) => {
    setSavingId(id);
    try {
      await action();
      handleMutate();
    } catch (e: any) {
      NotiBase("error", e?.message ?? "Không thể cập nhật loại bất động sản");
    } finally {
      setSavingId(undefined);
    }
  };

  const remove = (record: IPropTypeResponse) =>
    Modal.confirm({
      title: "Xóa loại bất động sản?",
      content: `Bạn có chắc muốn xóa loại "${record.Name}"?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: () => run(record.Id, () => propTypeApi.delete(record.Id)),
    });

  const cols: ColumnsType<IPropTypeResponse> = [
    { title: "Mã", dataIndex: "Id", width: 70 },
    { title: "Tên loại", dataIndex: "Name", width: 200, render: (v) => <span className="font-medium">{v}</span> },
    { title: "Người tạo", dataIndex: "CreatedBy", width: 160 },
    {
      title: "Tình Trạng",
      dataIndex: "IsActive",
      width: 180,
      render: (value: boolean, record) => (
        <span className="inline-flex items-center gap-2">
          <Switch
            checked={value}
            loading={savingId === record.Id}
            aria-label={`${value ? "Tạm ẩn" : "Sử dụng"} loại ${record.Name}`}
            onChange={() => run(record.Id, () => propTypeApi.toggleActive(record.Id))}
          />
          {value ? "Đang sử dụng" : "Tạm ẩn"}
        </span>
      ),
    },
    { title: "Mua bán", dataIndex: "PropSellCount", width: 120, render: (v) => FormatNumber(v) },
    { title: "Cho thuê", dataIndex: "PropRentCount", width: 120, render: (v) => FormatNumber(v) },
    {
      title: "Hiển thị website",
      dataIndex: "ShowWebsite",
      width: 160,
      render: (val: boolean, record) => (
        <Checkbox
          checked={val}
          disabled={savingId === record.Id}
          onChange={(e) =>
            run(record.Id, () => propTypeApi.update({ ...record, ShowWebsite: e.target.checked }))
          }
        >
          Hiển thị
        </Checkbox>
      ),
    },
    {
      title: "Thao tác",
      width: 120,
      align: "center",
      render: (_, record) => (
        <span className="inline-flex gap-1">
          <Button type="text" size="small" className="role-action-button" aria-label={`Xem ${record.Name}`} icon={<Eye className="size-4" />} onClick={() => onView(record)} />
          {canManage && (
            <>
              <Button type="text" size="small" className="role-action-button" aria-label={`Sửa ${record.Name}`} icon={<SquarePen className="size-4" />} onClick={() => onEdit(record)} />
              <Button type="text" size="small" danger className="role-action-button" aria-label={`Xóa ${record.Name}`} icon={<Trash2 className="size-4 text-[#dc3e42]" />} onClick={() => remove(record)} />
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <Table<IPropTypeResponse>
      className="role-table"
      rowKey="Id"
      columns={cols}
      dataSource={data}
      loading={loading}
      pagination={false}
      size="small"
      scroll={{ x: 1100 }}
      locale={{ emptyText: "Không tìm thấy dữ liệu" }}
    />
  );
};

export default PropTypeTable;
