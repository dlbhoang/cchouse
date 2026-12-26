import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import {
  Checkbox,
  Col,
  Form,
  FormInstance,
  Input,
  Row,
  Typography,
} from "antd";
import { useRouter } from "next/navigation";

import { needsPropName } from "@/lib/components/shared/MySelect/property-options";
import { useAdminContext } from "@/lib/stored";
import { TransStatusConfirm } from "@/lib/components/shared/MyConfirm";
import {
  PROPERTY_EDITOR_PROP_TYPE_SELECT_PROPS,
  PROPERTY_EDITOR_SELECT_PROPS,
  PROPERTY_EDITOR_SPACIOUS_SELECT_PROPS,
} from "../select-props";
import { DirectionSelect } from "@/lib/components/shared/MySelect/DirectionSelect";
import { LocationFeatureSelect } from "@/lib/components/shared/MySelect/Property/LocationFeatureSelect";
import { LocationSelect } from "@/lib/components/shared/MySelect/LocationSelect";
import { PropTypeSelect } from "@/lib/components/shared/MySelect/Property/PropTypeSelect";
import { TransStatusSelect } from "@/lib/components/shared/MySelect/Property/TransStatusSelect";
import { UsageLawSelect } from "@/lib/components/shared/MySelect/UsageLawSelect";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";

type Props = {
  form: FormInstance;
  model?: IPropResponse;
  isFull: boolean;
  section?: "all" | "identity" | "position";
  isCreatePage?: boolean;
};

const _colFullResponsive = {
  xs: 24,
  lg: 12,
};

const _colQuickResponsive = {
  xs: 24,
};

