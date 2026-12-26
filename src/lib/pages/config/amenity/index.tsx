"use client";
import { Button, Card, Form, Input, Modal, Popconfirm, Segmented, Select, Space, Table, Tag, Tooltip, message } from "antd";
import { Check, EyeOff, MapPin, RefreshCw, SquarePen, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import amenityApi, {
  EAmenityStatus,
  EAmenityType,
  amenityStatusLabel,
  amenityTypeLabel,
  type IAmenity,
} from "@/services/api/property/amenityApi";

const typeOptions = Object.entries(amenityTypeLabel).map(([value, label]) => ({ value: Number(value), label }));

// Tiện ích xung quanh lấy từ OpenStreetMap: chỉ điểm "Đã duyệt" hiện trên trang tin.
const AmenityPage = () => {
  const { data, isValidating, mutate } = amenityApi.useGet();
  const [status, setStatus] = useState<EAmenityStatus>(EAmenityStatus.Pending);
  const [type, setType] = useState<EAmenityType>();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [editing, setEditing] = useState<IAmenity>();
  const [busy, setBusy] = useState(false);

  const all = data?.data ?? [];
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (x) => x.Status === status && (type === undefined || x.Type === type) && (!q || x.Name.toLowerCase().includes(q)),
    );
  }, [all, status, type, search]);
  const count = (s: EAmenityStatus) => all.filter((x) => x.Status === s).length;

  const changeStatus = async (ids: number[], next: EAmenityStatus) => {
    if (!ids.length) return;
    setBusy(true);
    try {
      await amenityApi.setStatus(ids, next);
      setSelected([]);
      await mutate();
    } finally {
      setBusy(false);
    }
  };

  const sync = async () => {
    setBusy(true);
    try {
      const res = await amenityApi.sync();
      message.success(res.message);
      await mutate();
    } catch {
      // Lỗi Overpass quá tải đã được axios interceptor báo.
    } finally {
      setBusy(false);
    }
  };

  const onSave = async ({ Name, Type }: { Name: string; Type: EAmenityType }) => {
    if (!editing) return;
    setBusy(true);
    try {
      await amenityApi.update(editing.Id, Name.trim(), Type);
      setEditing(undefined);
      await mutate();
    } catch {
      // Giữ hộp thoại mở để sửa.
    } finally {
      setBusy(false);
    }
  };

  const statusActions = (ids: number[], small = false) => (
    <>
      {status !== EAmenityStatus.Approved && (
        <Button size={small ? "small" : "middle"} icon={<Check size={16} />} disabled={!ids.length} onClick={() => changeStatus(ids, EAmenityStatus.Approved)}>
          Duyệt
        </Button>
      )}
      {status !== EAmenityStatus.Hidden && (
        <Button size={small ? "small" : "middle"} danger icon={<EyeOff size={16} />} disabled={!ids.length} onClick={() => changeStatus(ids, EAmenityStatus.Hidden)}>
          Ẩn
        </Button>
      )}
      {status !== EAmenityStatus.Pending && (
        <Button size={small ? "small" : "middle"} icon={<Undo2 size={16} />} disabled={!ids.length} onClick={() => changeStatus(ids, EAmenityStatus.Pending)}>
          Chờ duyệt
        </Button>
      )}
    </>
  );

  return (
    <Card>
      <Space className="mb-3 w-full justify-between" wrap>
        <TitlePage title={AppRoutes.amenity.name} />
        <Popconfirm
          title="Đồng bộ từ OpenStreetMap"
          description="Tải lại tiện ích (có thể mất 1–3 phút). Điểm mới vào mục Chờ duyệt; tên/loại đã sửa tay được giữ."
          okText="Đồng bộ"
          cancelText="Hủy"
          onConfirm={sync}
        >
          <Button icon={<RefreshCw size={16} />} loading={busy && !editing}>
            Đồng bộ OSM
          </Button>
        </Popconfirm>
      </Space>

      <Space className="mb-3" wrap>
        <Segmented<EAmenityStatus>
          value={status}
          onChange={(v) => {
            setStatus(v);
            setSelected([]);
          }}
          options={[EAmenityStatus.Pending, EAmenityStatus.Approved, EAmenityStatus.Hidden].map((s) => ({
            value: s,
            label: `${amenityStatusLabel[s].text} (${count(s)})`,
          }))}
        />
        <Select allowClear placeholder="Loại tiện ích" style={{ width: 200 }} options={typeOptions} value={type} onChange={setType} />
        <Input.Search allowClear placeholder="Tìm theo tên" style={{ width: 240 }} onSearch={setSearch} onChange={(e) => !e.target.value && setSearch("")} />
        {statusActions(selected)}
        {selected.length > 0 && <span>Đã chọn {selected.length}</span>}
      </Space>

      <Table<IAmenity>
        rowKey="Id"
        size="small"
        loading={isValidating || busy}
        dataSource={rows}
        rowSelection={{ selectedRowKeys: selected, onChange: (keys) => setSelected(keys as number[]), preserveSelectedRowKeys: false }}
        pagination={{ defaultPageSize: 50, showSizeChanger: true, showTotal: (t) => `${t} tiện ích` }}
        columns={[
          {
            title: "Tên",
            dataIndex: "Name",
            render: (name: string, r) => (
              <Space size={4}>
                {name}
                {r.IsEdited && (
                  <Tooltip title="Đã sửa tay: đồng bộ OSM không ghi đè tên/loại">
                    <Tag>đã sửa</Tag>
                  </Tooltip>
                )}
              </Space>
            ),
          },
          { title: "Loại", dataIndex: "Type", width: 190, render: (t: EAmenityType) => amenityTypeLabel[t] },
          {
            title: "Trạng thái",
            dataIndex: "Status",
            width: 120,
            render: (s: EAmenityStatus) => <Tag color={amenityStatusLabel[s].color}>{amenityStatusLabel[s].text}</Tag>,
          },
          {
            title: "Vị trí",
            key: "map",
            width: 80,
            align: "center",
            render: (_, r) => (
              <a
                href={`https://www.openstreetmap.org/?mlat=${r.Lat}&mlon=${r.Lng}#map=18/${r.Lat}/${r.Lng}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Xem ${r.Name} trên bản đồ`}
              >
                <MapPin size={18} />
              </a>
            ),
          },
          {
            title: "Thao tác",
            key: "action",
            width: 230,
            render: (_, r) => (
              <Space size={4}>
                <Button size="small" type="text" aria-label="Sửa tiện ích" icon={<SquarePen size={16} />} onClick={() => setEditing(r)} />
                {statusActions([r.Id], true)}
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={!!editing}
        title="Sửa tiện ích"
        okText="Cập nhật"
        cancelText="Hủy bỏ"
        confirmLoading={busy}
        okButtonProps={{ htmlType: "submit", form: "amenity-form" }}
        onCancel={() => setEditing(undefined)}
        destroyOnHidden
      >
        <Form id="amenity-form" layout="vertical" onFinish={onSave} disabled={busy} initialValues={{ Name: editing?.Name, Type: editing?.Type }}>
          <Form.Item
            name="Name"
            label="Tên tiện ích"
            rules={[
              { required: true, whitespace: true, message: "Vui lòng nhập tên" },
              { max: 255, message: "Tối đa 255 ký tự" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="Type" label="Loại" rules={[{ required: true, message: "Vui lòng chọn loại" }]}>
            <Select options={typeOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AmenityPage;
