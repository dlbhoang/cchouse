"use client";
import {
  Button,
  Checkbox,
  Col,
  Form,
  Input,
  message,
  Modal,
  Radio,
  Row,
  Space,
  Typography,
} from "antd";
import { UploadFile } from "antd/es/upload";
import { ArrowLeft, Camera, CircleX, Info, MapPinnedIcon, Minus, Plus, Video as VideoIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { generateUUID } from "@/lib/uuid";
import { mutate } from "swr";
import BottomFixed from "@/lib/components/shared/BottomFixed";
import AppUpload from "@/lib/components/shared/components/app-upload";
import VideoUpload from "@/lib/components/shared/components/video-upload";
import EmblededGoong from "@/lib/components/shared/EmblededGoong";
import MyCard from "@/lib/components/shared/MyCard";
import { DeletedImgModal } from "@/lib/components/shared/MyModal";
import { EquipmentSelect } from "@/lib/components/shared/MySelect/EquipmentSelect";
import { ErrorsSelect } from "@/lib/components/shared/MySelect/Property/ErrorsSelect";
import { FurnitureSelect } from "@/lib/components/shared/MySelect/FurnitureSelect";
import { RoomCountSelect } from "@/lib/components/shared/MySelect/RoomCountSelect";
import { UtilitySelect } from "@/lib/components/shared/MySelect/UtilitySelect";
import { noAbbreviationRule } from "@/lib/components/shared/noteModal/abbreviation";
import { useNoteAbbreviations } from "@/lib/components/shared/noteModal/useNoteAbbreviations";
import NoteModal from "@/lib/components/shared/noteModal";
import { SpeechToText } from "@/lib/components/shared/SpeechToText";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETableName, ETransType } from "@/lib/core/enum";
import { calculateArea } from "@/lib/core/utils/ant-func";
import { normalizeVietnamesePhoneNumber } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { IPropCheckAddress, IPropRequest, IPropResponse } from "@/lib/interfaces/Property/IProp";
import { useAdminContext } from "@/lib/stored";
import imagesApi from "@/services/api/imagesApi";
import propertyApi from "@/services/api/property/propertyApi";
import { fileServices } from "@/services/api/services/fileServices";
import GeocodeModal from "../../modal/geocode";
import NearbyAmenities from "./nearby-amenities";
import { requiredMarkAfter } from "@/lib/pages/config/role/requiredMark";
import PropPreviewModal from "../../modal/propPreview";
import PropAddressInfo from "./addressInfo";
import ContactZone from "./contact";
import EditInfo from "./editInfo";
import FirstZone from "./firstZone";
import ThirdZone from "./thirdZone";
import QuickNoteFill from "./quickNote";
import { PROPERTY_EDITOR_SELECT_PROPS } from "./select-props";
import "./property-editor.css";

const { TextArea } = Input;

const hiddenFields = [
  "Id",
  "Status",
  ["PropAddress", "Id"],
  "RootId",
  ["PropAddress", "PlaceId"],
  ["PropAddress", "Lng"],
  ["PropAddress", "Lat"],
  "NoBroker",
  "IsHidePhone",
  "Basement",
  "Floors",
  "Structures",
];

const colFullResponsive = {
  xs: 24,
  lg: 12,
};

const colQuickResponsive = {
  xs: 24,
};

const getApiErrorMessage = (error: unknown) => {
  if (typeof error !== "object" || error === null) {
    return "Không thể thêm mới bất động sản. Vui lòng thử lại.";
  }

  const response = "response" in error && typeof error.response === "object" && error.response !== null
    ? error.response
    : undefined;
  const data = response && "data" in response
    ? response.data
    : "data" in error
      ? error.data
      : undefined;

  if (typeof data === "object" && data !== null &&
    "message" in data && typeof data.message === "string") {
    return data.message;
  }

  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }

  return "Không thể thêm mới bất động sản. Vui lòng thử lại.";
};

