"use client";

import { FilterField } from "@/lib/components/shared/MyFormItem/FilterField";
import { Button, ConfigProvider, Descriptions, Input, Modal, Select, Switch, Pagination } from "antd";
import { Edit2, Eye, Plus, Search, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { NotiBase } from "@/lib/components/shared/NotiBase";
import type { IProvinceResponse, IWardResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import provinceApi from "@/services/api/provinceApi";
import wardApi from "@/services/api/wardApi";
import areaApi from "@/services/api/area/areaApi";
import mergeWardApi, { type IMergeWard } from "@/services/api/mergeWardApi";
import { wardLabel } from "./wardLabel";
import type { IAreaRequest, IAreaResponse } from "@/services/api/area/IArea";
import { adminDesignTheme } from "@/lib/core/configs/admin-design";

import "./area-manager.css";

type AreaFormState = {
  Name: string;
  ProvinceId?: number;
  IsNewAddress: boolean;
  WardIds: number[];
  IsActive: boolean;
};

const PAGE_SIZE = 10;
const emptyForm: AreaFormState = {
  Name: "",
  ProvinceId: undefined,
  IsNewAddress: true,
  WardIds: [],
  IsActive: true,
};

const AreaManagerPage = () => {
  const [rows, setRows] = useState<IAreaResponse[]>([]);
  const [provinces, setProvinces] = useState<IProvinceResponse[]>([]);
  const [wards, setWards] = useState<IWardResponse[]>([]);
  const [merges, setMerges] = useState<IMergeWard[]>([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [wardSearch, setWardSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<IAreaResponse>();
  const [viewing, setViewing] = useState<IAreaResponse>();
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [form, setForm] = useState<AreaFormState>(emptyForm);

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const response = await areaApi.get({
        pageIndex: page,
        pageSize: PAGE_SIZE,
        search,
      });
      setRows(response.data ?? []);
      setTotal(response.totalRow ?? 0);
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  useEffect(() => {
    mergeWardApi.get()
      .then((response) => setMerges(response.data ?? []))
      .catch(() => setMerges([]));
  }, []);

  useEffect(() => {
    provinceApi.get({ pageIndex: 1, pageSize: 1000 })
      .then((response) => setProvinces(response.data ?? []))
      .catch(() => setProvinces([]));
  }, []);

  useEffect(() => {
    if (!modalOpen || !form.ProvinceId) {
      setWards([]);
      return;
    }
    wardApi.get({
      pageIndex: 1,
      pageSize: 1000,
      ProvinceId: form.ProvinceId,
      IsNew: form.IsNewAddress,
    })
      .then((response) => setWards(response.data ?? []))
      .catch(() => setWards([]));
  }, [form.IsNewAddress, form.ProvinceId, modalOpen]);

  const openAdd = () => {
    setEditing(undefined);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (row: IAreaResponse) => {
    setEditing(row);
    setForm({
      Name: row.Name,
      ProvinceId: row.ProvinceId,
      IsNewAddress: row.IsNewAddress,
      WardIds: row.WardIds,
      IsActive: row.IsActive,
    });
    setModalOpen(true);
  };

  const setField = <K extends keyof AreaFormState>(key: K, value: AreaFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    if (!form.Name.trim() || !form.ProvinceId || !form.WardIds.length) {
      NotiBase("error", "Vui lòng nhập tên khu vực, tỉnh/thành phố và chọn ít nhất một phường/xã.");
      return;
    }
    const request: IAreaRequest = {
      ...form,
      Name: form.Name.trim(),
      ProvinceId: form.ProvinceId,
      WardIds: form.WardIds,
    };
    setSaving(true);
    try {
      if (editing) await areaApi.update(editing.Id, request);
      else await areaApi.add(request);
      setModalOpen(false);
      await loadRows();
    } catch {
      // The API client reports request errors to the user.
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (row: IAreaResponse, isActive: boolean) => {
    try {
      await areaApi.update(row.Id, {
        Name: row.Name,
        ProvinceId: row.ProvinceId,
        IsNewAddress: row.IsNewAddress,
        WardIds: row.WardIds,
        IsActive: isActive,
      });
      await loadRows();
    } catch {
      // The API client reports request errors to the user.
    }
  };

  const remove = (row: IAreaResponse) => {
    Modal.confirm({
      title: "Xóa khu vực",
      content: `Bạn có chắc muốn xóa "${row.Name}" không?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        await areaApi.delete(row.Id);
        await loadRows();
      },
    });
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visibleRows = rows.filter((row) =>
    statusFilter === "all" ||
    (statusFilter === "active" ? row.IsActive : !row.IsActive)
  );

  return (
    <ConfigProvider theme={{ token: adminDesignTheme }}>
      <main className="area-manager-page">
        <header className="area-manager-heading">
          <h1>QUẢN LÝ KHU VỰC</h1>
          <div className="area-manager-heading-actions">
            <form
              className="area-manager-search"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                setSearch(query.trim());
              }}
            >
              <Search size={17} aria-hidden="true" />
              <Input
                variant="borderless" aria-label="Tìm nhanh theo tên khu vực, tên quận"
                placeholder="Tìm nhanh theo tên khu vực, tên quận"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                allowClear
              />
            </form>
            <Select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { label: "Tất cả trạng thái", value: "all" },
                { label: "Đang hoạt động", value: "active" },
                { label: "Ngừng hoạt động", value: "inactive" },
              ]}
            />
            <Button type="primary" icon={<Plus size={17} />} onClick={openAdd}>
              Thêm mới
            </Button>
          </div>
        </header>

        <section className="area-manager-table-wrap" aria-busy={loading}>
          <table className="area-manager-table">
            <colgroup>
              <col style={{ width: 200 }} />
              <col />
              <col style={{ width: 120 }} />
              <col style={{ width: 144 }} />
            </colgroup>
            <thead>
              <tr>
                <th>Tên khu vực</th>
                <th>Các phường trong khu vực</th>
                <th>Trạng thái</th>
                <th className="area-manager-actions-heading">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.Id}>
                  <td><strong>{row.Name}</strong></td>
                  <td>
                    <ol className="area-manager-ward-list">
                      {row.WardNames.map((name, index) => <li key={row.WardIds[index]}>{wardLabel(merges, row.WardIds[index], name, row.IsNewAddress)}</li>)}
                    </ol>
                  </td>
                  <td>
                    <Switch
                      checked={row.IsActive}
                      onChange={(checked) => updateStatus(row, checked)}
                      aria-label={`Trạng thái ${row.Name}`}
                    />
                  </td>
                  <td className="area-manager-actions">
                    <button type="button" aria-label={`Xem ${row.Name}`} onClick={() => setViewing(row)}><Eye size={18} /></button>
                    <button type="button" aria-label={`Sửa ${row.Name}`} onClick={() => openEdit(row)}><Edit2 size={17} /></button>
                    <button type="button" aria-label={`Xóa ${row.Name}`} onClick={() => remove(row)}><Trash2 size={17} /></button>
                  </td>
                </tr>
              ))}
              {!visibleRows.length && (
                <tr>
                  <td className="area-manager-empty" colSpan={4}>
                    {loading ? "Đang tải..." : loadError ? "Không thể tải danh sách khu vực. Vui lòng thử lại." : "Chưa có khu vực nào."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <footer className="area-manager-pagination">
          <span>{loadError ? "Không thể tải dữ liệu khu vực" : total ? `Hiển thị ${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, total)} trong ${total} khu vực` : "0 khu vực"}</span>
          <div>
            <Pagination current={page} pageSize={PAGE_SIZE} total={total} onChange={setPage} showSizeChanger={false} />
          </div>
        </footer>

        <Modal
          open={modalOpen}
          title={editing ? "CHỈNH SỬA KHU VỰC" : "THÊM MỚI KHU VỰC"}
          onCancel={() => setModalOpen(false)}
          footer={null}
          centered
          width={640}
          className="area-manager-modal"
          closeIcon={<X size={18} />}
        >
          <div className="area-manager-form">
          <FilterField label={<>Tên khu vực <span className="text-red-600">*</span></>}>
          <Input id="area-name" aria-label="Tên khu vực" maxLength={200} placeholder="Nhập" value={form.Name} onChange={(event) => setField("Name", event.target.value)} />
          </FilterField>

          <div className="area-address-mode">
            <div>
              <strong>Tìm theo địa chỉ mới sau sáp nhập</strong>
            </div>
            <Switch checked={form.IsNewAddress} onChange={(checked) => setForm((current) => ({ ...current, IsNewAddress: checked, WardIds: [] }))} />
          </div>

          <FilterField label={<>Chọn Tỉnh/Thành phố <span className="text-red-600">*</span></>}>
          <Select
            id="area-province" aria-label="Tỉnh/Thành phố"
            showSearch
            optionFilterProp="label"
            placeholder="Chọn"
            value={form.ProvinceId}
            options={provinces.map((province) => ({ value: province.Id, label: province.Name }))}
            onChange={(value) => setForm((current) => ({ ...current, ProvinceId: value, WardIds: [] }))}
          />
          </FilterField>

          <FilterField label={<>Các Phường trong khu vực <span className="text-red-600">*</span></>}>
          <Select
            id="area-wards" aria-label="Phường/Xã"
            mode="multiple"
            showSearch={false}
            placeholder="Chọn"
            value={form.WardIds}
            options={wards.map((ward) => {
              const label = wardLabel(merges, ward.Id, ward.Name, form.IsNewAddress);
              return { value: ward.Id, label, className: label.toLowerCase().includes(wardSearch.trim().toLowerCase()) ? "" : "!hidden" };
            })}
            onDropdownVisibleChange={() => setWardSearch("")}
            dropdownRender={(menu) => (
              <>
                <Input className="mb-1" aria-label="Tìm theo tên phường" placeholder="Tìm theo tên Phường" value={wardSearch} onChange={(event) => setWardSearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
                {menu}
              </>
            )}
            onChange={(value) => setField("WardIds", value)}
            disabled={!form.ProvinceId}
          />
          </FilterField>

          <div className="area-manager-form-status">
            <span>Trạng thái</span>
            <Switch checked={form.IsActive} onChange={(value) => setField("IsActive", value)} />
          </div>
          <div className="area-manager-form-actions">
            <Button onClick={() => setModalOpen(false)}>Đóng</Button>
            <Button type="primary" loading={saving} onClick={save}>Lưu thông tin</Button>
          </div>
          </div>
        </Modal>
        <Modal
          open={!!viewing}
          title="THÔNG TIN KHU VỰC"
          onCancel={() => setViewing(undefined)}
          footer={<Button onClick={() => setViewing(undefined)}>Đóng</Button>}
          centered
          width={640}
          className="area-manager-view-modal"
        >
          {viewing && (
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Tên khu vực">{viewing.Name}</Descriptions.Item>
              <Descriptions.Item label="Tỉnh/Thành phố">{viewing.ProvinceName}</Descriptions.Item>
              <Descriptions.Item label="Phường/Xã">{viewing.WardNames.map((name, index) => <div key={viewing.WardIds[index]}>{wardLabel(merges, viewing.WardIds[index], name, viewing.IsNewAddress)}</div>)}</Descriptions.Item>
              <Descriptions.Item label="Loại địa chỉ">{viewing.IsNewAddress ? "Địa chỉ mới sau sáp nhập" : "Địa chỉ cũ"}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">{viewing.IsActive ? "Đang hoạt động" : "Ngừng hoạt động"}</Descriptions.Item>
            </Descriptions>
          )}
        </Modal>
      </main>
    </ConfigProvider>
  );
};

export default AreaManagerPage;
