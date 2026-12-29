import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { Button, Form, type FormInstance, Table, Tooltip } from "antd";
import { Copy, Eye, House } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ETransType } from "@/lib/core/enum";
import type { IPropCheckAddress, IPropResponse } from "@/lib/interfaces/Property/IProp";
import propertyApi from "@/services/api/property/propertyApi";
import "./check-address.css";

type Props = {
  form: FormInstance;
  model?: IPropResponse;
  transType: ETransType;
  onDuplicatesChange?: (duplicates: IPropCheckAddress[]) => void;
};

const PropertyCheckAddress = ({ form, model, transType, onDuplicatesChange }: Props) => {
  const [existData, setExistData] = useState<IPropCheckAddress[]>([]);
  const [oppositeData, setOppositeData] = useState<IPropCheckAddress[]>([]);
  const [openModalExist, setOpenModalExist] = useState(false);

  const currentDistrict = Form.useWatch(["PropAddress", "DistrictId"], form);
  const currentWard = Form.useWatch(["PropAddress", "WardId"], form);
  const currentStreet = Form.useWatch(["PropAddress", "StreetId"], form);
  const currentNumber = Form.useWatch(["PropAddress", "AddressNumber"], form);
  const oldDistrict = Form.useWatch(["PropAddress", "OldDistrictId"], form);
  const oldWard = Form.useWatch(["PropAddress", "OldWardId"], form);
  const oldStreet = Form.useWatch(["PropAddress", "OldStreetId"], form);
  const oldNumber = Form.useWatch(["PropAddress", "OldAddressNumber"], form);
  const districtValue = currentDistrict || oldDistrict;
  const wardValue = currentWard || oldWard;
  const streetValue = currentStreet || oldStreet;
  const addressNumberValue = currentNumber || oldNumber;
  const subAddressValue = Form.useWatch(["PropAddress", "SubAddress"], form);

  // Đang sửa mà địa chỉ chưa đổi thì không tra, để mở trang sửa không bật hộp thoại trùng.
  const saved = model?.PropAddress;
  const same = (value: unknown, ...options: unknown[]) => options.some((x) => String(x ?? "") === String(value ?? ""));
  const unchanged = Boolean(model?.Id && saved
    && same(districtValue, saved.DistrictId, saved.OldDistrictId)
    && same(wardValue, saved.WardId, saved.OldWardId)
    && same(streetValue, saved.StreetId, saved.OldStreetId)
    && same(addressNumberValue, saved.AddressNumber, saved.OldAddressNumber)
    && same(subAddressValue, saved.SubAddress));

  useEffect(() => {
    let active = true;
    if (!unchanged && districtValue && wardValue && streetValue && addressNumberValue) {
      onDuplicatesChange?.([]);
      propertyApi.checkAddress({
        pageIndex: 1, pageSize: 100, TransType: transType, PropertyId: model?.Id,
        DistrictId: districtValue, WardId: wardValue, StreetId: streetValue,
        AddressNumber: addressNumberValue, SubAddress: subAddressValue,
      }).then((result) => {
        if (!active) return;
        const duplicates = result.data.Duplicate ?? [];
        setExistData(duplicates);
        setOppositeData(result.data.OppositeTransType ?? []);
        onDuplicatesChange?.(duplicates);
        setOpenModalExist(Boolean(duplicates.length || result.data.OppositeTransType?.length));
      }).catch(() => {
        if (active) {
          onDuplicatesChange?.([]);
          setOpenModalExist(false);
        }
      });
    } else {
      onDuplicatesChange?.([]);
      setOpenModalExist(false);
    }
    return () => { active = false; };
  }, [wardValue, streetValue, addressNumberValue, districtValue, unchanged, model?.Id, transType, subAddressValue, onDuplicatesChange]);

  const onCopy = async (id: number) => {
    const res = await propertyApi.getById(id);
    if (res.data) {
      form.setFieldsValue({
        ...res.data,
        Id: model?.Id,
        TransType: transType,
        Images: [],
        Video: [],
        CustomerLogo: undefined,
        CustomerPhone: [],
        Price: model?.Price,
        PaymentMethod: model?.PaymentMethod,
        CustomerName: model?.CustomerName,
        PropAddress: {
          ...res.data.PropAddress,
          EndTimeRent: res.data.PropAddress?.EndTimeRent?.replace("Năm", "").replace("Tháng", ""),
          EndTimeRentUnit: res.data.PropAddress?.EndTimeRent?.includes("Năm") ? "Năm" : "Tháng",
        },
      });
      setOpenModalExist(false);
    }
  };

  const columns = [
    { title: "Mã", dataIndex: "Id", width: 100 },
    { title: "Số nhà, tên đường", key: "address", render: (_: unknown, row: IPropCheckAddress) => `${row.AddressNumber ?? ""} ${row.StreetName ?? ""}`.trim() },
    { title: "Phường", dataIndex: "WardName", width: 176 },
    { title: "Quận", dataIndex: "DistrictName", width: 176 },
    { title: "Người nhập", dataIndex: "UserAdminName", width: 176 },
    { title: "Chức năng", key: "actions", width: 140, align: "center" as const,
      render: (_: unknown, row: IPropCheckAddress) => <div className="property-check-address__actions">
        <Tooltip title="Xem bất động sản"><Link href={`/admin/property/${row.Id}`} target="_blank" aria-label={`Xem bất động sản ${row.Id}`}><Eye size={16} /></Link></Tooltip>
        <Tooltip title="Sao chép thông tin"><button type="button" onClick={() => void onCopy(row.Id)} aria-label={`Sao chép bất động sản ${row.Id}`}><Copy size={16} /></button></Tooltip>
      </div> },
  ];

  const empty = <div className="property-check-address__empty"><House size={24} /><span>Không tìm thấy dữ liệu phù hợp</span></div>;

  return <LucideModal
    title={<div className="property-check-address__heading"><strong>KIỂM TRA ĐỊA CHỈ NHÀ {transType === ETransType.sell ? "BÁN" : "THUÊ"}</strong><em>* Địa chỉ bạn nhập có thể đã tồn tại, vui lòng kiểm tra trước khi tiếp tục</em></div>}
    centered open={openModalExist} width={1152} className="property-check-address"
    onCancel={() => setOpenModalExist(false)}
    footer={<Button onClick={() => setOpenModalExist(false)}>Đóng</Button>}
  >
    <div className="property-check-address__card">{oppositeData.length ? <Table<IPropCheckAddress> rowKey="Id" columns={columns} dataSource={oppositeData} pagination={false} size="small" scroll={{ x: 900 }} /> : empty}</div>
    <div className="property-check-address__card"><h3>Bất động sản tương tự</h3><Table<IPropCheckAddress> rowKey="Id" columns={columns} dataSource={existData} pagination={false} size="small" scroll={{ x: 900 }} locale={{ emptyText: empty }} /></div>
  </LucideModal>;
};

export default PropertyCheckAddress;
