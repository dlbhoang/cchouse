import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {Alert as LucideAlert } from "@/lib/components/antd-lucide";
import {Select as LucideSelect, DatePicker as LucideDatePicker } from "@/lib/components/antd-lucide";

import {
  Button,
  Card,
  Checkbox,
  Col,
  ConfigProvider,
  Divider,
  Form,
  Image,
  Input,
  Radio,
  Row,
  Segmented,
  Space,
  Tag,
  Typography,
  UploadFile,
} from "antd";
import dayjs from "dayjs";
import { ImageIcon, Eye, ArrowLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import BottomFixed from "@/lib/components/shared/BottomFixed";
import AppUpload from "@/lib/components/shared/components/app-upload";
import VideoUpload from "@/lib/components/shared/components/video-upload";
import MyCard from "@/lib/components/shared/MyCard";
import { DirectionSelect } from "@/lib/components/shared/MySelect/DirectionSelect";
import { EquipmentSelect } from "@/lib/components/shared/MySelect/EquipmentSelect";
import { FeedPricingSelect } from "@/lib/components/shared/MySelect/FeedPricingSelect";
import { FurnitureSelect } from "@/lib/components/shared/MySelect/FurnitureSelect";
import { LocationFeatureGroupSelect } from "@/lib/components/shared/MySelect/Property/LocationFeatureSelect";
import { StatusUsageSelect } from "@/lib/components/shared/MySelect/Property/StatusUsageSelect";
import { UtilitySelect } from "@/lib/components/shared/MySelect/UtilitySelect";
import GoongSearch from "@/lib/components/shared/map/goong-search";
import { appConst } from "@/lib/core/configs/appConst";
import { adminDesignTheme } from "@/lib/core/configs/admin-design";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETableName } from "@/lib/core/enum";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import {
  ConvertToDisplayPrice,
  DisabledDate,
  FormatDate,
  FormatDateSubmit,
  FormatNumber,
} from "@/lib/core/utils/myFormat";
import { useFetchImages } from "@/lib/hooks";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { useAdminContext } from "@/lib/stored";
import feedApi from "@/services/api/feed/feedApi";
import { IFeedRequest, IFeedResponse } from "@/services/api/feed/IFeed";
import imagesApi from "@/services/api/imagesApi";
import { fileServices } from "@/services/api/services/fileServices";
import type { ValidateErrorEntity } from "rc-field-form/lib/interface";
import FeedModalPreview from "../../modal/preview";
import { tagColor } from "../../utils";
import FirstCard from "./firstCard";
import SecondCard from "./secondCard";
import "./feed-create.css";

const BaseMap = dynamic(() => import("@/lib/components/shared/map"), {
  ssr: false,
});

const { TextArea } = Input;
const hiddenFields = [
  "Id",
  "Status",
  "StatusName",
  "Author",
  ["Property", "TransType"],
  ["Property", "Id"],
  ["Property", "RefPropId"],
  ["Property", "AddressNumber"],
  ["Property", "StreetId"],
  ["Property", "WardId"],
  ["Property", "DistrictId"],
  ["Property", "ProvinceId"],
  ["Property", "ProvinceName"],
  ["Property", "ShowAddressNumber"],
  ["Property", "DistrictName"],
  ["Property", "WardName"],
  ["Property", "StreetName"],
  ["Property", "PropTypeName"],
  ["Property", "TransTypeName"],
  ["Property", "LocationName"],
  ["Property", "DirectionName"],
  ["Property", "StatusName"],
  ["Property", "IsCorner"],
  ["Property", "Floors"],
  ["Property", "Basement"],
  ["Property", "Structures"],
  ["Property", "PaymentMethod"],
  ["Property", "PlaceId"],
  ["Property", "Lng"],
  ["Property", "Lat"],
];

const isValidateErrorEntity = (error: unknown): error is ValidateErrorEntity =>
  typeof error === "object" &&
  error !== null &&
  "errorFields" in error &&
  Array.isArray(error.errorFields);

