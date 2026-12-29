import { Button, Checkbox, Form, Input, InputNumber, message, Switch } from "antd";
import { MapPinnedIcon, Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";

import "@/lib/components/admin/property/form/propAddEdit/property-editor.css";
import "./project-form.css";
import AppUpload from "@/lib/components/shared/components/app-upload";
import VideoUpload from "@/lib/components/shared/components/video-upload";
import EmblededGoong from "@/lib/components/shared/EmblededGoong";
import SelectBase from "@/lib/components/shared/MySelect/base/SelectBase";
import { LocationSelect } from "@/lib/components/shared/MySelect/LocationSelect";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { PropTypeSelect } from "@/lib/components/shared/MySelect/Property/PropTypeSelect";
import { UtilitySelect } from "@/lib/components/shared/MySelect/UtilitySelect";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETableName } from "@/lib/core/enum";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { requiredMarkAfter } from "@/lib/pages/config/role/requiredMark";
import apartmentApi from "@/services/api/apartment/apartmentApi";
import { apartmentStatuses, type IApartmentRequest, type IApartmentResponse } from "@/services/api/apartment/IApartment";
import imagesApi from "@/services/api/imagesApi";
import { fileServices } from "@/services/api/services/fileServices";
import GeocodeModal from "../../property/modal/geocode";
import { PROPERTY_EDITOR_SELECT_PROPS } from "../../property/form/propAddEdit/select-props";
import AddressFields from "./address-fields";
import InvestorField from "./investor-field";

const maxImages = 20;
const maxVideos = 3;
const hiddenFields = ["Id", "PlaceId", "Lng", "Lat", "IsNewAddress"];
const oldAddressFields = ["OldProvinceId", "OldDistrictId", "OldWardId", "OldStreetId", "OldAddressNumber", "OldSubAddress"];
const fileList = (event: IMyUploadFile[] | { fileList: IMyUploadFile[] }) => (Array.isArray(event) ? event : event?.fileList);

const toFormValues = (model: IApartmentResponse) => ({
  ...model,
  Images: fileServices.mapFromString(model.Images),
  LawImages: fileServices.mapFromString(model.LawImages),
  Video: fileServices.mapFromString((model.Video as string) || undefined),
});

