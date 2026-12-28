import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import { Select as LucideSelect } from "@/lib/components/antd-lucide";
import {Checkbox, Col, Form, FormInstance, Row, Typography} from "antd";
import { useEffect, useState } from "react";

import MyCard from "@/lib/components/shared/MyCard";
import { AdvStructures } from "@/lib/components/shared/MyFormItem/AdvStructures";
import { DirectionSelect } from "@/lib/components/shared/MySelect/DirectionSelect";
import { EquipmentSelect } from "@/lib/components/shared/MySelect/EquipmentSelect";
import { FurnitureSelect } from "@/lib/components/shared/MySelect/FurnitureSelect";
import { UtilitySelect } from "@/lib/components/shared/MySelect/UtilitySelect";
import { LocationFeatureGroupSelect } from "@/lib/components/shared/MySelect/Property/LocationFeatureSelect";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { StatusUsageSelect } from "@/lib/components/shared/MySelect/Property/StatusUsageSelect";
import PriceAutoComplete from "@/lib/components/shared/PriceAutoComplete";
import { ETransType } from "@/lib/core/enum";
import { FormatNumber } from "@/lib/core/utils/myFormat";
import readMoney from "@/lib/core/utils/readMoney";
import { IFeedResponse } from "@/services/api/feed/IFeed";

type Props = {
  form: FormInstance<IFeedResponse>;
};

