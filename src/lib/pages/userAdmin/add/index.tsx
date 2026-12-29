'use client';
import { requiredMarkAfter } from "@/lib/pages/config/role/requiredMark";
import { Button, Collapse, Form, message } from 'antd';
import type { UploadFile } from 'antd/es/upload';
import dayjs from 'dayjs';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import PersonalForm from '@/lib/components/admin/userAdmin/form/personal';
import ResetPasswordButton from '@/lib/components/admin/userAdmin/ResetPasswordButton';
import UserAccessForm from '@/lib/components/admin/userAdmin/form/userAccess';
import { accessPayload, brokerAccess } from '@/lib/components/admin/userAdmin/form/userAccess/broker';
import AppUpload from '@/lib/components/shared/components/app-upload';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import { ETableName } from '@/lib/core/enum';
import './employee-create.css';
import { globalHandleFailed } from '@/lib/core/utils/ant-func';
import { FormatDateSubmit } from '@/lib/core/utils/myFormat';
import { DEFAULT_WORK_TIME } from '@/lib/core/utils/work-time';
import imagesApi from '@/services/api/imagesApi';
import { fileServices } from '@/services/api/services/fileServices';
import type { IUserAdminRequest } from '@/services/api/userAdmin/IUserAdmin';
import userAdminApi from '@/services/api/userAdmin/userAdminApi';
import utilsApi from '@/services/api/utilsApi';

type EmployeeCreateFormValues = IUserAdminRequest & {
  IdentityFrontImage?: UploadFile[];
  IdentityBackImage?: UploadFile[];
};

const PENDING_STATUS = 3;

