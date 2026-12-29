import {
  Select as LucideSelect,
  DatePicker as LucideDatePicker,
} from '@/lib/components/antd-lucide';
import { AddressPickerInput } from './AddressPickerInput';
import { Col, Form, FormInstance, Input, Radio, Row, UploadFile } from 'antd';
import dayjs from 'dayjs';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import AppUpload from '@/lib/components/shared/components/app-upload';

import { PhoneNumber } from '@/lib/components/shared/MyFormItem/PhoneNumber';
import { LiteracySelect } from '@/lib/components/shared/MySelect/UserAdmin/LiteracySelect';
import { SimSelect } from '@/lib/components/shared/MySelect/SimSelect';
import { ETableName } from '@/lib/core/enum';
import { IMyUploadFile } from '@/lib/interfaces/custom/IMyUploadFile';
import { useAdminContext } from '@/lib/stored';
import imagesApi from '@/services/api/imagesApi';
import { fileServices } from '@/services/api/services/fileServices';

type Props = {
  form: FormInstance;
  hideAvatar: boolean;
  isEdit?: boolean;
  section?: 'all' | 'employee' | 'contact' | 'identity' | 'benefits';
};
const { Option } = LucideSelect;

const colResponsive = {
  xl: 6,
  lg: 12,
  xs: 24,
};