const SecondCard = ({ form }: Props) => {
  const transTypeWatch = Form.useWatch(["Property", "TransType"], form);
  const propTypeWatch = Form.useWatch(["Property", "PropTypeId"], form);
  const isApartment = Number(propTypeWatch) === 3;
  const fullPriceWatch = Form.useWatch(["Property", "FullPrice"], form);
  const depositPriceWatch = Form.useWatch(["Property", "DepositPrice"], form);

  const [paymentMethod, setPaymentMethod] = useState<string>("VNĐ");
  const width = Form.useWatch(["Property", "Width"], form);
  const length = Form.useWatch(["Property", "Length"], form);

  useEffect(() => {
    if (width && length) {
      form.setFieldValue(
        ["Property", "Area"],
        Math.round(width * length * 100) / 100
      );
    }
  }, [width, length, form]);

  useEffect(() => {
    const val = form.getFieldValue(["Property", "PaymentMethod"]);
    if (Number(val) === 4) setPaymentMethod("USD");
  }, []);

  return (
    <MyCard
      title={
        isApartment
          ? "2. Đặc điểm BĐS / Giá bán"
          : "3. Diện tích / Giá"
      }
    >
      <Row gutter={12}>
        {isApartment && (
          <>
            <Col xs={12} lg={6} xl={3}>
              <Form.Item label="Số phòng" name={["Property", "Bedroom"]}>
                <LucideInputNumber />
              </Form.Item>
            </Col>
            <Col xs={12} lg={6} xl={3}>
              <Form.Item label="Số toilet" name={["Property", "Bathroom"]}>
                <LucideInputNumber />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12} xl={6}>
              <Form.Item label="Hướng cửa" name={["Property", "Direction"]}>
                <DirectionSelect />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12} xl={6}>
              <Form.Item label="Hướng ban công" name={["Property", "BalconyDirection"]}>
                <DirectionSelect />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12} xl={6}>
              <Form.Item
                label="Pháp lý Nhà, Đất"
                name={["Property", "Laws"]}
                rules={[{ required: true }]}
              >
                <LawSelect onlyMain />
              </Form.Item>
            </Col>
            <Col xs={24} xl={12}>
              <Form.Item label="Đặc điểm nổi bật" name={["Property", "LocationFeatures"]}>
                <LocationFeatureGroupSelect group="highlight" />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12} xl={6}>
              <Form.Item label="Nội thất" name={["Property", "Furniture"]}>
                <FurnitureSelect />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12} xl={6}>
              <Form.Item label="Tình trạng BĐS" name={["Property", "StatusUsage"]}>
                <StatusUsageSelect />
              </Form.Item>
            </Col>
          </>
        )}
        {!isApartment && (
          <>
            <Col xs={12} lg={8} xl={6}>
              <Form.Item label="Chiều rộng (m)" name={["Property", "Width"]}>
                <LucideInputNumber />
              </Form.Item>
            </Col>
            <Col xs={12} lg={8} xl={6}>
              <Form.Item label="Chiều dài (m)" name={["Property", "Length"]}>
                <LucideInputNumber />
              </Form.Item>
            </Col>
          </>
        )}
        <Col xs={isApartment ? 24 : 12} lg={isApartment ? 12 : 8} xl={isApartment ? 12 : 6}>
          <Form.Item
            label={
              <Typography.Text>
                {isApartment ? "Diện tích sử dụng" : "Tổng diện tích"} (m<sup>2</sup>)
              </Typography.Text>
            }
            name={["Property", "Area"]}
            rules={[
              {
                required: true,
                message: "Diện tích không để trống!",
              },
            ]}
          >
            <LucideInputNumber
              formatter={FormatNumber}
              style={isApartment ? { width: "100%" } : undefined}
            />
          </Form.Item>
        </Col>
        {!isApartment && (
          <Col xs={12} lg={8} xl={6}>
            <Form.Item
              label={
                <Typography.Text>
                  Diện tích sàn (m<sup>2</sup>)
                </Typography.Text>
              }
              name={["Property", "FloorArea"]}
            >
              <LucideInputNumber formatter={FormatNumber} />
            </Form.Item>
          </Col>
        )}

        {!isApartment && (
          <>
            <Col xs={24} lg={8} xl={6}>
              <Form.Item
                label="Kết cấu"
                name="AdvStructures"
                required
                rules={[
                  ({ getFieldValue }) => ({
                    validator() {
                      if (Number(getFieldValue(["Property", "Floors"])) >= 0) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("Kết cấu không để trống!"));
                    },
                  }),
                ]}
              >
                <AdvStructures form={form} />
              </Form.Item>
            </Col>
            <Col xs={24} lg={8} xl={6}>
              <Form.Item
                label="Pháp lý Nhà, Đất"
                name={["Property", "Laws"]}
                rules={[{ required: true }]}
              >
                <LawSelect onlyMain />
              </Form.Item>
            </Col>
          </>
        )}

        <Col xs={24} lg={12}>
          <Form.Item
            label={
              <div className="form-item-checkbox">
                <Typography.Text>Giá</Typography.Text>
                <Form.Item
                  noStyle
                  name={["Property", "HiddenPrice"]}
                  valuePropName="checked"
                >
                  <Checkbox>Ẩn giá</Checkbox>
                </Form.Item>
              </div>
            }
            name={["Property", "FullPrice"]}
            rules={[{ required: true, message: "Vui lòng nhập giá!" }]}
            extra={readMoney(fullPriceWatch?.toString())}
          >
            <PriceAutoComplete
              addonAfter={
                <LucideSelect
                  value={paymentMethod}
                  options={["VNĐ", "USD"].map((e) => ({ label: e, value: e }))}
                  onChange={(val) => {
                    if (val === "USD")
                      form.setFieldValue(["Property", "PaymentMethod"], 4);
                    setPaymentMethod(val);
                  }}
                />
              }
            />
          </Form.Item>
        </Col>
        {Number(transTypeWatch) === ETransType.rent && (
          <Col xs={24} lg={12}>
            <Form.Item
              label={"Tiền cọc"}
              name={["Property", "DepositPrice"]}
              extra={readMoney(depositPriceWatch?.toString())}
            >
              <PriceAutoComplete />
            </Form.Item>
          </Col>
        )}
        {isApartment && (
          <>
            {/* Figma không có hai ô này; giữ lại để không mất dữ liệu đang nhập. */}
            <Col xs={24} lg={12}>
              <Form.Item label="Tiện ích" name={["Property", "Utils"]}>
                <UtilitySelect mode="multiple" />
              </Form.Item>
            </Col>
            <Col xs={24} lg={12}>
              <Form.Item label="Trang thiết bị" name={["Property", "Equipments"]}>
                <EquipmentSelect mode="multiple" />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </MyCard>
  );
};

export default SecondCard;