const ApartmentForm = ({ model }: { model?: IApartmentResponse }) => {
  const router = useRouter();
  const [form] = Form.useForm<IApartmentRequest>();
  const [saving, setSaving] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [isNew, setIsNew] = useState(Boolean(model?.IsNewAddress));
  const [hasOldAddress, setHasOldAddress] = useState(Boolean(model?.OldWardId));
  const [mapAddress, setMapAddress] = useState<IApartmentRequest>();
  const images = Form.useWatch("Images", form);

  const removeFile = (name: "Images" | "LawImages" | "Video") => (uid: string) =>
    form.setFieldValue(name, ((form.getFieldValue(name) ?? []) as IMyUploadFile[]).filter((file) => file.uid !== uid));

  const onFinish = async () => {
    const values = form.getFieldsValue(true);
    const files = { Images: values.Images ?? [], LawImages: values.LawImages ?? [], Video: values.Video ?? [] };
    const all = Object.values(files).flat() as IMyUploadFile[];
    // processFiles trả danh sách rỗng khi có tệp lỗi: chặn trước để không xoá nhầm ảnh đã lưu.
    if (all.length > 0 && !fileServices.areFilesUploaded(all)) {
      message.warning("Có tệp chưa tải xong hoặc bị lỗi. Vui lòng đợi hoặc xoá tệp lỗi rồi lưu lại.");
      return;
    }

    setSaving(true);
    try {
      const data: IApartmentRequest = {
        ...values,
        Area: values.Area ?? 0,
        Images: fileServices.processFiles(files.Images),
        LawImages: fileServices.processFiles(files.LawImages),
        Video: fileServices.processFiles(files.Video as IMyUploadFile[]).join("|"),
      };
      if (model?.Id) {
        await apartmentApi.update(data);
        router.push(`${AppRoutes.apartment.url}/${model.Id}`);
      } else {
        await apartmentApi.add(data);
        router.push(AppRoutes.apartment.url);
      }
    } catch {
      // axios đã báo lỗi; giữ nguyên form để sửa rồi lưu lại.
    } finally {
      setSaving(false);
    }
  };

  const section = (id: string, title: string, content: ReactNode, className = "") => {
    const expanded = !collapsed.includes(id);
    const Icon = expanded ? Minus : Plus;
    return (
      <section id={id} className={className}>
        <h2>
          <button
            type="button"
            className="property-editor__section-toggle"
            aria-expanded={expanded}
            aria-controls={`${id}-content`}
            onClick={() => setCollapsed(expanded ? [...collapsed, id] : collapsed.filter((item) => item !== id))}
          >
            {title}
            <Icon size={24} aria-hidden="true" />
          </button>
        </h2>
        <div id={`${id}-content`} className="property-editor__section-content" hidden={!expanded}>{content}</div>
      </section>
    );
  };

  return (
    <Form
      form={form}
      layout="vertical"
      autoComplete="off"
      disabled={saving}
      requiredMark={requiredMarkAfter}
      initialValues={model ? toFormValues(model) : { ProvinceId: 1, IsNewAddress: false, IsOneWay: false }}
      onFinish={onFinish}
      onFinishFailed={(error) => {
        // Ô lỗi nằm trong mục đang thu gọn thì người dùng không thấy.
        setCollapsed([]);
        globalHandleFailed(form)(error);
      }}
      className="project-form"
    >
      {hiddenFields.map((name) => (
        <Form.Item key={name} name={name} hidden>
          <Input />
        </Form.Item>
      ))}

        {section("project-overview", "1. Tổng quan dự án", <>
          <Form.Item label="Tên dự án" name="Name" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên dự án." }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Mô tả dự án" name="Description" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập mô tả dự án." }]}>
            <Input.TextArea rows={5} placeholder=" " maxLength={2000} showCount={{ formatter: ({ count }) => `${count}/2000 kí tự` }} />
          </Form.Item>

          <div className="project-switch">
            <Switch
              checked={isNew}
              aria-label="Nhập từ địa chỉ sau sáp nhập"
              onChange={(checked) => {
                setIsNew(checked);
                // Phường / đường trước và sau sáp nhập là hai danh mục khác nhau.
                form.setFieldsValue({ IsNewAddress: checked, DistrictId: undefined, WardId: undefined, StreetId: undefined });
              }}
            />
            Nhập từ địa chỉ sau sáp nhập
          </div>
          <div className={`project-row project-row--address ${isNew ? "project-row--merged" : ""}`}>
            <AddressFields isNew={isNew} />
            <Button
              className="property-editor__map-button"
              icon={<MapPinnedIcon size={18} />}
              aria-label="Xác nhận vị trí trên bản đồ"
              title="Xác nhận vị trí trên bản đồ"
              onClick={() => setMapAddress(form.getFieldsValue(true))}
            />
          </div>
          {hasOldAddress ? (
            <div className="project-row project-row--address project-row--old">
              <AddressFields prefix="Old" />
              <Button
                icon={<X size={18} />}
                aria-label="Bỏ địa chỉ cũ"
                title="Bỏ địa chỉ cũ"
                onClick={() => {
                  form.setFieldsValue(Object.fromEntries(oldAddressFields.map((name) => [name, null])));
                  setHasOldAddress(false);
                }}
              />
            </div>
          ) : (
            <Button
              className="project-add-old"
              icon={<Plus size={16} />}
              onClick={() => {
                form.setFieldsValue({ OldProvinceId: form.getFieldValue("ProvinceId") });
                setHasOldAddress(true);
              }}
            >
              Thêm địa chỉ cũ
            </Button>
          )}
        </>)}

        {section("project-details", "2. Thông tin chi tiết", <div className="project-row project-row--details">
          <div className="project-location">
            <Form.Item label="Vị trí" name="Location" rules={[{ required: true, message: "Vui lòng chọn vị trí." }]}>
              <LocationSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
            </Form.Item>
            <Form.Item name="IsOneWay" valuePropName="checked">
              <Checkbox>1 chiều</Checkbox>
            </Form.Item>
          </div>
          <Form.Item label="Loại hình" name="Types" rules={[{ required: true, message: "Vui lòng chọn loại hình." }]}>
            <PropTypeSelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
          </Form.Item>
          <Form.Item label="Tổng DTTT (m²)" name="Area">
            <InputNumber min={0} controls={false} className="w-full" />
          </Form.Item>
          <Form.Item label="Tiện ích" name="Utilities">
            <UtilitySelect {...PROPERTY_EDITOR_SELECT_PROPS} mode="multiple" />
          </Form.Item>
          <Form.Item label="Quy mô" name="Dimension" className="project-span">
            <Input />
          </Form.Item>
          <Form.Item label="Pháp lý" name="Law">
            <LawSelect {...PROPERTY_EDITOR_SELECT_PROPS} onlyMain />
          </Form.Item>
          <Form.Item label="Chủ đầu tư" name="InvestorContacts" rules={[{ required: true, message: "Vui lòng thêm chủ đầu tư." }]}>
            <InvestorField />
          </Form.Item>
          <Form.Item label="Tình trạng" name="Status">
            <SelectBase {...PROPERTY_EDITOR_SELECT_PROPS} showSearch={false} options={apartmentStatuses} />
          </Form.Item>
        </div>)}

        <div className="project-media">
          {section("project-images", `3. Hình ảnh / tài liệu (${images?.length ?? 0}/${maxImages})`, <>
            <div className="property-editor__media-note"><strong>Lưu ý:</strong><ul>
              <li>Số lượng hình ảnh / tài liệu tối đa {maxImages} tệp</li>
              <li>Hình ảnh phải rõ, thấy được thông số của căn nhà và không dính logo của công ty khác</li>
            </ul></div>
            <Form.Item name="Images" valuePropName="fileList" getValueFromEvent={fileList}>
              <AppUpload
                buttonText="Thêm ảnh"
                buttonIcon={<Image src="/images/property-editor/upload-image.svg" width={24} height={24} alt="" />}
                multiple
                maxCount={maxImages}
                accept="image/*"
                action={imagesApi.uploadUrl}
                model={{ TableName: ETableName.Apartment, resize: false, watermark: true }}
                showUploadList={false}
                onDelete={removeFile("Images")}
              />
            </Form.Item>
            {Boolean(model?.LawImages?.length) && <>
              <strong>Ảnh pháp lý đã lưu trước đây</strong>
              <Form.Item name="LawImages" valuePropName="fileList" getValueFromEvent={fileList}>
                <AppUpload
                  removeOnly
                  maxCount={1}
                  model={{ TableName: ETableName.Apartment }}
                  showUploadList={false}
                  onDelete={removeFile("LawImages")}
                />
              </Form.Item>
            </>}
          </>, "project-upload")}
          {section("project-video", "4. Video", <>
            <div className="property-editor__media-note"><strong>Lưu ý:</strong><ul>
              <li>Tối đa {maxVideos} video</li>
              <li>Dung lượng mỗi video không vượt quá 20MB</li>
            </ul></div>
            <Form.Item name="Video" valuePropName="fileList" getValueFromEvent={fileList}>
              <VideoUpload
                text="Thêm video"
                buttonIcon={<Image src="/images/property-editor/upload-video.svg" width={24} height={24} alt="" />}
                maxCount={maxVideos}
                accept="video/*"
                action={imagesApi.uploadVideoUrl}
                model={{ TableName: ETableName.Apartment, Resize: false, Watermark: false }}
                showUploadList={false}
                onDelete={removeFile("Video")}
              />
            </Form.Item>
          </>, "project-upload")}
        </div>

        <div className="project-form__footer">
          <Button type="primary" size="large" htmlType="submit" loading={saving}>
            {model ? "Lưu thay đổi" : "Thêm mới"}
          </Button>
        </div>

      <GeocodeModal isModalOpen={Boolean(mapAddress)} handleCancel={() => setMapAddress(undefined)}>
        {mapAddress && (
          <EmblededGoong
            form={form}
            address={mapAddress}
            name={{ placeId: "PlaceId", lng: "Lng", lat: "Lat" }}
            onConfirm={() => setMapAddress(undefined)}
          />
        )}
      </GeocodeModal>
    </Form>
  );
};

export default ApartmentForm;