type Props = {
  model?: IPropResponse;
  transType?: ETransType;
  query?: {
    AddressNumber?: string;
    ProvinceId?: string;
    DistrictId?: string;
    WardId?: string;
    StreetId?: string;
  };
  inModal?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
};
const PropAddEdit = ({
  transType,
  model,
  query,
  inModal,
  onClose,
  onSuccess,
}: Props) => {
  const router = useRouter();
  const { smallScreen } = useAdminContext();
  const [form] = Form.useForm<IPropRequest>();
  const abbreviations = useNoteAbbreviations();
  const previousTransType = useRef(transType);
  const [mode, setMode] = useState<"full" | "quick">("full");
  // const [showPhone, setShowPhone] = useState(false);
  const [isSubmit, setIsSubmit] = useState<boolean>(false);
  const [mediaHistory, setMediaHistory] = useState<"image" | "video">();

  const createRequestId = useRef(generateUUID());
  const [preview, setPreview] = useState(false);
  const [openGeocode, setOpenGeocode] = useState(false);
  const [openExclusive, setOpenExclusive] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<IPropRequest>();
  const [duplicateAddresses, setDuplicateAddresses] = useState<IPropCheckAddress[]>([]);
  const [createFailure, setCreateFailure] = useState<{
    message: string;
    duplicates: IPropCheckAddress[];
  }>();

  const transTypeWatch = Form.useWatch("TransType", form);
  const imagesWatch = Form.useWatch("Images", form);
  const rootIdWatch = Form.useWatch("RootId", form);
  const propAddressWatch = Form.useWatch("PropAddress", form);

  useEffect(() => {
    if (model?.Id) {
      const fetch = async () => {
        const result = await imagesApi.get({
          ContentId: model.Id,
          TableName: ETableName.Property,
        });

        if (result.data) {
          const images = fileServices.mapFromFileUpload(result.data);
          form.setFieldValue("Images", images);
        }
      };
      fetch();
    }
  }, [model?.Id]);

  useEffect(() => {
    if (previousTransType.current === transType) return;
    previousTransType.current = transType;
    if (!transType) return;

    form.setFieldsValue({
      TransType: Number(transType),
      PaymentMethod: Number(transType),
    });
  }, [transType, form]);

  useEffect(() => {
    if (query) {
      if (query.AddressNumber) {
        form.setFieldValue(
          ["PropAddress", "AddressNumber"],
          query.AddressNumber
        );
      }

      if (query.ProvinceId) {
        form.setFieldValue(
          ["PropAddress", "ProvinceId"],
          Number(query.ProvinceId)
        );
      }

      if (query.DistrictId) {
        form.setFieldValue(
          ["PropAddress", "DistrictId"],
          Number(query.DistrictId)
        );
      }

      if (query.WardId) {
        form.setFieldValue(["PropAddress", "WardId"], Number(query.WardId));
      }

      if (query.StreetId) {
        form.setFieldValue(["PropAddress", "StreetId"], Number(query.StreetId));
      }
    }
  }, [query, form]);

  useEffect(() => {
    const fetch = async () => {
      if (!model?.Id) return;

      const imageResult = await imagesApi.get({
        ContentId: model.Id,
        TableName: ETableName.Property,
      });

      // setCurImg(imageResult.data);

      if (model) {
        const phoneArr = model.CustomerPhone?.toString().split(",");
        // if (phoneArr.length > 1) setShowPhone(true);
        // while (phoneArr.length < 4) {
        //   phoneArr.push('');
        // }
        form.setFieldsValue({
          ...model,
          Price: model.Price == null ? model.Price : Math.round(Number(model.Price) * 100) / 100,
          Images: imageResult.data
            ? fileServices.mapFromFileUpload(imageResult.data)
            : [],
          Video: model.Video ? fileServices.mapFromString(model.Video) : [],
          CustomerLogo: model.CustomerLogo
            ? fileServices.mapFromString(model.CustomerLogo.toString())
            : undefined,
          CustomerPhone: phoneArr,
          PropAddress: {
            ...model.PropAddress,
            // Bản ghi cũ chỉ lưu nhóm trường chính; các ô "(cũ)" đọc nhóm Old* nên phải điền bù.
            // Điền bù từng trường: bản ghi có OldWardId nhưng thiếu OldStreetId/OldAddressNumber vẫn không được mất tên đường, số nhà.
            ...(!model.PropAddress?.IsNewAddress
              ? {
                  OldDistrictId: model.PropAddress?.OldDistrictId ?? model.PropAddress?.DistrictId ?? undefined,
                  OldWardId: model.PropAddress?.OldWardId ?? model.PropAddress?.WardId ?? undefined,
                  OldStreetId: model.PropAddress?.OldStreetId ?? model.PropAddress?.StreetId ?? undefined,
                  OldAddressNumber: model.PropAddress?.OldAddressNumber ?? model.PropAddress?.AddressNumber ?? undefined,
                }
              : {}),
            EndTimeRent: model.PropAddress?.EndTimeRent?.replace(
              "Năm",
              ""
            ).replace("Tháng", ""),
            EndTimeRentUnit: model.PropAddress?.EndTimeRent?.includes("Năm")
              ? "Năm"
              : "Tháng",
          },
        });
      }
    };
    fetch();
  }, [transType, form, model]);

  const onFinish = async (item: IPropRequest) => {
    console.log("Success:", item);
    setPreview(false);
    setIsSubmit(true);
    let didStartCreateRequest = false;
    let createRequestSucceeded = false;
    try {
      // if (images.length > 0) {
      //   item.Images = await fileServices.uploadImages(images, 'Property');
      // }

      if (item.Images) {
        item.Images = fileServices.processFiles(item.Images as UploadFile[]);
      }

      if (item.CustomerLogo && Array.isArray(item.CustomerLogo)) {
        const res = await fileServices.uploadImages(
          item.CustomerLogo,
          "Customer"
        );
        item.CustomerLogo = res.toString();
      }

      if (item.Video) {
        const result = fileServices.processFiles(item.Video as UploadFile[]);
        item.Video = result.join("|");
      }

      const phones = (item.CustomerPhone ?? [])
        .filter((phone): phone is string => typeof phone === "string" && phone.trim() !== "")
        .map((phone) => item.Id > 0 ? phone : normalizeVietnamesePhoneNumber(phone));
      const result: IPropRequest = {
        ...item,
        ClientRequestId: item.Id > 0 ? item.ClientRequestId : createRequestId.current,
        CustomerName:
          item.CustomerType.toString() === "7" ? "Tìm chủ" : item.CustomerName,
        CustomerPhone: phones,
        PropAddress: {
          ...item.PropAddress,
          // Ở chế độ địa chỉ cũ, form chỉ có ô Old*; backend đọc DistrictId/WardId/StreetId/AddressNumber.
          ...(item.PropAddress?.IsNewAddress
            ? {}
            : {
                DistrictId: item.PropAddress?.OldDistrictId as number,
                WardId: item.PropAddress?.OldWardId as number,
                StreetId: item.PropAddress?.OldStreetId ?? undefined,
                AddressNumber: item.PropAddress?.OldAddressNumber ?? undefined,
              }),
          EndTimeRent: item.PropAddress?.EndTimeRent
            ? `${item.PropAddress.EndTimeRent} ${item.PropAddress.EndTimeRentUnit}`
            : undefined,
        },
      };

      if (result.Id > 0) {
        await propertyApi.update(result);
      } else {
        didStartCreateRequest = true;
        await propertyApi.add(result, { suppressErrorNotification: true });
        createRequestSucceeded = true;
      }

      mutate(propertyApi.mutateKey);

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`${AppRoutes.property.url}?TransType=${transTypeWatch}`);
      }
    } catch (error) {
      if (didStartCreateRequest && !createRequestSucceeded) {
        setCreateFailure({
          message: getApiErrorMessage(error),
          duplicates: duplicateAddresses,
        });
      }
    } finally {
      setIsSubmit(false);
    }
  };

  const handlePreview = (item: IPropRequest) => {
    if (!model) {
      setPreviewData(item);
      setPreview(true);
    } else {
      onFinish(item);
    }
  };

  let colResponsive = colQuickResponsive;
  if (mode === "full") {
    colResponsive = colFullResponsive;
  }

  const isEditing = Boolean(model?.Id);
  const isCreatePage = !inModal && !isEditing;

  const sectionTitle = (id: string, title: string) => {
    if (!isCreatePage) return title;
    const expanded = !collapsed.includes(id);
    const Icon = expanded ? Minus : Plus;

    return (
      <button
        type="button"
        className="property-editor__section-toggle"
        aria-expanded={expanded}
        aria-controls={`${id}-content`}
        onClick={() => setCollapsed((sections) => expanded
          ? [...sections, id]
          : sections.filter((section) => section !== id))}
      >
        {title}
        <Icon size={24} aria-hidden="true" />
      </button>
    );
  };

  const sectionContent = (id: string, content: React.ReactNode) => isCreatePage
    ? <div id={`${id}-content`} className="property-editor__section-content" hidden={collapsed.includes(id)}>{content}</div>
    : content;

  const initialTransType = Number(model?.TransType ?? transType ?? ETransType.sell);
  const initialPaymentMethod = Number(model?.PaymentMethod ?? transType ?? ETransType.sell);

  return (
    <Form
      className={`property-editor${inModal ? " property-editor--modal" : ""}${!isEditing ? " property-editor--create" : ""}`}
      layout="vertical"
      requiredMark={requiredMarkAfter}
      form={form}
      initialValues={{
        TransType: initialTransType,
        PaymentMethod: initialPaymentMethod,
        Status: model?.Status ?? 1,
      }}
      onFinish={handlePreview}
      onFinishFailed={({ errorFields }) => {
        setCollapsed([]);
        message.error(errorFields[0]?.errors[0] ?? "Vui lòng kiểm tra các trường bắt buộc.");
        form.scrollToField(errorFields[0]?.name);
      }}
      disabled={isSubmit}
      onValuesChange={(_: IPropRequest, allValues) => {
        if (_.Length || _.Width) {
          calculateArea(form, allValues);
        }
      }}
    >
      <Form.Item name="TransType" hidden><Input /></Form.Item>
      {hiddenFields.map((e) => (
        <Form.Item key={e.toString()} name={e} hidden>
          <Input />
        </Form.Item>
      ))}
      <Form.Item
        name={["PropAddress", "IsOneWay"]}
        valuePropName="checked"
        hidden
      >
        <Checkbox />
      </Form.Item>
      <div className="property-editor__shell">
        {!inModal && (
          <div className="property-editor__page-heading">
            {!isEditing && <div className="property-editor__breadcrumb">{Number(transTypeWatch ?? transType) === ETransType.rent ? "Cho thuê BĐS" : "Mua bán BĐS"} <span>/</span> Thêm mới</div>}
            <h1><Button type="text" icon={<ArrowLeft size={24} />} aria-label="Quay lại" onClick={() => router.back()} />{isEditing ? `Chi tiết bất động sản - Mã: ${model?.Id}` : "Thêm mới bất động sản"}</h1>
            {isEditing && <EditInfo model={model!} />}
          </div>
        )}
        {inModal && isEditing && (
          <div className="property-editor__edit-meta"><EditInfo model={model!} /></div>
        )}

        {!inModal && !isEditing && <div className="property-editor__notice"><Info size={20} aria-hidden="true" /><span><strong>Lưu ý:</strong> Nhập 1 BĐS mới hay điều chỉnh thông tin BĐS chỉ duy nhất cá nhân người được cấp tài khoản sử dụng. Không được cung cấp mật khẩu tài khoản cho bất kỳ ai.</span></div>}

        <div className="property-editor__toolbar">
          <div className="property-editor__toolbar-group">
            <span className="property-editor__control-label">LOẠI GIAO DỊCH:</span>
            <Radio.Group
              className="property-editor__trans-type"
              value={Number(transTypeWatch ?? model?.TransType ?? transType ?? ETransType.sell)}
              onChange={(e) => {
                const nextType = Number(e.target.value);
                if (inModal && !isEditing) {
                  form.setFieldValue("TransType", nextType);
                  form.setFieldValue("PaymentMethod", nextType);
                } else if (!isEditing) {
                  router.push(`${AppRoutes.property.url}/add?TransType=${nextType}`);
                }
              }}
              disabled={isEditing}
            >
              <Radio value={ETransType.sell}>Mua bán</Radio>
              <Radio value={ETransType.rent}>Cho thuê</Radio>
            </Radio.Group>
            {!isEditing && <QuickNoteFill form={form} floating={!inModal} />}
          </div>
          {!isEditing && inModal && (
            <div className="property-editor__toolbar-group property-editor__mode-group">
              <span className="property-editor__control-label">Chế độ nhập</span>
              <Radio.Group
                className="property-editor__mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                buttonStyle="solid"
              >
                <Radio.Button value="full">Chi tiết</Radio.Button>
                <Radio.Button value="quick">Ngắn gọn</Radio.Button>
              </Radio.Group>
            </div>
          )}
        </div>

        <Row gutter={[0, 0]} className="property-editor__sections">
          <Col span={24} id="property-section-address">
            <MyCard
              className="property-editor__panel property-address-card"
              title={sectionTitle("property-section-address", "1. Địa chỉ")}
              extra={isEditing &&
                <Button
                  className="property-editor__map-button"
                  icon={<MapPinnedIcon size={16} />}
                  onClick={() => setOpenGeocode(true)}
                >
                  Xem trên bản đồ
                </Button>
              }
            >
              {sectionContent("property-section-address", <>
              {mode === "full" && <FirstZone form={form} model={model} isFull section="identity" />}
              <PropAddressInfo
                form={form}
                model={model}
                isFull={mode === "full"}
                showInlineMap={!isEditing}
                onOpenMap={() => setOpenGeocode(true)}
                onDuplicatesChange={setDuplicateAddresses}
              />
              </>)}
            </MyCard>
          </Col>
          <Col span={24} id="property-section-type">
            <MyCard className="property-editor__panel" title={sectionTitle("property-section-type", "2. Loại hình / Vị trí")}>
              {sectionContent("property-section-type", <FirstZone form={form} model={model} isFull={mode === "full"} section={mode === "full" ? "position" : "all"} isCreatePage={isCreatePage} />)}
            </MyCard>
          </Col>
          <Col span={24} id="property-section-area">
            <MyCard className="property-editor__panel" title={sectionTitle("property-section-area", "3. Diện tích / Hiện trạng")}>
              {sectionContent("property-section-area", <ThirdZone form={form} isFull={mode === "full"} />)}
            </MyCard>
          </Col>
          <Col span={24} id="property-section-contact">
            <MyCard
              className="property-editor__panel"
              title={sectionTitle("property-section-contact", `4. Khách hàng / Giá ${Number(transTypeWatch ?? transType) === ETransType.sell ? "bán" : "thuê"}`)}
              extra={
                <Space size={24}>
                  <Form.Item noStyle name="NoBroker" valuePropName="checked">
                    <Checkbox>Miễn trung gian</Checkbox>
                  </Form.Item>
                  <Checkbox checked={Number(rootIdWatch) === 3} onChange={(event) => {
                    if (!event.target.checked) {
                      form.setFieldValue("RootId", 0);
                      return;
                    }
                    setOpenExclusive(true);
                  }}><span className="property-editor__exclusive-label">Độc quyền <Info size={14} aria-hidden="true" /></span></Checkbox>
                </Space>
              }
            >
              {sectionContent("property-section-contact", <ContactZone form={form} model={model} isFull={mode === "full"} isCreatePage={isCreatePage} />)}
            </MyCard>
          </Col>
          {mode === "full" && (
            <Col {...colResponsive} id="property-section-features">
              <MyCard className="property-editor__panel" title={sectionTitle("property-section-features", "5. Trang bị / Tiện ích")}>
              {sectionContent("property-section-features", <>
                <Row gutter={12}>
                  <Col lg={12} xl={8} xs={12}>
                    <Form.Item label="Số phòng" name="Bedroom">
                      <RoomCountSelect
                        classNames={PROPERTY_EDITOR_SELECT_PROPS.classNames}
                        placeholder="Số phòng"
                        inputPlaceholder="Nhập số phòng"
                      />
                    </Form.Item>
                  </Col>
                  <Col lg={12} xl={8} xs={12}>
                    <Form.Item label="Số toilet" name="Bathroom">
                      <RoomCountSelect
                        classNames={PROPERTY_EDITOR_SELECT_PROPS.classNames}
                        placeholder="Số toilet"
                        inputPlaceholder="Nhập số toilet"
                      />
                    </Form.Item>
                  </Col>
                  <Col lg={12} xl={8} xs={24}>
                    <Form.Item label="Lỗi phong thuỷ" name={["PropAddress", "Errors"]}>
                      <ErrorsSelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
                    </Form.Item>
                  </Col>
                  <Col lg={12} xl={8} xs={24}>
                    <Form.Item label="Trang thiết bị" name="Equipments">
                      <EquipmentSelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
                    </Form.Item>
                  </Col>
                  <Col lg={12} xl={8} xs={24}>
                    <Form.Item label="Tiện ích nội khu" name="Utils">
                      <UtilitySelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
                    </Form.Item>
                  </Col>
                  <Col lg={12} xl={8} xs={24}>
                    <Form.Item label="Nội thất" name="Furniture">
                      <FurnitureSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
                    </Form.Item>
                  </Col>
                </Row>
                <div className="property-nearby-amenities-block">
                  <Typography.Text strong style={{ display: "block", marginBottom: 4 }}>Tiện ích xung quanh (tự lấy theo vị trí, trong 5 km)</Typography.Text>
                  <NearbyAmenities form={form} lat={propAddressWatch?.Lat} lng={propAddressWatch?.Lng} />
                </div>
              </>)}
            </MyCard>
            </Col>
          )}
          <Col {...colResponsive} id="property-section-notes">
            <MyCard
              className="property-editor__panel"
              title={sectionTitle("property-section-notes", "6. Ghi chú nội bộ")}
              extra={
                model && (
                  <NoteModal
                    showTitle
                    title={`Mã BĐS: ${model.Id}`}
                    historyId={model.Id}
                    address={model.PropAddress.DisplayAddress}
                    value={model.Note}
                    handleChange={async (note) => {
                      await propertyApi.quickUpdate({ Id: model.Id, Note: note ?? "" });
                      form.setFieldValue("Note", note ?? "");
                      mutate(propertyApi.mutateKey);
                    }}
                  />
                )
              }
            >
              {sectionContent("property-section-notes", <>
              {isCreatePage ? (
                <Form.Item noStyle name="Note" rules={[noAbbreviationRule(abbreviations)]}>
                  <TextArea rows={7} placeholder="Ghi chú *" aria-label="Ghi chú" maxLength={300} showCount={{ formatter: ({ count, maxLength }) => `${count}/${maxLength} kí tự` }} />
                </Form.Item>
              ) : <Row gutter={8} align="middle">
                <Col flex="auto">
                  <Form.Item noStyle name="Note" rules={[noAbbreviationRule(abbreviations)]}>
                    <TextArea rows={5} placeholder="Thông tin bổ sung, lưu ý về bất động sản..." />
                  </Form.Item>
                </Col>
                <Col>
                  <SpeechToText onTranscriptChange={(text) => form.setFieldValue("Note", text)} />
                </Col>
              </Row>}
              </>)}
            </MyCard>
          </Col>
          <Col {...colResponsive} id="property-section-media">
            <MyCard
              className="property-editor__panel property-editor__upload-panel"
              title={sectionTitle("property-section-media", `7. Hình ảnh / tài liệu (${imagesWatch?.length ?? 0}/20)`)}
              extra={model && <Button type="link" onClick={() => setMediaHistory("image")}>Lịch sử hình ảnh</Button>}
            >
              {sectionContent("property-section-media", <>
              {isCreatePage ? <div className="property-editor__media-note"><strong>Lưu ý:</strong><ul>
                <li>Số lượng hình ảnh / tài liệu tối đa 20 tệp</li>
                <li>Hình ảnh phải rõ, thấy được thông số của căn nhà và không dính logo của công ty khác</li>
              </ul></div> : <p className="property-editor__field-hint"><Camera size={14} /> Tối đa 20 ảnh. Ưu tiên hình ảnh rõ nét của bất động sản.</p>}
              <Form.Item
                name="Images"
                valuePropName="fileList"
                getValueFromEvent={(e: any) => Array.isArray(e) ? e : e?.fileList}
              >
                <AppUpload
                  buttonText={!isEditing ? "Thêm ảnh" : undefined}
                  buttonIcon={isCreatePage ? <Image src="/images/property-editor/upload-image.svg" width={24} height={24} alt="" /> : undefined}
                  multiple
                  maxCount={20}
                  accept="image/*"
                  action={imagesApi.uploadUrl}
                  model={{ TableName: ETableName.Property, resize: false, watermark: true }}
                  showUploadList={false}
                  onDelete={(uid) => {
                    const imagesValue = (form.getFieldValue("Images") ?? []) as IMyUploadFile[];
                    form.setFieldValue("Images", imagesValue.filter((x) => x.uid !== uid));
                  }}
                />
              </Form.Item>
              </>)}
            </MyCard>
          </Col>
          <Col {...colResponsive} id="property-section-video">
            <MyCard
              className="property-editor__panel property-editor__upload-panel"
              title={sectionTitle("property-section-video", "8. Video")}
              extra={model && <Button type="link" onClick={() => setMediaHistory("video")}>Lịch sử video</Button>}
            >
              {sectionContent("property-section-video", <>
              {isCreatePage ? <div className="property-editor__media-note"><strong>Lưu ý:</strong><ul>
                <li>Tối đa 3 video</li>
                <li>Dung lượng mỗi video không vượt quá 20MB</li>
              </ul></div> : <p className="property-editor__field-hint"><VideoIcon size={14} /> Tải lên tối đa 3 video, mỗi video không quá 20 MB.</p>}
              <Form.Item
                name="Video"
                valuePropName="fileList"
                getValueFromEvent={(e: any) => Array.isArray(e) ? e : e?.fileList}
              >
                <VideoUpload
                  text={!isEditing ? "Thêm video" : undefined}
                  buttonIcon={isCreatePage ? <Image src="/images/property-editor/upload-video.svg" width={24} height={24} alt="" /> : undefined}
                  maxCount={3}
                  accept="video/*"
                  action={imagesApi.uploadVideoUrl}
                  model={{ TableName: ETableName.Property, Resize: false, Watermark: false }}
                  showUploadList={false}
                  onDelete={(uid) => {
                    const imagesValue = (form.getFieldValue("Video") ?? []) as IMyUploadFile[];
                    form.setFieldValue("Video", imagesValue.filter((x) => x.uid !== uid));
                  }}
                />
              </Form.Item>
              </>)}
            </MyCard>
          </Col>
        </Row>
      </div>
      {model && mediaHistory && (
        <DeletedImgModal
          isOpen
          contentId={model.Id}
          TableName={ETableName.Property}
          video={mediaHistory === "video"}
          recordLabel={`Mã BĐS: ${model.Id}${model.PropAddress.DisplayAddress ? ` - Địa chỉ: ${model.PropAddress.DisplayAddress}` : ""}`}
          createdBy={model.CreatedBy}
          createdDate={model.CreatedDate}
          onClose={() => setMediaHistory(undefined)}
        />
      )}
      {inModal ? (
        <div className="property-editor__footer property-editor__footer--modal">
          <div className="property-editor__footer-note">Kiểm tra lại các trường bắt buộc trước khi lưu</div>
          <Space wrap className="property-editor__footer-actions">
            {onClose && <Button size="large" onClick={onClose}>Đóng</Button>}
            <Button type="primary" size="large" loading={isSubmit} htmlType="submit">
              {isEditing ? "Lưu thay đổi" : "Thêm bất động sản"}
            </Button>
            {isEditing && (
              <Button size="large" onClick={() => router.push(`${AppRoutes.feed.url}/add?propId=${model?.Id}`)}>
                Đăng tin
              </Button>
            )}
          </Space>
        </div>
      ) : !isEditing ? (
        <div className="property-editor__footer property-editor__footer--page">
          <Button type="primary" size="large" block={smallScreen} loading={isSubmit} htmlType="submit">Thêm mới</Button>
        </div>
      ) : (
        <BottomFixed>
          <Space className="property-editor__footer property-editor__footer--page">
            <Button type="primary" size="large" block={smallScreen} loading={isSubmit} htmlType="submit">
              {isEditing ? "Lưu thay đổi" : "Thêm bất động sản"}
            </Button>
            {isEditing && (
              <Button size="large" block={smallScreen} onClick={() => router.push(`${AppRoutes.feed.url}/add?propId=${model?.Id}`)}>
                Đăng tin
              </Button>
            )}
          </Space>
        </BottomFixed>
      )}

      {previewData && (
        <PropPreviewModal
          isModalOpen={preview}
          model={previewData}
          handleCancel={() => setPreview(false)}
          handleOk={() => onFinish(previewData)}
        />
      )}
      <GeocodeModal
        isModalOpen={openGeocode}
        handleCancel={() => setOpenGeocode(false)}
      >
        <EmblededGoong
          form={form}
          onConfirm={() => setOpenGeocode(false)}
          address={propAddressWatch}
          name={{
            placeId: ["PropAddress", "PlaceId"],
            lng: ["PropAddress", "Lng"],
            lat: ["PropAddress", "Lat"],
          }}
        />
      </GeocodeModal>
      <Modal
        className="property-editor__exclusive-dialog"
        title="Độc quyền?"
        open={openExclusive}
        width={512}
        style={{ top: "calc(31*var(--app-vh))" }}
        closable={false}
        onCancel={() => setOpenExclusive(false)}
        onOk={() => {
          form.setFieldValue("RootId", 3);
          setOpenExclusive(false);
        }}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        Chọn BĐS độc quyền bạn cần xác minh kèm hợp đồng kèm theo.
      </Modal>
      <Modal
        className="property-editor__create-failure"
        open={Boolean(createFailure)}
        width={768}
        centered
        closable={false}
        footer={null}
        onCancel={() => setCreateFailure(undefined)}
      >
        {createFailure && (() => {
          const isDuplicateFailure = createFailure.duplicates.length > 0 &&
            /(tồn tại|đã có|trùng|duplicate)/i.test(createFailure.message);
          const description = isDuplicateFailure
            ? "Phát hiện BĐS đã tồn tại. Vui lòng kiểm tra bên dưới."
            : createFailure.message;

          return (
            <div className="property-editor__failure-content" role="alert">
              <div className="property-editor__failure-heading">
                <CircleX size={24} aria-hidden="true" />
                <h2>Thêm mới thất bại</h2>
              </div>
              <div className="property-editor__failure-message">
                <p>{description}</p>
                {isDuplicateFailure && (
                  <ul>
                    {createFailure.duplicates.map((duplicate) => {
                      const address = [
                        [duplicate.AddressNumber, duplicate.SubAddressName].filter(Boolean).join(" "),
                        duplicate.StreetName,
                        duplicate.WardName,
                        duplicate.DistrictName,
                      ].filter(Boolean).join(", ");

                      return (
                        <li key={duplicate.Id}>
                          <Link href={`${AppRoutes.property.url}/${duplicate.Id}`} target="_blank">
                            #{duplicate.Id} - {address}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              <div className="property-editor__failure-footer">
                <Button onClick={() => setCreateFailure(undefined)}>Đóng</Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </Form>
  );
};
export default PropAddEdit;
