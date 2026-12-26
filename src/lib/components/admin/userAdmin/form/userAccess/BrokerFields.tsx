import { Button, Col, Form, FormInstance, message, Row, Select } from "antd";
import { useEffect, useState } from "react";

import type { IDistrictResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import districtApi from "@/services/api/districtApi";
import { type PriceTier, RENT_TIERS, SALE_TIERS, ZONES, zoneDistrictIds, zonesFromDistrictIds } from "./broker";
import "./broker-fields.css";

// Cùng mặc định với các form khác: 1 = Thành phố Hồ Chí Minh.
const HCM_PROVINCE_ID = 1;

const groups = {
  sale: { title: "Môi giới bán", zones: "SaleZones", district: "DistrictIds", districtLabel: "Quận Mua bán", from: "PriceFrm", to: "PriceTo", priceLabel: "Khung giá bán (tỷ)", tiers: SALE_TIERS },
  rent: { title: "Môi giới thuê", zones: "RentZones", district: "DistrictRentIds", districtLabel: "Quận Cho thuê", from: "PriceRentFrm", to: "PriceRentTo", priceLabel: "Khung giá thuê (triệu)", tiers: RENT_TIERS },
} as const;

const zoneOptions = ZONES.map((zone) => ({ value: zone.key, label: `Khu ${zone.key}` }));

const tierOptions = (tiers: PriceTier[]) => tiers.map((tier) => ({ value: tier.from, label: tier.label }));

const renderZone = (key: unknown) => (
  <div className="employee-create-zone">
    <b>Khu {String(key)}:</b>
    <ul>{ZONES.find((zone) => zone.key === key)?.lines.map((line) => <li key={line.text}>{line.text}</li>)}</ul>
  </div>
);

type Props = { form: FormInstance; sale: boolean; rent: boolean; stacked?: boolean };

export const BrokerFields = ({ form, sale, rent, stacked }: Props) => {
  const [districts, setDistricts] = useState<IDistrictResponse[]>([]);
  useEffect(() => {
    districtApi
      .get({ ProvinceId: HCM_PROVINCE_ID, pageIndex: 1, pageSize: 1000 })
      .then((result) => setDistricts(result.data ?? []))
      .catch(() => message.error("Không thể tải dữ liệu quận / huyện."));
  }, []);

  // Hồ sơ đã lưu chỉ có quận: suy ngược ra khu để hiện trên ô chọn.
  const saved = {
    DistrictIds: Form.useWatch(["UserAccess", "DistrictIds"], { form, preserve: true }) as number[] | undefined,
    DistrictRentIds: Form.useWatch(["UserAccess", "DistrictRentIds"], { form, preserve: true }) as number[] | undefined,
  };
  const zones = {
    SaleZones: Form.useWatch(["UserAccess", "SaleZones"], { form, preserve: true }) as string[] | undefined,
    RentZones: Form.useWatch(["UserAccess", "RentZones"], { form, preserve: true }) as string[] | undefined,
  };
  useEffect(() => {
    if (!districts.length) return;
    for (const group of [groups.sale, groups.rent]) {
      const ids = saved[group.district];
      if (ids?.length && zones[group.zones] === undefined) {
        form.setFieldValue(["UserAccess", group.zones], zonesFromDistrictIds(ids, districts));
      }
    }
  });

  const outsideZones = (ids: number[] = [], keys: string[] = []) => {
    const covered = new Set(zoneDistrictIds(keys, districts));
    const names = districts.filter((item) => ids.includes(item.Id) && !covered.has(item.Id)).map((item) => item.Name);
    return names.length ? `Đang lưu ngoài khu: ${names.join(", ")}` : undefined;
  };

  const pickZones = (group: (typeof groups)[keyof typeof groups], keys: string[]) => {
    form.setFieldValue(["UserAccess", group.zones], keys);
    form.setFieldValue(["UserAccess", group.district], zoneDistrictIds(keys, districts));
  };

  return (
    <div className="employee-create-broker">
      <Row gutter={[24, 0]}>
        {[sale && groups.sale, rent && groups.rent].map((group) => group && (
          <Col key={group.title} lg={stacked ? 24 : 12} xs={24}>
            <strong>{group.title}</strong>
            <Row gutter={12}>
              <Col sm={12} xs={24}>
                <Form.Item
                  label={group.districtLabel}
                  name={["UserAccess", group.zones]}
                  required
                  extra={outsideZones(saved[group.district], zones[group.zones])}
                  rules={[{ validator: () => form.getFieldValue(["UserAccess", group.district])?.length ? Promise.resolve() : Promise.reject(new Error("Vui lòng chọn khu")) }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="Chọn"
                    disabled={!districts.length}
                    options={zoneOptions}
                    optionRender={(option) => renderZone(option.value)}
                    popupMatchSelectWidth={540}
                    listHeight={420}
                    allowClear
                    popupRender={(menu) => (
                      <>
                        <Button type="link" onMouseDown={(event) => event.preventDefault()} onClick={() => pickZones(group, ZONES.map((zone) => zone.key))}>
                          Chọn tất cả
                        </Button>
                        {menu}
                      </>
                    )}
                    onChange={(keys: string[]) => pickZones(group, keys)}
                  />
                </Form.Item>
              </Col>
              <Col sm={12} xs={24}>
                <Form.Item label={group.priceLabel} name={["UserAccess", group.from]} rules={[{ required: true, message: "Vui lòng chọn khung giá" }]}>
                  <Select
                    placeholder="Chọn"
                    options={tierOptions(group.tiers)}
                    onChange={(from: number) => form.setFieldValue(["UserAccess", group.to], group.tiers.find((tier) => tier.from === from)?.to)}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        ))}
      </Row>
    </div>
  );
};