/** Thêm mới, hoặc chỉnh sửa khi có `id`: bản vẽ hai màn dùng cùng một bố cục. */
const AddUserAdminPage = ({ id }: { id?: string }) => {
  const router = useRouter();
  const isEdit = Boolean(id);
  const [status, setStatus] = useState<number>();
  // Chưa tải xong hồ sơ thì không cho lưu, tránh ghi đè bằng form trống.
  const [ready, setReady] = useState(!id);
  const [expandedSections, setExpandedSections] = useState([
    'employee',
    'contact',
    'access',
    'identity',
    'files',
  ]);
  const [loading, setLoading] = useState(false);
  const [workTime, setWorkTime] = useState(DEFAULT_WORK_TIME);
  const [form] = Form.useForm<EmployeeCreateFormValues>();

  useEffect(() => {
    // Lỗi tải thì giữ giờ mặc định; axiosClient đã báo lỗi.
    utilsApi.getConfig().then(({ data }) => { if (data?.WorkTime) setWorkTime(data.WorkTime); }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const { data } = await userAdminApi.getById(Number(id));
      if (!data) return;
      const [name, domain] = data.Email.split('@');
      const [front, ...back] = fileServices.mapFromString(data.IdentityImages) ?? [];
      form.setFieldsValue({
        ...data,
        Email: name,
        EmailExt: `@${domain}`,
        Avatar: fileServices.mapFromString(data.Avatar),
        Images: fileServices.mapFromString(data.Images),
        IdentityImages: undefined,
        IdentityFrontImage: front ? [front] : [],
        IdentityBackImage: back,
        DateOfBirth: data.DateOfBirth ? dayjs(data.DateOfBirth) : undefined,
        UserAccess: {
          ...data.UserAccess,
          DateStart: data.UserAccess?.DateStart ? dayjs(data.UserAccess.DateStart) : undefined,
        },
      } as never);
      setStatus(data.Status);
      setReady(true);
    };
    void load();
  }, [form, id]);

  const onFinish = async () => {
    try {
      const values = form.getFieldsValue(true);
      const {
        IdentityFrontImage = [],
        IdentityBackImage = [],
        ...requestValues
      } = values;

      const requiredUploads = [
        values.Avatar as UploadFile[] | undefined,
        IdentityFrontImage,
        IdentityBackImage,
        // Khi sửa, hồ sơ công việc được để trống.
        ...(isEdit && !values.Images?.length ? [] : [values.Images as UploadFile[] | undefined]),
      ];
      if (!requiredUploads.every(fileServices.areFilesUploaded)) {
        message.error('Vui lòng đợi tải tất cả tệp bắt buộc lên thành công');
        return;
      }

      setLoading(true);
      if (requestValues.Images) {
        requestValues.Images = fileServices.processFiles(
          requestValues.Images as UploadFile[]
        );
      }

      if (requestValues.Avatar) {
        requestValues.Avatar = fileServices
          .processFiles(requestValues.Avatar as UploadFile[])
          .toString();
      }
      // if (Array.isArray(values.Avatar)) {
      //   values.Avatar = (
      //     await fileServices.uploadFiles(values.Avatar, 'User')
      //   ).toString();
      // }

      const access = requestValues.UserAccess;
      // Giờ làm việc đã lưu là chuỗi, giữ nguyên; chỉ định dạng giá trị chọn từ ô giờ.
      const time = (value: unknown) =>
        typeof value === 'string' ? value : value ? dayjs(value as dayjs.Dayjs).format('HH:mm') : undefined;
      const payload = {
        ...requestValues,
        IdentityImages: fileServices.processFiles([
          ...IdentityFrontImage,
          ...IdentityBackImage,
        ]),
        Email: `${requestValues.Email}${requestValues.EmailExt}`,
        UserAccess: access && {
          // Khi sửa, người không làm môi giới giữ nguyên quận và khung giá đã lưu.
          ...(isEdit ? accessPayload(requestValues.Position, undefined, access) : { ...access, ...brokerAccess(requestValues.Position, access) }),
          WardIds: access.WardIds ?? [],
          Locations: access.Locations ?? [],
          BlockProperty: access.BlockProperty ?? false,
          // Nhân viên mới nhận giờ cố định; thiếu giờ thì backend coi là luôn ngoài giờ và chỉ cho xem tin của mình.
          TimeFrom: time(access.TimeFrom) ?? (isEdit ? undefined : `${workTime.MorningFrom}:00`),
          TimeTo: time(access.TimeTo) ?? (isEdit ? undefined : `${workTime.AfternoonTo}:00`),
          WorkWeekend: access.WorkWeekend ?? [],
          ...(isEdit && { DateStart: FormatDateSubmit(access.DateStart?.toString()) }),
        },
      } as IUserAdminRequest;

      if (isEdit) {
        payload.DateOfBirth = FormatDateSubmit(requestValues.DateOfBirth?.toString()) as never;
        await userAdminApi[status === PENDING_STATUS ? 'active' : 'update'](payload as never);
      } else {
        await userAdminApi.add(payload);
      }

      router.replace(AppRoutes.userAdmin.url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-create-page">
      <header className="employee-create-heading">
        <h1>
          <Button
            type="text"
            icon={<ArrowLeft size={24} />}
            aria-label="Quay lại"
            onClick={() => router.back()}
          />
          Thông tin cá nhân
        </h1>
        <div>
          Quản lý nhân sự <span>/</span> {isEdit ? 'Chỉnh sửa Thông tin cá nhân' : 'Thêm nhân viên mới'}
        </div>
      </header>
      <Form
        name="employee-create"
        className="employee-create-form"
        onFinish={onFinish}
        onFinishFailed={(error) => {
          setExpandedSections([
            'employee',
            'contact',
            'access',
            'identity',
            'files',
          ]);
          requestAnimationFrame(() => globalHandleFailed(form)(error));
        }}
        autoComplete="off"
        form={form}
        initialValues={{ EmailExt: '@cchouse.vn', Sex: 1 }}
        layout="vertical"
        requiredMark={requiredMarkAfter}
        disabled={loading || !ready}
      >
        {isEdit && (
          <Form.Item name="Id" hidden>
            <input type="hidden" />
          </Form.Item>
        )}
        <Collapse
          className="employee-create-sections"
          activeKey={expandedSections}
          onChange={(keys) =>
            setExpandedSections(typeof keys === 'string' ? [keys] : keys)
          }
          expandIconPosition="end"
          expandIcon={({ isActive }) =>
            isActive ? <Minus size={24} /> : <Plus size={24} />
          }
          ghost
          items={[
            {
              key: 'employee',
              label: '1. Thông tin nhân viên',
              forceRender: true,
              children: (
                <PersonalForm
                  form={form}
                  hideAvatar={false}
                  section="employee"
                  isEdit={isEdit}
                />
              ),
            },
            {
              key: 'contact',
              label: '2. Thông tin liên hệ',
              forceRender: true,
              children: (
                <PersonalForm
                  form={form}
                  hideAvatar={false}
                  section="contact"
                />
              ),
            },
            {
              key: 'access',
              label: '3. Thông tin hoạt động / Quyền lợi',
              forceRender: true,
              children: <UserAccessForm form={form} isCreatePage isEdit={isEdit} workTime={workTime} />,
            },
            {
              key: 'identity',
              label: '4. CCCD / Hộ chiếu',
              forceRender: true,
              children: (
                <PersonalForm
                  form={form}
                  hideAvatar={false}
                  section="identity"
                />
              ),
            },
            {
              key: 'files',
              label: '5. Hồ sơ công việc',
              forceRender: true,
              children: (
                <>
                  <Form.Item
                    label="Bằng cấp, Chứng chỉ hành nghề, Đơn xin việc, CV,..."
                    name="Images"
                    valuePropName="fileList"
                    getValueFromEvent={(event) =>
                      Array.isArray(event) ? event : event?.fileList
                    }
                    rules={isEdit ? [] : [
                      {
                        required: true,
                        type: 'array',
                        min: 1,
                        message: 'Vui lòng tải hồ sơ công việc',
                      },
                    ]}
                  >
                    <AppUpload
                      removeOnly
                      buttonText="Thêm ảnh"
                      buttonIcon={
                        <Image
                          src="/images/employee-editor/upload-image.svg"
                          width={24}
                          height={24}
                          alt=""
                        />
                      }
                      multiple
                      maxCount={10}
                      accept="image/*"
                      action={imagesApi.uploadUrl}
                      model={{
                        TableName: ETableName.UserPaper,
                        resize: false,
                        watermark: false,
                      }}
                      showUploadList={false}
                      onDelete={(uid) =>
                        form.setFieldValue(
                          'Images',
                          (form.getFieldValue('Images') ?? []).filter(
                            (file: UploadFile) => file.uid !== uid
                          )
                        )
                      }
                    />
                  </Form.Item>
                </>
              ),
            },
          ]}
        />
        <div className="employee-create-actions">
          {isEdit && status !== undefined && status !== PENDING_STATUS && <ResetPasswordButton userId={Number(id)} />}
          <Button
            type="primary"
            size="large"
            loading={loading}
            htmlType="submit"
          >
            {!isEdit ? 'Thêm mới' : status === PENDING_STATUS ? 'Kích hoạt' : 'Cập nhật'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default AddUserAdminPage;