const PersonalForm = ({ form, hideAvatar, section = 'all', isEdit = false }: Props) => {
  const { enumList } = useAdminContext();
  const sex = enumList.Sex;

  const [qrDone, setQrDone] = useState(false);
  const modelId = Form.useWatch('Id', form);
  const identityFrontImageWatch = Form.useWatch('IdentityFrontImage', form);
  const identityImagesWatch = Form.useWatch('IdentityImages', form);
  const identitiesWatch =
    section === 'identity' ? identityFrontImageWatch : identityImagesWatch;

  // eslint-disable-next-line sonarjs/cognitive-complexity
  useEffect(() => {
    const handleReadQR = async () => {
      if (
        (section === 'all' || section === 'identity') &&
        identitiesWatch &&
        !qrDone
      ) {
        const data: UploadFile[] = identitiesWatch;
        if (data.length > 0 && data[0]) {
          try {
            const qrData = await fileServices.readQR(data[0].originFileObj);
            if (qrData) {
              const temp = qrData.split('|');
              if (temp.length > 0) {
                form.setFieldValue('Name', temp[2]);
                form.setFieldValue(
                  'Sex',
                  temp[4].toLocaleLowerCase() === 'nam' ? 1 : 2
                );
                form.setFieldValue('Address', temp[5]);
                form.setFieldValue('TempAddress', temp[5]);
                form.setFieldValue('DateOfBirth', dayjs(temp[3], 'DDMMYYYY'));
              }
              setQrDone(true);
              console.log(temp);
            }
          } catch (e) {
            console.log(e);
          }
        }
      }
    };
    handleReadQR();
  }, [form, identitiesWatch, qrDone, section]);

  return (
    <Row
      gutter={12}
      className={section === 'all' ? undefined : `employee-personal-${section}`}
    >
      {(section === 'all' || section === 'employee') && (
        <Col
          className="employee-field-avatar employee-field-employee"
          hidden={hideAvatar}
          lg={8}
          xl={8}
          xs={24}
        >
          <Form.Item
            label="Ảnh đại diện"
            name={'Avatar'}
            valuePropName="fileList"
            getValueFromEvent={(e: any) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e?.fileList;
            }}
            rules={[{ required: true, message: 'Vui lòng thêm ảnh đại diện' }]}
          >
            <AppUpload
              removeOnly={section !== 'all'}
              buttonText={section === 'all' ? undefined : 'Thêm ảnh'}
              buttonIcon={
                section === 'all' ? undefined : (
                  <Image
                    src="/images/employee-editor/upload-image.svg"
                    width={24}
                    height={24}
                    alt=""
                  />
                )
              }
              multiple
              maxCount={1}
              accept="image/*"
              action={imagesApi.uploadUrl}
              model={{
                TableName: ETableName.User,
                resize: false,
                watermark: false,
              }}
              showUploadList={false}
              onDelete={(uid) => {
                const imagesValue = form.getFieldValue(
                  'Avatar'
                ) as IMyUploadFile[];
                form.setFieldValue(
                  'Avatar',
                  imagesValue.filter((x) => x.uid !== uid)
                );
              }}
            />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'identity') &&
        (section === 'identity' ? (
          <>
            <Col className="employee-field-identity-side" xs={12}>
              <Form.Item
                label="CCCD mặt trước"
                name="IdentityFrontImage"
                valuePropName="fileList"
                getValueFromEvent={(e: any) =>
                  Array.isArray(e) ? e : e?.fileList
                }
                rules={[
                  {
                    required: true,
                    message: 'Vui lòng thêm ảnh CCCD mặt trước',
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
                  maxCount={1}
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
                      'IdentityFrontImage',
                      (form.getFieldValue('IdentityFrontImage') ?? []).filter(
                        (file: UploadFile) => file.uid !== uid
                      )
                    )
                  }
                />
              </Form.Item>
            </Col>
            <Col className="employee-field-identity-side" xs={12}>
              <Form.Item
                label="CCCD mặt sau"
                name="IdentityBackImage"
                valuePropName="fileList"
                getValueFromEvent={(e: any) =>
                  Array.isArray(e) ? e : e?.fileList
                }
                rules={[
                  {
                    required: true,
                    message: 'Vui lòng thêm ảnh CCCD mặt sau',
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
                  maxCount={1}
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
                      'IdentityBackImage',
                      (form.getFieldValue('IdentityBackImage') ?? []).filter(
                        (file: UploadFile) => file.uid !== uid
                      )
                    )
                  }
                />
              </Form.Item>
            </Col>
          </>
        ) : (
          <Col
            className="employee-field-identityimages employee-field-identity"
            hidden={hideAvatar}
            lg={16}
            xl={16}
            xs={24}
          >
            <Form.Item
              label="CMND/CCCD"
              name={'IdentityImages'}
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
                  message: 'Vui lòng thêm ảnh CMND/CCCD (2 ảnh)',
                },
                {
                  validator: (_, value) => {
                    if (value && value.length > 1) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error('Vui lòng thêm ảnh CMND/CCCD (2 ảnh)')
                    );
                  },
                },
              ]}
            >
              <AppUpload
                removeOnly={section !== 'all'}
                buttonText={section === 'all' ? undefined : 'Thêm ảnh'}
                buttonIcon={
                  section === 'all' ? undefined : (
                    <Image
                      src="/images/employee-editor/upload-image.svg"
                      width={24}
                      height={24}
                      alt=""
                    />
                  )
                }
                multiple
                maxCount={2}
                accept="image/*"
                action={imagesApi.uploadUrl}
                model={{
                  TableName: ETableName.UserPaper,
                  resize: false,
                  watermark: false,
                }}
                showUploadList={false}
                onDelete={(uid) => {
                  const imagesValue = form.getFieldValue(
                    'IdentityImages'
                  ) as IMyUploadFile[];
                  form.setFieldValue(
                    'IdentityImages',
                    imagesValue.filter((x) => x.uid !== uid)
                  );
                }}
              />
            </Form.Item>
          </Col>
        ))}

      {(section === 'all' || section === 'employee') && (
        <Col
          className="employee-field-name employee-field-employee"
          {...colResponsive}
        >
          <Form.Item
            label={section === 'employee' ? 'Họ và tên' : 'Tên đầy đủ'}
            name="Name"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input placeholder="Nhập" />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'contact') && (
        <Col
          className="employee-field-phone employee-field-contact"
          {...colResponsive}
        >
          <PhoneNumber
            label={section === 'contact' ? 'Số điện thoại' : 'ĐT cá nhân'}
            name="Phone"
            message="SĐT không hợp lệ"
            placeholder="Nhập"
            required
          />
        </Col>
      )}
      {(section === 'all' || section === 'contact') && (
        <Col
          className="employee-field-email employee-field-contact"
          {...colResponsive}
        >
          {modelId > 0 && section === 'all' ? (
            <Form.Item label="Email">
              <Input
                disabled={!!modelId}
                value={
                  form.getFieldValue('Email') + form.getFieldValue('EmailExt')
                }
              />
            </Form.Item>
          ) : (
            <Form.Item
              label="Email"
              name="Email"
              rules={[{ required: true, message: 'Vui lòng nhập Email' }]}
            >
              <Input
                placeholder="Nhập"
                disabled={!!modelId}
                addonAfter={
                  <Form.Item
                    label="EmailExt"
                    noStyle
                    name="EmailExt"
                    rules={[{ required: true, message: 'Vui lòng nhập Email' }]}
                  >
                    <LucideSelect disabled={!!modelId}>
                      <Option value="@gmail.com">@gmail.com</Option>
                      <Option value="@cchouse.vn">@cchouse.vn</Option>
                    </LucideSelect>
                  </Form.Item>
                }
              />
            </Form.Item>
          )}
        </Col>
      )}
      {(section === 'all' || section === 'employee') && (
        <Col
          className="employee-field-sex employee-field-employee"
          {...colResponsive}
        >
          <Form.Item
            label="Giới tính"
            name="Sex"
            rules={[{ required: true, message: 'Vui lòng chọn' }]}
          >
            <Radio.Group>
              {sex.map((e) => (
                <Radio key={e.Value} value={e.Value}>
                  {e.Name}
                </Radio>
              ))}
            </Radio.Group>
          </Form.Item>
        </Col>
      )}

      {(section === 'all' || section === 'employee') && (
        <Col
          className="employee-field-literacy employee-field-employee"
          lg={8}
          xl={6}
          xs={12}
        >
          <Form.Item
            label={section === 'employee' ? 'Trình độ học vấn' : 'Trình độ'}
            name="Literacy"
            rules={[
              {
                required: section === 'employee',
                message: 'Vui lòng chọn trình độ học vấn',
              },
            ]}
          >
            <LiteracySelect placeholder={section === 'all' ? undefined : 'Chọn'} />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'employee') && (
        <Col
          className="employee-field-dateofbirth employee-field-employee"
          lg={8}
          xl={6}
          xs={12}
        >
          <Form.Item
            label="Ngày sinh"
            name="DateOfBirth"
            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
          >
            <LucideDatePicker
              format={['DD/MM/YYYY', 'DD/MM/YY']}
              placeholder="Chọn"
            />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'benefits') && (
        <Col
          className="employee-field-insurrance employee-field-benefits"
          {...colResponsive}
        >
          <Form.Item
            label="Bảo hiểm"
            name="Insurrance"
            rules={[{ required: true, message: 'Vui lòng chọn' }]}
          >
            <Radio.Group>
              <Radio value>Có</Radio>
              <Radio value={false}>Không</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'contact') && (
        <Col className="employee-field-address employee-field-contact" xs={24}>
          <Form.Item
            label="Địa chỉ thường trú"
            name="Address"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <AddressPickerInput />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'contact') && (
        <Col
          className="employee-field-tempaddress employee-field-contact"
          xs={24}
        >
          <Form.Item
            label="Địa chỉ tạm trú"
            name="TempAddress"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <AddressPickerInput />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'employee') && (
        <Col className="employee-field-marital" {...colResponsive}>
          <Form.Item
            label="Tình trạng hôn nhân"
            name="MaritalStatus"
            rules={[
              {
                required: section === 'employee' && !isEdit,
                message: 'Vui lòng chọn tình trạng hôn nhân',
              },
            ]}
          >
            <LucideSelect
              allowClear
              placeholder="Chọn"
              options={[
                { value: 'Độc thân', label: 'Độc thân' },
                { value: 'Đã kết hôn', label: 'Đã kết hôn' },
              ]}
            />
          </Form.Item>
        </Col>
      )}
      {(section === 'all' || section === 'benefits') && (
        <Col className="employee-field-travel" {...colResponsive}>
          <Form.Item
            label="Du lịch"
            name="TravelBenefit"
            rules={[
              {
                required: section === 'benefits',
                message: 'Vui lòng chọn chế độ du lịch',
              },
            ]}
          >
            <Radio.Group>
              <Radio value={true}>Có</Radio>
              <Radio value={false}>Không</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
      )}
      {section === 'employee' && (
        <Col className="employee-field-date-start" xs={24}>
          <Form.Item
            label="Ngày làm việc"
            name={['UserAccess', 'DateStart']}
            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
          >
            <LucideDatePicker format="DD/MM/YYYY" placeholder="Chọn" />
          </Form.Item>
        </Col>
      )}
      {section === 'contact' && (
        <Col className="employee-field-sim" xs={24}>
          <Form.Item
            label="SĐT Công ty cấp"
            name="SimId"
            rules={[
              {
                required: true,
                message: 'Vui lòng chọn SĐT công ty cấp',
              },
            ]}
          >
            <SimSelect placeholder="Chọn" />
          </Form.Item>
        </Col>
      )}
    </Row>
  );
};

export default PersonalForm;