const normalizeFeedRequest = (data: IFeedRequest): IFeedRequest => ({
  ...data,
  Property: {
    ...data.Property,
    // Form Chung cư chỉ có ô "Căn góc" (IsCorner).
    LocationFeatures:
      Number(data.Property.PropTypeId) === 3 ? undefined : data.Property.LocationFeatures ?? [],
    FullPrice: Number(data.Property.FullPrice),
    DepositPrice:
      data.Property.DepositPrice == null
        ? undefined
        : Number(data.Property.DepositPrice),
  },
});

type Props = {
  model?: IFeedResponse;
  feedId?: string;
};

type FormState = {
  previewItem?: IFeedResponse;
  isSubmit: boolean;
  openPreview: boolean;
  showPropImages: boolean;
};
const AddEditForm = ({ model, feedId }: Props) => {
  const router = useRouter();
  const updateId = Number(model?.Id ?? feedId ?? 0);
  const isUpdate = updateId > 0;
  const [state, setState] = useState<FormState>({
    isSubmit: false,
    openPreview: false,
    showPropImages: false,
  });

  const [isSubmit, setIsSubmit] = useState<boolean>(false);

  const [form] = Form.useForm<IFeedResponse>();
  const { data: session } = useSession();
  const { enumList, propType } = useAdminContext();

  const transTypeWatch = Form.useWatch(["Property", "TransType"], form);
  const propTypeWatch = Form.useWatch(["Property", "PropTypeId"], form);
  const lngWatch: number | undefined = Form.useWatch(["Property", "Lng"], form);
  const latWatch: number | undefined = Form.useWatch(["Property", "Lat"], form);

  const [showPropImages, setShowPropImages] = useState(false);

  const propImages = useFetchImages({
    contentId: Number(model?.Property?.RefPropId ?? 0),
    TableName: ETableName.Property,
  });

  const selectedImages = (Form.useWatch(["Property", "Images"], form) ?? []) as { uid: string }[];

  const handleSelectImages = (uid: string, checked: boolean) => {
    const images: any[] = form.getFieldValue(["Property", "Images"]) ?? [];
    if (checked) {
      const existIndex = images?.findIndex((x) => x.uid === uid);
      const item = propImages.find((x) => x.Id.toString() === uid);
      if (existIndex === -1 && item)
        form.setFieldValue(
          ["Property", "Images"],
          [...images, ...fileServices.mapFromFileUpload([item])]
        );
    } else {
      form.setFieldValue(
        ["Property", "Images"],
        images.filter((x) => x.uid !== uid)
      );
    }
  };

  useEffect(() => {
    if (model) {
      console.log(fileServices.mapFromString(model.Property.Video as string));

      form.setFieldsValue({
        ...model,

        StartDate: model?.StartDate ? dayjs(model?.StartDate) : undefined,
        PublishAt: model?.PublishAt ? dayjs(model.PublishAt) : undefined,
        Title: model?.Title,
        Days: appConst.ARR_DAYS_FEED[4],
        Property: {
          ...model.Property,
          FullPrice: Math.round(model.Property.FullPrice),
          Images: fileServices.mapFromString(model.Property?.Images as []),
          Video: model.Property.Video
            ? fileServices.mapFromString(model.Property.Video.toString())?.slice(0, 1) // tin đăng chỉ có 1 video, BĐS có thể có 3
            : [],
        },
      });
    }
  }, [form, model]);

  const onFinish = async (item: IFeedRequest) => {
    const request = normalizeFeedRequest(item);
    console.log("Success:", request);
    setIsSubmit(true);
    try {
      if (request.Property.Images) {
        request.Property.Images = fileServices.processFiles(
          request.Property.Images as UploadFile[]
        );
      }
      if (request.Property.Video) {
        const result = fileServices.processFiles(
          request.Property.Video as UploadFile[]
        );
        request.Property.Video = result.toString();
      }

      const result: IFeedRequest = {
        ...request,
        Id: isUpdate ? updateId : request.Id,
        StartDate: FormatDateSubmit(request.StartDate?.toString()),
        PublishAt: request.PublishAt ? dayjs(request.PublishAt).format("YYYY-MM-DDTHH:mm:00") : null,
      };
      if (result.Id > 0) {
        await feedApi.update(result);
      } else await feedApi.add(result);

      router.push(AppRoutes.feed.url);
    } finally {
      setIsSubmit(false);
    }
  };

  if (state.openPreview && state.previewItem) {
    return (
      <FeedModalPreview
        asPage
        data={state.previewItem}
        isModalOpen
        handleCancel={() =>
          setState((current) => ({ ...current, openPreview: false }))
        }
        // Form bị gỡ khi xem trước nên form.submit() mất giá trị; lấy cả store (đã validate trước khi mở xem trước).
        onSubmit={() => onFinish(form.getFieldsValue(true) as IFeedRequest)}
      />
    );
  }

  return (
    <ConfigProvider
      theme={{
        token: adminDesignTheme,
        components: {
          Segmented: {
            itemSelectedBg: "#ffffff",
            itemSelectedColor: "#3c82f6",
            trackBg: "#f5f5f5",
          },
        },
      }}
    >
      <main className="feed-create-page">
      <header className="feed-create-page-header">
        <div className="feed-create-breadcrumb">
          <span>{Number(transTypeWatch) === 2 ? "Cho thuê BĐS" : "Mua bán BĐS"}</span>
          <span aria-hidden="true">/</span>
          <span>
            {isUpdate
              ? `Chi tiết tin đăng - Mã tin: ${updateId}`
              : "Tạo tin đăng mới"}
          </span>
        </div>
        <div className="feed-create-page-title">
          <button type="button" aria-label="Quay lại" onClick={() => router.back()}>
            <ArrowLeft size={24} aria-hidden="true" />
          </button>
          <h1>
            {isUpdate
              ? `Chi tiết tin đăng - Mã tin: ${updateId}`
              : "Tạo tin đăng mới"}
          </h1>
        </div>
      </header>
      <Form
        name="basic"
        className="feed-create-form"
        disabled={isSubmit}
        onFinish={onFinish}
        onFinishFailed={globalHandleFailed(form)}
        autoComplete="off"
        initialValues={{
          Property: { TransType: 1, ProvinceId: 1 },
          FeedPricingId: 7,
          Days: appConst.ARR_DAYS_FEED[4],
        }}
        form={form}
        layout="vertical"
      >
      {hiddenFields.map((e) => (
        <Form.Item name={e} hidden key={e.toString()}>
          <Input />
        </Form.Item>
      ))}
      <Row gutter={[12, 12]} className="feed-create-layout">
        <Col lg={16}>
          <Card
            className="feed-create-main-card"
            title={
              isUpdate
                ? `Chi tiết tin đăng - Mã tin: ${model?.Id}`
                : "Tạo tin đăng mới"
            }
            extra={
              <Typography.Text type="secondary">
                {model?.ViewCount} lượt xem
              </Typography.Text>
            }
          >
            <Row>
              <Col span={24}>
                <Segmented
                  className="feed-create-type-switch"
                  block
                  options={[
                    { label: "Mua bán", value: 1 },
                    { label: "Cho thuê", value: 2 },
                  ]}
                  value={transTypeWatch}
                  onChange={(val) => {
                    form.setFieldValue(["Property", "TransType"], val);
                  }}
                />
              </Col>
              <Col span={24}>
                <FirstCard form={form} />
              </Col>
              {Number(propTypeWatch) !== 3 && (
                <Col span={24}>
                  <MyCard title="2. Đặc điểm bất động sản">
                    <Row gutter={12}>
                      <Col xs={12} lg={8} xl={6}>
                        <Form.Item label="Số phòng" name={["Property", "Bedroom"]}>
                          <LucideInputNumber />
                        </Form.Item>
                      </Col>
                      <Col xs={12} lg={8} xl={6}>
                        <Form.Item label="Số toilet" name={["Property", "Bathroom"]}>
                          <LucideInputNumber />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Hướng nhà" name={["Property", "Direction"]}>
                          <DirectionSelect />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Tiện ích" name={["Property", "Utils"]}>
                          <UtilitySelect mode="multiple" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Nội thất" name={["Property", "Furniture"]}>
                          <FurnitureSelect />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Tình trạng BĐS" name={["Property", "StatusUsage"]}>
                          <StatusUsageSelect />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Đặc điểm nổi bật" name={["Property", "LocationFeatures"]}>
                          <LocationFeatureGroupSelect group="highlight" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8} xl={6}>
                        <Form.Item label="Trang thiết bị" name={["Property", "Equipments"]}>
                          <EquipmentSelect mode="multiple" />
                        </Form.Item>
                      </Col>
                    </Row>
                  </MyCard>
                </Col>
              )}
              <Col span={24}>
                <SecondCard form={form} />
              </Col>
              <Col span={24}>
                <MyCard
                  title={
                    Number(propTypeWatch) === 3
                      ? "3. Tiêu đề & Nội dung tin đăng"
                      : "4. Tiêu đề & Nội dung tin đăng"
                  }
                >
                  <Col xs={24}>
                    <Form.Item
                      label="Tiêu đề"
                      name="Title"
                      rules={[{ required: true }]}
                    >
                      <TextArea
                        showCount={{
                          formatter: ({ count, maxLength }) =>
                            `${count} / ${maxLength} kí tự`,
                        }}
                        maxLength={100}
                        minLength={30}
                        placeholder={appConst.DATA_FEED_FAKE.Title}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24}>
                    <Form.Item
                      label="Nội dung"
                      name="Content"
                      rules={[{ required: true }]}
                    >
                      <TextArea
                        showCount={{
                          formatter: ({ count, maxLength }) =>
                            `${count} / ${maxLength} kí tự`,
                        }}
                        maxLength={2000}
                        minLength={100}
                        rows={5}
                        placeholder={appConst.DATA_FEED_FAKE.Content}
                      />
                    </Form.Item>
                  </Col>
                </MyCard>
              </Col>
              <Col span={24}>
                <MyCard
                  title={
                    Number(propTypeWatch) === 3
                      ? "4. Bản đồ vị trí"
                      : "5. Bản đồ vị trí"
                  }
                >
                  <div className="feed-create-map-heading">
                    <Typography.Text>Vị trí bất động sản</Typography.Text>
                    {latWatch && lngWatch ? (
                      <Tag color="success">{`${latWatch}, ${lngWatch}`}</Tag>
                    ) : (
                      <Tag>Chưa có thông tin</Tag>
                    )}
                  </div>
                  <Form.Item name="GeoItem">
                    <BaseMap
                      position={
                        latWatch && lngWatch
                          ? { lat: latWatch, lng: lngWatch }
                          : undefined
                      }
                      onPositionChange={({ lat, lng }) => {
                        form.setFieldValue(["Property", "Lat"], lat);
                        form.setFieldValue(["Property", "Lng"], lng);
                      }}
                      searchItem={
                        <GoongSearch
                          handleSearch={(item) => {
                            form.setFieldValue(
                              ["Property", "PlaceId"],
                              item.place_id
                            );
                            form.setFieldValue(
                              ["Property", "Lng"],
                              item.geometry.location.lng
                            );
                            form.setFieldValue(
                              ["Property", "Lat"],
                              item.geometry.location.lat
                            );
                          }}
                        />
                      }
                    />
                  </Form.Item>
                </MyCard>
              </Col>
            </Row>
          </Card>
        </Col>
        <Col lg={8}>
          <Card
            className="feed-create-images-card"
            title={
              Number(propTypeWatch) === 3
                ? "5. Hình ảnh (3 - 15 ảnh)"
                : "6. Hình ảnh (3 - 15 ảnh)"
            }
            extra={
              model?.Property?.RefPropId && (
                <>
                  <Button
                    type="primary"
                    onClick={() => setShowPropImages(true)}
                    icon={<ImageIcon className="size-4" />}
                  >
                    Chọn
                  </Button>
                  <LucideModal
                    maskClosable
                    onCancel={() => setShowPropImages(false)}
                    open={showPropImages}
                    title="Chọn hình ảnh"
                    width={900}
                    footer={null}
                  >
                    <Space wrap align="center">
                      {propImages.map((e) => (
                        <Card
                          key={e.Id}
                          style={{ width: 150 }}
                          cover={
                            <Image
                              src={e.Path}
                              alt={e.Path}
                              height={120}
                              preview={false}
                            />
                          }
                        >
                          <Space align="start">
                            <Checkbox
                              className="feed-prop-image-check"
                              checked={selectedImages.some((x) => x.uid === e.Id.toString())}
                              onChange={(i) =>
                                handleSelectImages(
                                  e.Id.toString(),
                                  i.target.checked
                                )
                              }
                            />
                            <Space direction="vertical" size="small">
                              <Typography.Text strong>
                                {e.CreatedBy}
                              </Typography.Text>
                              <Typography.Text type="secondary">
                                {FormatDate(e.CreatedDate)}
                              </Typography.Text>
                            </Space>
                          </Space>
                        </Card>
                      ))}
                    </Space>
                  </LucideModal>
                </>
              )
            }
          >
            <Col xs={24}>
              <Form.Item
                label="Hình ảnh"
                name={["Property", "Images"]}
                valuePropName="fileList"
                getValueFromEvent={(e: any) => {
                  if (Array.isArray(e)) {
                    return e;
                  }
                  return e?.fileList;
                }}
                rules={[
                  {
                    required: true,
                    message: "Vui lòng tải thêm ảnh",
                  },
                  {
                    validator: (_, value) => {
                      if (value && value.length > 2) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("ít nhất 3 ảnh"));
                    },
                  },
                ]}
              >
                <AppUpload
                  multiple
                  maxCount={15}
                  accept="image/*"
                  action={imagesApi.uploadUrl}
                  model={{
                    TableName: ETableName.Feed,
                    watermark: true,
                  }}
                  showUploadList={false}
                  onDelete={(uid) => {
                    const imagesValue = form.getFieldValue([
                      "Property",
                      "Images",
                    ]) as IMyUploadFile[];
                    form.setFieldValue(
                      ["Property", "Images"],
                      imagesValue.filter((x) => x.uid !== uid)
                    );
                  }}
                />
              </Form.Item>
            </Col>
            </Card>
            <Card
              className="feed-create-video-card"
              title={
                Number(propTypeWatch) === 3
                  ? "6. Video (~ khoảng 30s - 40s)"
                  : "7. Video (~ khoảng 30s - 40s)"
              }
            >
            <Col xs={24}>
                <Form.Item
                  name={["Property", "Video"]}
                  valuePropName="fileList"
                  getValueFromEvent={(e: any) => {
                    if (Array.isArray(e)) {
                      return e;
                    }
                    return e?.fileList;
                  }}
                  extra="~ khoảng 30s - 40s"
                >
                  <VideoUpload
                    maxCount={1}
                    accept="video/*"
                    action={imagesApi.uploadVideoUrl}
                    model={{
                      TableName: ETableName.Feed,
                    }}
                    showUploadList={false}
                    onDelete={(uid) => {
                      const values = form.getFieldValue([
                        "Property",
                        "Video",
                      ]) as IMyUploadFile[];
                      form.setFieldValue(
                        ["Property", "Video"],
                        values.filter((x) => x.uid !== uid)
                      );
                    }}
                  />
                </Form.Item>
              </Col>
            </Card>
            <Card
              className="feed-create-contact-card"
              title={
                Number(propTypeWatch) === 3
                  ? "7. Điện thoại liên hệ"
                  : "8. Điện thoại liên hệ"
              }
            >
              <Form.Item
                label="SĐT hiển thị"
                name="IsCompanyPhone"
                rules={[{ required: true }]}
                initialValue={!!session?.user.CompanyPhone}
              >
                <Radio.Group>
                  <Radio value disabled={!session?.user.CompanyPhone}>{`${
                    session?.user.CompanyPhone ?? appConst.TEXT_DEFAULT
                  } (công ty)`}</Radio>
                  <Radio value={false}>
                    {`${session?.user.Phone} (cá nhân)`}
                  </Radio>
                </Radio.Group>
              </Form.Item>
            </Card>
            <Card
              className="feed-create-pricing-card"
              title={
                Number(propTypeWatch) === 3
                  ? "8. Chi phí đăng tin"
                  : "9. Chi phí đăng tin"
              }
            >
            <Row gutter={12}>
              <Col xs={12}>
                <Form.Item
                  label="Loại tin"
                  name="FeedPricingId"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn loại tin",
                    },
                  ]}
                >
                  <FeedPricingSelect />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item
                  className="feed-create-days-item"
                  label="Số ngày đăng"
                  name="Days"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn số ngày đăng tin",
                    },
                  ]}
                >
                  <LucideSelect
                    placeholder="Chọn"
                    allowClear
                    options={appConst.ARR_DAYS_FEED.map((e) => ({
                      label: `${e} Ngày`,
                      value: e.toString(),
                    }))}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Row
                  className="feed-create-cost-row"
                  justify="space-between"
                >
                  <Col>
                    <Typography.Text>Chi phí:</Typography.Text>
                  </Col>
                  <Col>
                    <Typography.Text>0 vnđ</Typography.Text>
                  </Col>
                </Row>
              </Col>
              <Divider />
              <Col xs={12}>
                <Form.Item
                  label="Ngày bắt đầu"
                  name="StartDate"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn Ngày bắt đầu",
                    },
                  ]}
                >
                  <LucideDatePicker
                    disabledDate={DisabledDate}
                    placeholder="Chọn"
                    format={["DD/MM/YYYY", "DD/MM/YY"]}
                  />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item label="Số lần đăng lại" name="AutoRenew">
                  <LucideInputNumber style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Form.Item
                  label="Hẹn giờ đăng"
                  name="PublishAt"
                  tooltip="Duyệt xong, tin chỉ hiện trên website từ giờ này. Để trống = hiện ngay khi duyệt."
                >
                  <LucideDatePicker
                    showTime={{ format: "HH:mm" }}
                    format="DD/MM/YYYY HH:mm"
                    placeholder="Đăng ngay khi duyệt"
                    disabledDate={(d) => d.isBefore(dayjs(), "day")}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="Tổng tiền" name="TotalPrice">
                  <LucideInputNumber
                    className="feed-create-total-price"
                    variant="borderless"
                    readOnly
                    formatter={FormatNumber}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>
          <LucideAlert
            message={
              "Toàn bộ thông tin liên quan đến tin đăng do người đăng cung cấp và chịu trách nhiệm về tính chính xác, trung thực trên nội dung, hình ảnh, video. C.C.House không đảm bảo và không chịu trách nhiệm về bất kỳ nội dung nào tới tin đăng này."
            }
            type="warning"
            style={{ marginBlock: 10 }}
          />
        </Col>
      </Row>
      {!state.openPreview && (
        <BottomFixed>
          <Space>
            {(model?.Id ?? 0) > 0 && (
              <Tag color={tagColor(model?.StatusName)}>{model?.StatusName}</Tag>
            )}
            <Button
              className="feed-create-preview-button"
              icon={<Eye size={16} />}
              size="large"
              onClick={async () => {
                try {
                  await form.validateFields();
                } catch (error) {
                  if (isValidateErrorEntity(error)) return;
                  throw error;
                }

                const data = form.getFieldsValue();
                const request = normalizeFeedRequest(data);
                const previewVideo = typeof data.Property.Video === "string"
                  ? data.Property.Video
                  : fileServices.processFiles(data.Property.Video || [])[0] || "";
                const property = request.Property;
                const fullPrice = Number(property.FullPrice) || 0;
                const paymentMethod =
                  Number(property.PaymentMethod) ||
                  (fullPrice >= 1_000_000_000 ? 1 : 2);
                const price =
                  paymentMethod === 3 || paymentMethod === 4
                    ? fullPrice
                    : fullPrice >= 1_000_000_000
                      ? fullPrice / 1_000_000_000
                      : fullPrice / 1_000_000;
                const area = Number(property.Area) || 1;
                const pricePerSquareMeter = fullPrice / area;
                const pricePerSquareMethod =
                  paymentMethod === 4
                    ? paymentMethod
                    : pricePerSquareMeter >= 1_000_000_000
                      ? 1
                      : 2;
                const enumName = (options: { Value: number; Name: string }[], value?: number) =>
                  options.find((option) => option.Value === Number(value))?.Name;
                const propertyStatus =
                  enumName(enumList.StatusUsage, Number(property.StatusUsage)) ??
                  property.StatusName ??
                  "";
                const previewItem: IFeedResponse = {
                  ...request,
                  ViewCount: data.ViewCount ?? 0,
                  ExpiredDate:
                    data.ExpiredDate ??
                    (data.StartDate && Number(data.Days) > 0
                      ? dayjs(data.StartDate).add(Number(data.Days), "day")
                      : undefined),
                  Status: data.Status ?? 0,
                  StatusName: data.StatusName || "Nháp",
                  ReasonDeny: data.ReasonDeny ?? "",
                  FeedPricingTitle: data.FeedPricingTitle,
                  Author: data.Author,
                  Property: {
                    ...property,
                    Price: Number(property.Price) || price,
                    FullPrice: fullPrice,
                    PaymentMethod: paymentMethod,
                    PropTypeName:
                      property.PropTypeName ||
                      propType.find(
                        (item) => item.Id === Number(property.PropTypeId),
                      )?.Name ||
                      "",
                    PaymentMethodName:
                      enumName(enumList.PaymentMethod, paymentMethod) ??
                      (paymentMethod === 1
                        ? "Tỷ"
                        : paymentMethod === 4
                          ? "USD"
                          : "Triệu"),
                    TransTypeName:
                      property.TransTypeName ||
                      (Number(property.TransType) === 2 ? "Cho thuê" : "Mua bán"),
                    LocationName:
                      property.LocationName ||
                      enumName(enumList.Location, Number(property.Location)) ||
                      "",
                    DirectionName:
                      property.DirectionName ||
                      enumName(enumList.Direction, Number(property.Direction)) ||
                      "",
                    StatusName: propertyStatus,
                    DisplayPrice:
                      property.HiddenPrice || fullPrice <= 0
                        ? "Thoả thuận"
                        : ConvertToDisplayPrice(fullPrice, paymentMethod),
                    PricePerSquareMeter:
                      property.HiddenPrice || fullPrice <= 0
                        ? "Thoả thuận"
                        : `~ ${ConvertToDisplayPrice(pricePerSquareMeter, pricePerSquareMethod)}/m2`,
                    DisplayStructures: property.DisplayStructures ?? [],
                    DisplayUtilities: property.DisplayUtilities ?? [],
                    DisplayEquipments: property.DisplayEquipments ?? [],
                    DisplayLaws: property.DisplayLaws ?? [],
                    Images: data.Property.Images,
                    Video: previewVideo,
                  },
                };
                setState({
                  ...state,
                  openPreview: true,
                  previewItem,
                });
              }}
            >
              Xem trước
            </Button>
            {(model?.Id ?? 0) > 0 &&
              ([2, 3].includes(model?.Status ?? 0) ? (
                <Button
                  type="primary"
                  size="large"
                  disabled={
                    model?.IsEditLocked ||
                    !model?.Author?.IsAdmin ||
                    model?.Author?.Id !== session?.user.Id
                  }
                  onClick={() => {
                    LucideModal.confirm({
                      title: 'Vui lòng chọn lại "Ngày bắt đầu"',
                      content: (
                        <LucideDatePicker
                          onChange={(val) =>
                            form.setFieldValue("StartDate", val)
                          }
                          disabledDate={DisabledDate}
                          placeholder="Chọn"
                          format={["DD/MM/YYYY", "DD/MM/YY"]}
                        />
                      ),
                      onOk: form.submit,
                    });
                  }}
                >
                  Đăng lại tin
                </Button>
              ) : (
                <Button
                  type="primary"
                  size="large"
                  disabled={
                    model?.IsEditLocked ||
                    !model?.Author?.IsAdmin ||
                    model?.Author?.Id !== session?.user.Id
                  }
                  onClick={form.submit}
                  loading={isSubmit}
                >
                  Cập nhật
                </Button>
              ))}
          </Space>
        </BottomFixed>
      )}

      </Form>
      </main>
    </ConfigProvider>
  );
};

export default AddEditForm;
