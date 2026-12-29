import { Button, Checkbox, Col, Form, message, type FormInstance, Input, Row, Space, Switch, Typography } from "antd";
import { MapPinnedIcon, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { StreetSelect } from "@/lib/components/shared/MySelect/Address/StreetSelect";
import { WardSelect } from "@/lib/components/shared/MySelect/Address/WardSelect";
import { SubAddressSelect } from "@/lib/components/shared/MySelect/Property/SubAddressSelect";
import type { IPropCheckAddress, IPropRequest, IPropResponse } from "@/lib/interfaces/Property/IProp";
import { useAdminContext } from "@/lib/stored";
import streetApi from "@/services/api/streetApi";
import PropertyCheckAddress from "../../../modal/checkAddress";
import { PROPERTY_EDITOR_SELECT_PROPS } from "../select-props";
import "./address-info.css";

type Props = {
  form: FormInstance<IPropRequest>;
  model?: IPropResponse;
  isFull: boolean;
  showInlineMap?: boolean;
  onOpenMap?: () => void;
  onDuplicatesChange?: (duplicates: IPropCheckAddress[]) => void;
};
const addressField = <K extends keyof IPropRequest["PropAddress"]>(name: K): ["PropAddress", K] => ["PropAddress", name];
const addressNumberPattern = /^[A-Z]?\d+[A-Z]?(?:\/[A-Z]?\d+[A-Z]?)*(?:-[A-Z]?\d+[A-Z]?(?:\/[A-Z]?\d+[A-Z]?)*)?$/;
const addressNumberRules = (required: boolean) => [
  ...(required ? [{ required: true, message: "Vui lòng nhập số nhà." }] : []),
  {
    validator: (_: unknown, value?: string) => {
      if (!value?.trim()) return Promise.resolve();
      const normalized = value.trim().replace(/\s*([/-])\s*/g, "$1").toUpperCase();
      return addressNumberPattern.test(normalized)
        ? Promise.resolve()
        : Promise.reject(new Error("Số nhà không đúng định dạng."));
    },
  },
];

const PropAddressInfo = ({ form, model, showInlineMap, onOpenMap, onDuplicatesChange }: Props) => {
  const { propType } = useAdminContext();
  const propTypeId = Form.useWatch(addressField("PropTypeId"), form);
  const isLand = propType.find((item) => item.Id === Number(propTypeId))?.Name?.toLowerCase().includes("đất");
  const [after, setAfter] = useState(Boolean(model?.PropAddress?.IsNewAddress));
  const [showSecondStreet, setShowSecondStreet] = useState(false);
  const province = Form.useWatch(addressField("ProvinceId"), form);
  const oldDistrict = Form.useWatch(addressField("OldDistrictId"), form);
  const oldWard = Form.useWatch(addressField("OldWardId"), form);
  const currentWard = Form.useWatch(addressField("WardId"), form);
  const secondStreetId = Form.useWatch(addressField("SecondStreetId"), form);
  const secondStreetName = Form.useWatch(addressField("SecondStreetName"), form) ?? "";
  const secondNumber = Form.useWatch(addressField("SecondAddressNumber"), form) ?? "";
  const hasOfficialAddress = Form.useWatch(addressField("HasOfficialAddress"), form) ?? true;
  const transType = Form.useWatch("TransType", form);

  useEffect(() => {
    if (model?.Id) {
      const isNewAddress = Boolean(model.PropAddress?.IsNewAddress);
      setAfter(isNewAddress);
      setShowSecondStreet(Boolean(model.PropAddress?.SecondStreetId || model.PropAddress?.SecondStreetName));
    }
  }, [model?.Id, model?.PropAddress?.IsNewAddress, model?.PropAddress?.SecondStreetId, model?.PropAddress?.SecondStreetName]);

  useEffect(() => {
    form.setFieldValue(addressField("IsNewAddress"), after);
    if (form.getFieldValue(addressField("HasOfficialAddress")) === undefined)
      form.setFieldValue(addressField("HasOfficialAddress"), true);
  }, [after, form]);

  // Ô quận ẩn còn giữ quận sau sáp nhập; quay về địa chỉ cũ phải trả lại để tra trùng và lưu đúng.
  const restoreOldDistrict = () => form.setFieldValue(addressField("DistrictId"), form.getFieldValue(addressField("OldDistrictId")));

  const updateSecondStreet = async (value?: string | number) => {
    form.setFieldsValue({
      PropAddress: {
        ...form.getFieldValue("PropAddress"),
        SecondStreetId: value ? Number(value) : undefined,
        SecondStreetName: "",
      },
    });
    if (!value) return;
    try {
      const result = await streetApi.getById(Number(value));
      form.setFieldValue(addressField("SecondStreetName"), result.data.Name);
    } catch (error) {
      console.error("Failed to load selected street.", error);
      message.error("Không thể tải tên đường đã chọn.");
    }
  };

  // Chỉ hiện một kiểu địa chỉ; các ô "cũ" vẫn gắn vào form để giữ giá trị khi lưu.
  const oldStyle = after ? { display: "none" } : undefined;
  const oldFields = <>
    <Col style={oldStyle} xs={24} lg={6}><Form.Item label={model?.Id ? "Quận / huyện (cũ)" : "Quận / huyện"} name={addressField("OldDistrictId")} rules={!after ? [{ required: true, message: "Vui lòng chọn quận / huyện." }] : undefined}><DistrictSelect {...PROPERTY_EDITOR_SELECT_PROPS} parentVal={province?.toString()} onChange={(value) => form.setFieldsValue({ PropAddress: { ...form.getFieldValue("PropAddress"), DistrictId: value ? Number(value) : undefined, OldWardId: undefined, OldStreetId: undefined, WardId: undefined, StreetId: undefined } })} /></Form.Item></Col>
    <Col style={oldStyle} xs={24} lg={6}><Form.Item label={model?.Id ? "Phường / xã (cũ)" : "Phường / xã"} name={addressField("OldWardId")} rules={!after ? [{ required: true, message: "Vui lòng chọn phường / xã." }] : undefined}><WardSelect {...PROPERTY_EDITOR_SELECT_PROPS} parentVal={oldDistrict?.toString()} onChange={(value) => form.setFieldValue(addressField("WardId"), value ? Number(value) : undefined)} /></Form.Item></Col>
    <Col style={oldStyle} xs={24} lg={6}>
      <Space.Compact block className="property-address-street">
        <Form.Item label={model?.Id ? "Tên đường (cũ)" : "Tên đường"} name={addressField("OldStreetId")} rules={!after && hasOfficialAddress ? [{ required: true, message: "Vui lòng chọn tên đường trong danh mục cũ. Nếu chưa có, hãy dùng Đề xuất bổ sung tên đường và yêu cầu bổ sung danh mục trước khi tạo bất động sản." }] : undefined}>
          <StreetSelect {...PROPERTY_EDITOR_SELECT_PROPS} scopeByWard allowProposal districtId={oldDistrict} parentVal={oldWard?.toString()} onChange={(value) => form.setFieldValue(addressField("StreetId"), value ? Number(value) : undefined)} />
        </Form.Item>
        {!showSecondStreet && <Button aria-label="Thêm tên đường" icon={<Plus size={16} />} onClick={() => setShowSecondStreet(true)} />}
      </Space.Compact>
    </Col>
    <Col style={oldStyle} xs={24} lg={6} className="property-address-number">
      <Space.Compact block>
        <Form.Item label={model?.Id ? "Số nhà (cũ)" : "Số nhà"} name={addressField("OldAddressNumber")} rules={after ? undefined : addressNumberRules(hasOfficialAddress && !isLand)} style={{ width: after ? "100%" : "56%" }}>
          <Input placeholder="VD: 235A" />
        </Form.Item>
        {!after && <Form.Item label="Chi tiết" name={addressField("SubAddress")} style={{ width: "44%" }}><SubAddressSelect {...PROPERTY_EDITOR_SELECT_PROPS} /></Form.Item>}
      </Space.Compact>
    </Col>
  </>;

  const currentFields = <>
      <Col xs={24} lg={6}><Form.Item label="Phường / xã sau sáp nhập" name={addressField("WardId")} rules={[{ required: true, message: "Vui lòng chọn phường / xã sau sáp nhập." }]}><WardSelect {...PROPERTY_EDITOR_SELECT_PROPS} isNew parentVal={province?.toString()} onDistrictChange={(districtId) => {
        if (districtId && districtId > 0) {
          form.setFieldValue(addressField("DistrictId"), districtId);
        }
      }} /></Form.Item></Col>
      <Col xs={24} lg={6}><Form.Item label="Tên đường sau sáp nhập" name={addressField("StreetId")} rules={hasOfficialAddress ? [{ required: true, message: "Vui lòng chọn tên đường sau sáp nhập." }] : undefined}><StreetSelect {...PROPERTY_EDITOR_SELECT_PROPS} scopeByWard allowProposal isNew parentVal={currentWard?.toString()} /></Form.Item></Col>
      {isLand ? <><Col xs={24} lg={6}><Form.Item label="Thửa đất" name={addressField("LandNumber")}><Input placeholder="Nhập số thửa" /></Form.Item></Col><Col xs={24} lg={6}><Form.Item label="Tờ bản đồ" name={addressField("MapNumber")}><Input placeholder="Nhập số tờ" /></Form.Item></Col></> : <Col xs={24} lg={6}><Space.Compact block><Form.Item label="Số nhà sau sáp nhập" name={addressField("AddressNumber")} rules={addressNumberRules(hasOfficialAddress)} style={{ width: "56%" }}><Input placeholder="VD: 235A" /></Form.Item><Form.Item label="Chi tiết" name={addressField("SubAddress")} style={{ width: "44%" }}><SubAddressSelect {...PROPERTY_EDITOR_SELECT_PROPS} /></Form.Item></Space.Compact></Col>}
  </>;

  return <div data-testid="property-address-entry" className="property-address-entry">
    <Form.Item hidden name={addressField("SecondStreetName")}><Input /></Form.Item>
    <Form.Item hidden name={addressField("SecondStreetId")}><Input /></Form.Item>
    <Form.Item hidden name={addressField("SecondAddressNumber")}><Input /></Form.Item>
    <Form.Item hidden name={addressField("IsNewAddress")}><Input /></Form.Item>
    <Form.Item hidden name={addressField("HasOfficialAddress")}><Input /></Form.Item>
    <Form.Item hidden name={addressField("DistrictId")} rules={[{
      validator: (_, value) => Number(value) > 0
        ? Promise.resolve()
        : Promise.reject(new Error("Vui lòng chọn quận / huyện hợp lệ.")),
    }]}><Input /></Form.Item>
    <Space className="property-address-conversion">
      <Checkbox checked={hasOfficialAddress} onChange={(event) => form.setFieldValue(addressField("HasOfficialAddress"), event.target.checked)}>Địa chỉ chính thức</Checkbox>
      {!model?.Id && <><Switch checked={after} onChange={(checked) => {
        // Bỏ mã phường / đường cũ để ô "sau sáp nhập" không hiện nhầm.
        if (checked) form.setFieldsValue({ PropAddress: { ...form.getFieldValue("PropAddress"), WardId: undefined, StreetId: undefined } });
        if (!checked) restoreOldDistrict();
        setAfter(checked);
      }} aria-label="Nhập từ địa chỉ sau sáp nhập" /><Typography.Text>Nhập từ địa chỉ sau sáp nhập</Typography.Text></>}
    </Space>
    {model?.Id && <Space className="mb-4"><Switch checked={after} onChange={(checked) => {
      // Bản ghi cũ: WardId/StreetId đang giữ mã phường/đường cũ, không được hiện ở ô "sau sáp nhập" (ô hiện số 63 thay vì tên).
      if (checked && !model.PropAddress?.IsNewAddress) {
        const current = form.getFieldValue("PropAddress") ?? {};
        form.setFieldsValue({
          PropAddress: {
            ...current,
            WardId: undefined,
            StreetId: undefined,
            AddressNumber: current.AddressNumber || current.OldAddressNumber,
          },
        });
      }
      if (!checked) restoreOldDistrict();
      setAfter(checked);
    }} aria-label="Nhập địa chỉ sau sáp nhập" /><Typography.Text>Nhập địa chỉ sau sáp nhập</Typography.Text></Space>}
    <Row gutter={12} className="address-primary">
      <Col xs={24} lg={6}><Form.Item label="Tỉnh / thành phố" name={addressField("ProvinceId")} rules={[{ required: true }]}><ProvinceSelect {...PROPERTY_EDITOR_SELECT_PROPS} allowClear={false} onChange={() => {
        form.setFieldsValue({
          PropAddress: {
            ...form.getFieldValue("PropAddress"),
            DistrictId: undefined,
            OldDistrictId: undefined,
            OldWardId: undefined,
            OldStreetId: undefined,
            WardId: undefined,
            StreetId: undefined,
          },
        });
      }} /></Form.Item></Col>
      {oldFields}
      {after && currentFields}
      {!model?.Id && showInlineMap && <Col xs={24} className="property-address-map-cell"><Button className="property-editor__map-button" icon={<MapPinnedIcon size={18} />} onClick={onOpenMap} aria-label="Xác nhận vị trí trên bản đồ" title="Vị trí" /></Col>}
    </Row>
    {!after && (showSecondStreet || secondStreetName) && <Row gutter={12} className="address-second">
      <Col xs={24} lg={6}><Form.Item label="Tỉnh / thành phố"><ProvinceSelect {...PROPERTY_EDITOR_SELECT_PROPS} value={province} disabled /></Form.Item></Col>
      <Col xs={24} lg={6}><Form.Item label="Quận / huyện"><DistrictSelect {...PROPERTY_EDITOR_SELECT_PROPS} parentVal={province?.toString()} value={oldDistrict} disabled /></Form.Item></Col>
      <Col xs={24} lg={6}><Form.Item label="Phường / xã"><WardSelect {...PROPERTY_EDITOR_SELECT_PROPS} parentVal={oldDistrict?.toString()} value={oldWard} disabled /></Form.Item></Col>
      <Col xs={24} lg={6}><Form.Item label="Tên đường thứ hai" name={addressField("SecondStreetId")} rules={secondNumber && !secondStreetName ? [{ required: true, message: "Vui lòng chọn tên đường thứ hai từ danh mục." }] : undefined}><StreetSelect {...PROPERTY_EDITOR_SELECT_PROPS} scopeByWard allowProposal districtId={oldDistrict} parentVal={oldWard?.toString()} onChange={(value) => { void updateSecondStreet(Array.isArray(value) ? undefined : value); }} /></Form.Item>{secondStreetName && !secondStreetId && <Typography.Text type="secondary">Tên đường cũ chưa được xác minh; hãy chọn lại từ danh mục nếu cần thay đổi.</Typography.Text>}</Col>
      <Col xs={24} lg={6}><Form.Item label="Số nhà thứ hai" name={addressField("SecondAddressNumber")} rules={addressNumberRules(false)}><Input /></Form.Item></Col>
      <Col xs={24}><Button icon={<X size={16} />} title="Bỏ địa chỉ thứ hai" aria-label="Bỏ địa chỉ thứ hai" onClick={() => { form.setFieldsValue({ PropAddress: { ...form.getFieldValue("PropAddress"), SecondStreetId: undefined, SecondStreetName: "", SecondAddressNumber: "" } }); setShowSecondStreet(false); }} /></Col>
    </Row>}
    {!after && !showSecondStreet && !secondStreetName && <Button className="property-address-add-old" icon={<Plus size={16} />} onClick={() => setShowSecondStreet(true)}>Thêm địa chỉ cũ</Button>}
    <PropertyCheckAddress
      form={form}
      model={model}
      transType={model?.TransType ?? transType}
      onDuplicatesChange={onDuplicatesChange}
    />
  </div>;
};

export default PropAddressInfo;