const FirstZone = ({ model, form, isFull, section = "all", isCreatePage }: Props) => {
  const _router = useRouter();
  const LocationWatch = Form.useWatch(["PropAddress", "Location"], form);
  const AlleyTurnsWatch = Form.useWatch(["PropAddress", "AlleyTurns"], form);

  const transType = form.getFieldValue("TransType");
  const { propType } = useAdminContext();
  const propTypeIdWatch = Form.useWatch(["PropAddress", "PropTypeId"], form);
  // Giữ ô khi bản ghi đã có tên, để lưu lại không làm mất dữ liệu.
  const showPropName =
    !!model?.PropAddress?.PropName ||
    needsPropName(propType.find((item) => item.Id === Number(propTypeIdWatch))?.Name);

  if (isFull)
    return (
      <Row
        gutter={12}
        className={
          section === "identity"
            ? "property-identity-row"
            : section === "all"
              ? "property-position-row property-identity-position-row"
              : "property-position-row"
        }
      >
        {section !== "position" && <>
        <Col lg={8} xl={section === "identity" ? 6 : 8} xs={24}>
          <Form.Item
            label={section === "identity" ? "Loại BĐS" : (
              <div className="form-item-checkbox">
                <Typography.Text>Loại BĐS</Typography.Text>

                <Checkbox
                  defaultChecked={model?.RootId === 3}
                  onChange={(e) =>
                    form.setFieldValue("RootId", e.target.checked ? 3 : 0)
                  }
                >
                  Độc quyền
                </Checkbox>
              </div>)
            }
            name={["PropAddress", "PropTypeId"]}
            rules={[{ required: true, message: "Loại BĐS không để trống!" }]}
          >
            <PropTypeSelect
              {...PROPERTY_EDITOR_PROP_TYPE_SELECT_PROPS}
            />
          </Form.Item>
        </Col>
        {showPropName && (
          <Col lg={8} xl={section === "identity" ? 6 : 8} xs={24}>
            <Form.Item
              label={section === "identity" ? "Tên BĐS" : "Tên bất động sản"}
              name={["PropAddress", "PropName"]}
            >
              <Input placeholder={section === "identity" ? undefined : "Tên gọi khác (nếu có)"} />
            </Form.Item>
          </Col>
        )}
        <Col lg={8} xl={section === "identity" ? 6 : 8} xs={12} className="property-identity-status">
          <Form.Item
            label="Trạng thái giao dịch"
            name="Status"
            rules={[{ required: true }]}
          >
            {model?.Id ? (
              <TransStatusConfirm
                propId={model.Id}
                transType={Number(model.TransType)}
                transStatus={model.Status}
                soldPhones={model.CustomerPhone} phoneLocked={model.NeedsNewPhone}
                handleOkClick={(status, reason, newPhone) => {
                  form.setFieldValue("Status", status);
                  if (newPhone) form.setFieldValue("CustomerPhone", [newPhone]);
                  if (reason && reason !== "")
                    form.setFieldValue("Note", reason);
                }}
              />
            ) : (
              <TransStatusSelect
                {...PROPERTY_EDITOR_SELECT_PROPS}
                transType={transType}
                disabled={!model?.Id}
              />
            )}
          </Form.Item>
        </Col>

        <Col lg={8} xl={section === "identity" ? 6 : 8} xs={12}>
          <Form.Item
              label={section === "identity" ? "Loại đất" : "Mục đích sử dụng"}
            name={["PropAddress", "UsageLaw"]}
          >
            <UsageLawSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
          </Form.Item>
        </Col>
        </>}

        {section !== "identity" && <>
        <Col
          lg={8}
          xl={8}
          xs={12}
          className={section === "all" ? "property-position-start" : undefined}
        >
          <Form.Item
            label="Vị trí"
            name={["PropAddress", "Location"]}
            rules={[{ required: true, message: "Vị trí không để trống!" }]}
          >
            <LocationSelect {...PROPERTY_EDITOR_SPACIOUS_SELECT_PROPS} />
          </Form.Item>
        </Col>
        <Col lg={8} xl={8} xs={12}>
          {LocationWatch === 2 ? (
            <Form.Item
              label="Cách mặt tiền (m)"
              name={["PropAddress", "DistanceToFont"]}
            >
              <LucideInputNumber placeholder="Nhập khoảng cách" />
            </Form.Item>
          ) : (
            <Form.Item
              label="Độ rộng đường (m)"
              name={["PropAddress", "StreetWidth"]}
            >
              <LucideInputNumber placeholder="Nhập độ rộng" />
            </Form.Item>
          )}
        </Col>
        <Col lg={8} xl={8} xs={12}>
          <Form.Item
            label={section === "position" ? "Đặc điểm" : "Đặc điểm vị trí"}
            name={["PropAddress", "LocationFeature"]}
          >
            <LocationFeatureSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
          </Form.Item>
        </Col>
        <Col lg={8} xl={8} xs={24}>
          <Form.Item label="Hướng" name={["PropAddress", "Direction"]}>
            <DirectionSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
          </Form.Item>
        </Col>

        {LocationWatch === 2 && (
          <>
            <Col xs={12} lg={8} xl={6}>
              <Form.Item label="Số lần rẽ" name={["PropAddress", "AlleyTurns"]}>
                <LucideInputNumber
                  max={5}
                  onChange={(value) => {
                    const nextTurns = Number(value ?? 0);
                    const currentValues =
                      form.getFieldValue(["PropAddress", "AlleyValues"]) ?? [];
                    form.setFieldValue(
                      ["PropAddress", "AlleyValues"],
                      Array.from(
                        { length: nextTurns },
                        (_, index) => currentValues[index] ?? null
                      )
                    );
                  }}
                />
              </Form.Item>
            </Col>
            {Number(AlleyTurnsWatch ?? 0) > 0 && (
              <Form.List name={["PropAddress", "AlleyValues"]}>
                {(fields) => (
                  <>
                    {fields.map((field, index) => (
                      <Col xs={12} lg={8} xl={6} key={field.key}>
                        <Form.Item
                          name={[field.name]}
                          rules={[
                            {
                              required: true,
                            },
                          ]}
                          label={`Lần rẽ ${index + 1} (m)`}
                        >
                          <LucideInputNumber />
                        </Form.Item>
                      </Col>
                    ))}
                  </>
                )}
              </Form.List>
            )}
          </>
        )}
        </>}
      </Row>
    );

  return (
    <Row gutter={12}>
      <Col lg={8} xl={8} xs={12}>
        <Form.Item
          label="Trạng thái giao dịch"
          name="Status"
          rules={[{ required: true }]}
        >
          {model?.Id ? (
            <TransStatusConfirm
              propId={model.Id}
              transType={Number(model.TransType)}
              transStatus={model.Status}
              soldPhones={model.CustomerPhone} phoneLocked={model.NeedsNewPhone}
              handleOkClick={(status, reason, newPhone) => {
                form.setFieldValue("Status", status);
                if (newPhone) form.setFieldValue("CustomerPhone", [newPhone]);
                if (reason && reason !== "") form.setFieldValue("Note", reason);
              }}
            />
          ) : (
            <TransStatusSelect
              {...PROPERTY_EDITOR_SELECT_PROPS}
              transType={transType}
              disabled={!model?.Id}
            />
          )}
        </Form.Item>
      </Col>

      <Col lg={8} xl={8} xs={24}>
        <Form.Item
          label={
            <div className="form-item-checkbox">
              <Typography.Text>Loại BĐS</Typography.Text>

              <Checkbox
                defaultChecked={model?.RootId === 3}
                onChange={(e) =>
                  form.setFieldValue("RootId", e.target.checked ? 3 : 0)
                }
              >
                Độc quyền
              </Checkbox>
            </div>
          }
          name={["PropAddress", "PropTypeId"]}
          rules={[{ required: true, message: "Loại BĐS không để trống!" }]}
        >
          <PropTypeSelect
            {...PROPERTY_EDITOR_PROP_TYPE_SELECT_PROPS}
          />
        </Form.Item>
      </Col>
      {showPropName && (
        <Col lg={8} xl={8} xs={24}>
          <Form.Item
            label="Tên bất động sản"
            name={["PropAddress", "PropName"]}
          >
            <Input placeholder="Tên gọi khác (nếu có)" />
          </Form.Item>
        </Col>
      )}

      <Col lg={8} xl={8} xs={12}>
        <Form.Item
          label="Vị trí"
          name={["PropAddress", "Location"]}
          rules={[{ required: true, message: "Vị trí không để trống!" }]}
        >
          <LocationSelect {...PROPERTY_EDITOR_SPACIOUS_SELECT_PROPS} />
        </Form.Item>
      </Col>

      {LocationWatch === 2 && (
        <>
          <Col xs={12} lg={8} xl={6}>
            <Form.Item label="Số lần rẽ" name={["PropAddress", "AlleyTurns"]}>
              <LucideInputNumber
                max={5}
                onChange={(value) => {
                  const nextTurns = Number(value ?? 0);
                  const currentValues =
                    form.getFieldValue(["PropAddress", "AlleyValues"]) ?? [];
                  form.setFieldValue(
                    ["PropAddress", "AlleyValues"],
                    Array.from(
                      { length: nextTurns },
                      (_, index) => currentValues[index] ?? null
                    )
                  );
                }}
              />
            </Form.Item>
          </Col>
            {Number(AlleyTurnsWatch ?? 0) > 0 && (
            <Form.List name={["PropAddress", "AlleyValues"]}>
              {(fields) => (
                <>
                  {fields.map((field, index) => (
                    <Col xs={12} lg={8} xl={6} key={field.key}>
                      <Form.Item
                        name={[field.name]}
                        rules={[
                          {
                            required: true,
                          },
                        ]}
                        label={`Lần rẽ ${index + 1} (m)`}
                      >
                        <LucideInputNumber />
                      </Form.Item>
                    </Col>
                  ))}
                </>
              )}
            </Form.List>
          )}
        </>
      )}
    </Row>
  );
};

export default FirstZone;
