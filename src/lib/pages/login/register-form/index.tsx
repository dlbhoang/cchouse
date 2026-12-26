import {
  Button,
  Checkbox,
  ConfigProvider,
  Form,
  Input,
  Space,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import {
  DatePicker,
  Modal as LucideModal,
  Select,
} from '@/lib/components/antd-lucide';
import { PhoneNumber } from '@/lib/components/shared/MyFormItem/PhoneNumber';
import { adminDesignTheme } from '@/lib/core/configs/admin-design';
import { globalHandleFailed } from '@/lib/core/utils/ant-func';
import type { IRegisterAdmin } from '@/services/api/userAdmin/IUserAdmin';
import './registration.css';

const { Text, Link } = Typography;

import { emailDomains, registrationEmail } from '../registration-email';

type Props = {
  isVisible: boolean;
  onModeChange: () => void;
  onContinue: (values: IRegisterAdmin) => void;
};

const RegisterForm = ({ isVisible, onModeChange, onContinue }: Props) => {
  const [form] = Form.useForm<IRegisterAdmin>();
  const [loading, setLoading] = useState(false);
  const agreedTerms = Form.useWatch('AgreeTerms', form);

  const openTermsModal = () =>
    LucideModal.info({
      icon: null,
      className: 'terms-modal',
      width: 'min(760px, calc(var(--app-vw100) - 24px))',
      centered: true,
      closable: true,
      maskClosable: true,
      title: 'ĐIỀU KHOẢN & CHÍNH SÁCH BẢO MẬT KHI SỬ DỤNG PHẦN MỀM C.C.HOUSE',
      content: (
        <div className="terms-modal-content">
          <Text>
            <strong>1. </strong>Điều khoản áp dụng đối với toàn bộ nhân sự được
            cấp quyền sử dụng phần mềm C.C.House.
          </Text>
          <Text>
            <strong>2. </strong>Cam kết nhân sự kiểm tra &amp; đối chiếu thông
            tin Bất động sản trước khi nhập vào hệ thống quản lý bất động sản
            chung.
          </Text>
          <Text>
            <strong>3. </strong>Chịu trách nhiệm về các nội dung quảng cáo,
            thông tin, hình ảnh, video liên quan về bất động sản là đúng thực
            tế.
          </Text>
          <Text>
            <strong>4. </strong>Bảo mật thông tin, dữ liệu, tài khoản cá nhân.
            Nghiêm cấm tuyệt đối không chia sẻ, sao chép hoặc Copy cho bất kỳ
            đối tượng nào chưa được sự đồng ý văn bản của giám đốc C.C.House.
          </Text>
          <Text>
            <strong>5. </strong>Trường hợp gây thất thoát ảnh hưởng sẽ bị truy
            cứu trách nhiệm và đền bù thiệt hại cho công ty. Nếu trường hợp vi
            phạm nghiêm trọng Công ty chuyển đến cơ quan chính quyền xử lý.
          </Text>
          <Text>
            <strong>6. </strong>Nhân sự thuộc phòng kinh doanh Bất động sản tuân
            thủ các quy định liên quan và có chứng chỉ hành nghề môi giới, hoàn
            thành nghĩa vụ thuế.
          </Text>
          <Checkbox
            defaultChecked={Boolean(form.getFieldValue('AgreeTerms'))}
            onChange={(event) =>
              form.setFieldValue('AgreeTerms', event.target.checked)
            }
          >
            Bằng việc đăng ký tôi đồng ý cung cấp thông tin cá nhân, tuân thủ
            các Quy định và Chính sách bảo mật của công ty ban hành.
          </Checkbox>
        </div>
      ),
      footer: null,
    });

  const onFinish = (values: IRegisterAdmin) => {
    setLoading(true);
    onContinue({
      ...values,
      Name: values.Name.trim(),
      DateOfBirth: dayjs(values.DateOfBirth).format('YYYY-MM-DD'),
      Email: registrationEmail(values.Email, values.EmailExt),
      AgreeTerms: true,
    });
    setLoading(false);
  };

  if (!isVisible) return null;

  return (
    <ConfigProvider theme={{ token: adminDesignTheme }}>
      <Form
        name="register-form"
        className="registration-form"
        form={form}
        onFinish={onFinish}
        onFinishFailed={globalHandleFailed(form)}
        autoComplete="on"
        layout="vertical"
        disabled={loading}
        initialValues={{ EmailExt: '@gmail.com' }}
      >
        <div className="registration-heading">
          <h1>Đăng ký tài khoản</h1>
          <p>Chỉ nhân sự C.C.House đã được tuyển dụng mới đăng ký</p>
        </div>
        <Form.Item
          label="Họ tên"
          name="Name"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Vui lòng nhập họ tên',
            },
            { max: 200 },
          ]}
        >
          <Input
            placeholder="Nguyễn Văn A"
            autoComplete="name"
            maxLength={200}
          />
        </Form.Item>
        <div className="registration-pair">
          <Form.Item
            label="Ngày sinh"
            name="DateOfBirth"
            rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}
          >
            <DatePicker
              format="DD/MM/YYYY"
              placeholder="Ngày/Tháng/Năm"
              disabledDate={(date) => date.isAfter(dayjs(), 'day')}
            />
          </Form.Item>
          <Form.Item
            label="Giới tính"
            name="Sex"
            rules={[{ required: true, message: 'Vui lòng chọn giới tính' }]}
          >
            <Select
              placeholder="Chọn"
              options={[
                { value: 1, label: 'Nam' },
                { value: 2, label: 'Nữ' },
                { value: 3, label: 'Khác' },
              ]}
            />
          </Form.Item>
        </div>
        <PhoneNumber
          label="Điện thoại"
          name="Phone"
          required
          placeholder="0xxxxxxxxx"
        />
        <Form.Item label="Email" required className="registration-email">
          <Space.Compact block>
            <Form.Item
              noStyle
              name="Email"
              dependencies={['EmailExt']}
              rules={[
                { required: true, message: 'Vui lòng nhập email' },
                {
                  validator: (_, value) =>
                    !value ||
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                      registrationEmail(value, form.getFieldValue('EmailExt'))
                    )
                      ? Promise.resolve()
                      : Promise.reject(new Error('Email không đúng định dạng')),
                },
              ]}
            >
              <Input
                aria-label="Email"
                autoComplete="email"
                placeholder="nguyenvana.cchouse@gmail.com"
                maxLength={200}
              />
            </Form.Item>
            <Form.Item noStyle name="EmailExt">
              <Select
                aria-label="Tên miền email"
                options={emailDomains.map((value) => ({ value, label: value }))}
              />
            </Form.Item>
          </Space.Compact>
        </Form.Item>
        <Form.Item
          name="AgreeTerms"
          valuePropName="checked"
          className="registration-terms"
          rules={[
            {
              validator: (_, value) =>
                value
                  ? Promise.resolve()
                  : Promise.reject(new Error('Vui lòng đồng ý quy định')),
            },
          ]}
        >
          <Checkbox>
            Bằng việc đăng ký tôi đồng ý cung cấp thông tin cá nhân, tuân thủ
            các{' '}
            <Link
              href="#"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                openTermsModal();
              }}
            >
              Quy định
            </Link>{' '}
            và{' '}
            <Link
              href="#"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                openTermsModal();
              }}
            >
              Chính sách bảo mật
            </Link>{' '}
            của công ty ban hành.
          </Checkbox>
        </Form.Item>
        <Button
          className="registration-submit"
          type="primary"
          htmlType="submit"
          block
          loading={loading}
          disabled={!agreedTerms}
        >
          Đăng ký
        </Button>
        <p className="registration-login">
          Bạn đã có tài khoản?{' '}
          <Link
            href="#"
            onClick={(event) => {
              event.preventDefault();
              onModeChange();
            }}
          >
            Đăng nhập
          </Link>
        </p>
      </Form>
    </ConfigProvider>
  );
};

export default RegisterForm;
