import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import { Select as LucideSelect } from "@/lib/components/antd-lucide";
import {Plus } from "lucide-react";

import {
  Avatar, Checkbox, Col, ColProps, Form, FormInstance, Input, message, Row, Space, Tooltip, Typography} from "antd";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import { MultiplePhoneNumber } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { CustomerTypeSelect } from "@/lib/components/shared/MySelect/Customer/CustomerTypeSelect";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { PaymentMethodSelect } from "@/lib/components/shared/MySelect/PaymentMethodSelect";
import { StatusUsageSelect } from "@/lib/components/shared/MySelect/Property/StatusUsageSelect";
import { ETransType } from "@/lib/core/enum";
import { IPropRequest, IPropResponse } from "@/lib/interfaces/Property/IProp";
import customerApi from "@/services/api/customer/customerApi";
import { fileServices } from "@/services/api/services/fileServices";
import { PROPERTY_EDITOR_SELECT_PROPS } from "../select-props";
import LogoModal from "./logo-modal";

const colSizes: ColProps = {
  xs: 12,
  lg: 8,
};

type Props = {
  form: FormInstance<IPropRequest>;
  isFull: boolean;
  model?: IPropResponse;
  isCreatePage?: boolean;
};

const ContactZone = ({ model, form, isFull, isCreatePage }: Props) => {
  const isNewProperty = !model?.Id;
  const transType = form.getFieldValue("TransType");
  const priceLabel = Number(transType) === ETransType.sell ? "Giá bán" : "Giá thuê";
  const customerTypeWatch = Form.useWatch("CustomerType", form);
  const customerLogoWatch = Form.useWatch("CustomerLogo", form);
  const statusUsage = Number(
    Form.useWatch(["PropAddress", "StatusUsage"], form) ??
      model?.PropAddress?.StatusUsage
  );
  const showRentPrice = [3, 4, 6].includes(statusUsage);
  const showRentTerm = [3, 6].includes(statusUsage);
  const [phoneSearch, setPhoneSearch] = useState("");
  const [phoneOptions, setPhoneOptions] = useState<Array<{ value: string; label: string }>>([]);
  const customerNamesByPhone = useRef<Record<string, string>>({});
  const debouncedPhoneSearch = useDebounce(phoneSearch, 250);
  const { data: session } = useSession();
  const [noOwner, setNoOwner] = useState(model?.CustomerType === 7);
  const [openLogo, setOpenLogo] = useState(false);
  const [logo, setLogo] = useState<string>();

  useEffect(() => {
    const digits = debouncedPhoneSearch.replace(/\D/g, "");
    if (!isNewProperty || digits.length < 3) {
      setPhoneOptions([]);
      customerNamesByPhone.current = {};
      return;
    }

    let active = true;
    customerApi
      .get({ search: digits, pageSize: 10, pageIndex: 1 })
      .then(({ data }) => {
        if (!active) return;
        const names: Record<string, string> = {};
        const options = (data ?? []).flatMap((customer) =>
          (customer.Phone ?? [])
            .filter((phone) => phone.replace(/\D/g, "").includes(digits))
            .map((phone) => {
              names[phone] = customer.Name;
              return { value: phone, label: `${customer.Name} · ${phone}` };
            }),
        );
        customerNamesByPhone.current = names;
        setPhoneOptions(options);
      })
      .catch(() => {
        if (!active) return;
        setPhoneOptions([]);
        customerNamesByPhone.current = {};
        message.error("Không thể tải gợi ý khách hàng.");
      });

    return () => {
      active = false;
    };
  }, [debouncedPhoneSearch, isNewProperty]);

  useEffect(() => {
    const fetch = async () => {
      if (!customerLogoWatch || customerLogoWatch.length === 0) {
        setLogo(undefined);
        return;
      }

      if (Array.isArray(customerLogoWatch)) {
        const firstItem = customerLogoWatch[0];
        if (firstItem?.url) {
          // Direct URL available.
          setLogo(firstItem.url);
        } else if (firstItem?.originFileObj) {
          // URL needs to be generated from a file object.
          const logoUrl = await fileServices.getBase64(firstItem.originFileObj);
          setLogo(logoUrl);
        }
      }
    };
    fetch();
  }, [customerLogoWatch]);

  return (
    <Row gutter={12}>
      <Col {...colSizes} className="property-contact-type">
        <Form.Item name={"CustomerLogo"} hidden>
          <Input />
        </Form.Item>
        <Form.Item
          label={isCreatePage ? "Nhận diện khách hàng" : "Nhận diện KH"}
          name="CustomerType"
          rules={[{ required: true }]}
        >
          <CustomerTypeSelect
            {...PROPERTY_EDITOR_SELECT_PROPS}
            onChange={(val) => {
              setNoOwner(val?.toString() === "7");
              if (val?.toString() !== "9") {
                form.setFieldValue("CustomerLogo", undefined);
              }
              if (val?.toString() === "8" && !isCreatePage) {
                const { CompanyPhone, Phone, Name } = session?.user || {};
                const userPhones = [CompanyPhone, Phone].filter(
                  (phone): phone is string => Boolean(phone)
                );
                form.setFieldValue("CustomerName", Name);
                form.setFieldValue("CustomerPhone", userPhones);
              }
            }}
          />
        </Form.Item>
      </Col>
      {!noOwner && (
        <Col {...colSizes} className="property-contact-name">
          <Form.Item
            label={isCreatePage ? "Người liên hệ" : "Tên liên hệ"}
            name="CustomerName"
            dependencies={["CustomerType", "CustomerLogo"]}
            rules={[
              { required: true, message: "Tên liên hệ không để trống!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (
                    !getFieldValue("CustomerLogo") &&
                    Number(getFieldValue("CustomerType")) === 9
                  ) {
                    return Promise.reject(
                      new Error("Logo công ty không để trống!")
                    );
                  }

                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input
              placeholder="Nhập tên người liên hệ"
              suffix={
                customerTypeWatch === 9 && (
                  <Tooltip title="Logo">
                    <Plus size={10}
                      style={{ fontSize: 10 }}
                      onClick={() => setOpenLogo(true)}
                    />
                  </Tooltip>
                )
              }
              prefix={logo && <Avatar src={logo} size={"small"} />}
            />
          </Form.Item>
          <LogoModal form={form} open={openLogo} onOpenChange={setOpenLogo} />
        </Col>
      )}
      {(!noOwner || isCreatePage) &&
        (!isCreatePage || customerTypeWatch != null) &&
        ([1, 2].includes(session?.user.RoleId ?? 0) ||
        session?.user.Id === model?.UserAdminId ||
        !model?.IsHidePhone ? (
          <Col lg={8} xl={8} xs={24} className="property-contact-phone">
            <MultiplePhoneNumber
              required={isNewProperty}
              validatePhoneNumbers={isNewProperty}
              name="CustomerPhone"
              options={phoneOptions}
              placeholder="Nhập số điện thoại"
              onSearch={setPhoneSearch}
              onSelect={(phone) => {
                const customerName = customerNamesByPhone.current[phone];
                if (customerName) form.setFieldValue("CustomerName", customerName);
              }}
              label={
                <div className="form-item-checkbox">
                  <Typography.Text>Điện thoại</Typography.Text>
                  {([1, 2].includes(session?.user.RoleId ?? 0) ||
                    session?.user.Id === model?.UserAdminId ||
                    !model?.Id) && (
                    <Form.Item
                      noStyle
                      name="IsHidePhone"
                      valuePropName="checked"
                    >
                      <Checkbox>Ẩn</Checkbox>
                    </Form.Item>
                  )}
                </div>
              }
            />
          </Col>
        ) : (
          <Col lg={8} xl={8} xs={24}>
            <Form.Item name={"CustomerPhone"} hidden>
              <Input />
            </Form.Item>
            SĐT đang bị ẩn, vui lòng liên hệ quản lý
          </Col>
        ))}
      <Col {...colSizes} className="property-contact-price">
        <Form.Item label={priceLabel} required>
          <Space.Compact style={{ width: "100%" }}>
            <Form.Item name="Price" noStyle rules={[{ required: true, message: `${priceLabel} không để trống!` }]}>
              <LucideInputNumber
                placeholder={`Nhập ${priceLabel.toLowerCase()}`}
                style={{ width: "100%" }}
                precision={2}
              />
            </Form.Item>
            <Form.Item name="PaymentMethod" noStyle rules={[{ required: true }]}>
              <PaymentMethodSelect
                {...PROPERTY_EDITOR_SELECT_PROPS}
                allowClear={false}
                style={{ minWidth: 80 }}
              />
            </Form.Item>
          </Space.Compact>
        </Form.Item>
      </Col>
      <Col {...colSizes} className="property-contact-law">
        <Form.Item
          label="Pháp lý Nhà, Đất"
          name={["PropAddress", "Laws"]}
          rules={[{ required: true, message: "Pháp lý không để trống!" }]}
        >
          <LawSelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
        </Form.Item>
      </Col>
      <Col {...colSizes} className="property-contact-usage">
        <Form.Item
          label="Tình trạng nhà"
          name={["PropAddress", "StatusUsage"]}
          rules={[{ required: true, message: "Tình trạng nhà không để trống!" }]}
        >
          <StatusUsageSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
        </Form.Item>
      </Col>
      {showRentPrice && (
        <Col {...colSizes} className="property-contact-rent-price">
          <Form.Item label="Giá thuê">
            <Space.Compact style={{ width: "100%" }}>
              <Form.Item name={["PropAddress", "PriceForRent"]} noStyle>
                <LucideInputNumber placeholder="Giá thuê" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name={["PropAddress", "PriceForRentMethod"]} noStyle initialValue={2}>
                <PaymentMethodSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
        </Col>
      )}
      {showRentTerm && (
        <Col {...colSizes} className="property-contact-rent-term">
          <Form.Item label="Thời hạn">
            <Space.Compact style={{ width: "100%" }}>
              <Form.Item name={["PropAddress", "EndTimeRent"]} noStyle>
                <LucideInputNumber placeholder="Thời hạn" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name={["PropAddress", "EndTimeRentUnit"]} noStyle>
                <LucideSelect
                  classNames={PROPERTY_EDITOR_SELECT_PROPS.classNames}
                  listHeight={PROPERTY_EDITOR_SELECT_PROPS.listHeight}
                  placeholder="Đơn vị"
                  style={{ minWidth: 80 }}
                >
                  <LucideSelect.Option value="Tháng">Tháng</LucideSelect.Option>
                  <LucideSelect.Option value="Năm">Năm</LucideSelect.Option>
                </LucideSelect>
              </Form.Item>
            </Space.Compact>
          </Form.Item>
        </Col>
      )}
      <Col {...colSizes} className="property-contact-commission">
        <Form.Item label={isCreatePage ? "Hoa hồng (%)" : "Hoa hồng"} name="Commission">
          <Input placeholder="VD: 1 hoặc 2%" />
        </Form.Item>
      </Col>
    </Row>
  );
};

export default ContactZone;
