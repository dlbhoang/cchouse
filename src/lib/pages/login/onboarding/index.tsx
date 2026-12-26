"use client";

import { Alert, Button, DatePicker, Form, Input, Select, Space, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import dayjs from "dayjs";
import { ArrowLeft, ArrowRight, Check, FileImage, Image as ImageIcon, Images, KeyRound, UserRound, Info } from "lucide-react";
import { useEffect, useState } from "react";

import { NotiBase } from "@/lib/components/shared/NotiBase";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import type { IRegisterAdmin } from "@/services/api/userAdmin/IUserAdmin";
import { fileServices } from "@/services/api/services/fileServices";
import authApi from "@/services/auth/authApi";

import { emailDomains, registrationEmail, splitEmail } from "../registration-email";
import "./onboarding.css";

type ProfileValues = Pick<
  IRegisterAdmin,
  "Name" | "DateOfBirth" | "Sex" | "Phone" | "Email" | "EmailExt" | "Position" | "Literacy" | "AgreeTerms"
>;
type UploadSlot = "identityFront" | "identityBack" | "qualification" | "practiceCertificate";

// Backend Utils/Upload giới hạn cả request ở 8 MiB; chừa chỗ cho phần đầu multipart.
const MAX_FILE_SIZE = 8_000_000;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

const positionOptions = [
  "Chuyên viên kinh doanh",
  "Chuyên viên tư vấn",
  "Trưởng phòng kinh doanh",
  "Nhân viên hỗ trợ",
];

const educationOptions = [
  { value: -1, label: "THCS" },
  { value: 0, label: "THPT" },
  { value: 1, label: "Trung cấp" },
  { value: 2, label: "Cao đẳng" },
  { value: 3, label: "Đại học" },
  { value: 4, label: "Thạc sĩ" },
];

const titleByStep = ["Thông tin cá nhân", "Chứng từ", "Mật khẩu"];
const descriptionByStep = [
  "Cập nhật hoàn thiện thông tin cá nhân của nhân viên",
  "Upload hình ảnh chứng từ, chứng chỉ",
  "Đặt mật khẩu để sử dụng cho các lần đăng nhập tiếp theo.",
];

const getErrorMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return "Không thể hoàn tất đăng ký. Vui lòng thử lại.";
};

const fileListFor = (files: UploadFile[]) => files.slice(-1);

const PROFILE_FIELDS = ["Name", "Position", "Literacy", "DateOfBirth", "Sex", "Phone", "Email"] as const;

const OnboardingPage = () => {
  const [form] = Form.useForm<ProfileValues>();
  const watched = Form.useWatch([], form) as Partial<ProfileValues> | undefined;
  const profileFilled = PROFILE_FIELDS.every((key) => String(watched?.[key] ?? "").trim());
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<ProfileValues>();
  const [files, setFiles] = useState<Record<UploadSlot, UploadFile[]>>({
    identityFront: [],
    identityBack: [],
    qualification: [],
    practiceCertificate: [],
  });
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const draft = sessionStorage.getItem("cchouse-onboarding-start");
    if (!draft) return;
    try {
      const values = JSON.parse(draft) as ProfileValues;
      form.setFieldsValue({
        ...values,
        ...splitEmail(values.Email ?? ""),
        DateOfBirth: values.DateOfBirth ? dayjs(values.DateOfBirth) : undefined,
      });
    } catch {
      sessionStorage.removeItem("cchouse-onboarding-start");
    }
  }, [form]);

  const beforeUpload = (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      NotiBase("error", "Chỉ hỗ trợ ảnh JPG, PNG hoặc PDF.");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_FILE_SIZE) {
      NotiBase("error", "Dung lượng mỗi tệp không được vượt quá 8MB.");
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const setUploadList = (slot: UploadSlot, list: UploadFile[]) => {
    setFiles((current) => ({ ...current, [slot]: fileListFor(list) }));
    setError("");
  };

  const continueFromProfile = async (values: ProfileValues) => {
    setProfile({
      ...values,
      DateOfBirth: dayjs(values.DateOfBirth).format("YYYY-MM-DD"),
      Email: registrationEmail(values.Email, values.EmailExt).toLowerCase(),
      Name: values.Name.trim(),
      AgreeTerms: true,
    });
    setError("");
    setStep(1);
  };

  const uploadOne = async (file?: UploadFile) => {
    if (!file?.originFileObj) return [];
    return fileServices.uploadFilesNoAuth([file as IMyUploadFile], "UserPaper");
  };

  const passwordValid =
    password.length >= 8 && // backend MatchPasswordRule: ít nhất 8 ký tự
    password.length <= 15 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const submitRegistration = async () => {
    if (!profile) {
      setStep(0);
      setError("Vui lòng hoàn tất thông tin cá nhân.");
      return;
    }
    if (!passwordValid) {
      setError("Mật khẩu cần dài 8-15 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.");
      return;
    }
    if (password !== confirmation) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const [identityFront, identityBack, qualification, practiceCertificate] = await Promise.all([
        uploadOne(files.identityFront[0]),
        uploadOne(files.identityBack[0]),
        uploadOne(files.qualification[0]),
        uploadOne(files.practiceCertificate[0]),
      ]);
      if (!identityFront[0] || !identityBack[0] || !qualification[0] || !practiceCertificate[0]) {
        throw new Error("Vui lòng tải đủ ảnh CCCD, bằng cấp và chứng chỉ môi giới.");
      }

      await authApi.register({
        ...profile,
        DateOfBirth: String(profile.DateOfBirth),
        Sex: Number(profile.Sex),
        Phone: profile.Phone,
        Email: profile.Email,
        Position: profile.Position,
        Literacy: Number(profile.Literacy),
        Password: password,
        Address: "",
        TempAddress: "",
        IdentityImages: [identityFront[0], identityBack[0]],
        QualificationImages: qualification,
        PracticeCertificateImages: practiceCertificate,
        AgreeTerms: true,
      });
      sessionStorage.removeItem("cchouse-onboarding-start");
      setComplete(true);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  const passwordChecks = [
    { label: "Phải từ 8-15 ký tự", valid: password.length >= 8 && password.length <= 15 },
    { label: "Phải chứa 1 ký tự viết hoa", valid: /[A-Z]/.test(password) },
    { label: "Phải chứa số, chữ cái và ký tự đặc biệt", valid: /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password) },
  ];

  const uploadProps = (slot: UploadSlot) => ({
    accept: ".jpg,.jpeg,.png,.pdf",
    beforeUpload,
    fileList: files[slot],
    maxCount: 1,
    multiple: false,
    onChange: (info: { fileList: UploadFile[] }) => setUploadList(slot, info.fileList),
  });
  const uploadLabel = (title: string) => <p className="onboarding-upload-label">{title} <span>*</span></p>;

  const uploadTile = (slot: UploadSlot, title: string) => (
    <div className="onboarding-upload-tile">
      {uploadLabel(title)}
      <Upload {...uploadProps(slot)} listType="picture-card" showUploadList={{ showPreviewIcon: false }}>
        {files[slot].length ? null : (
          <span className="onboarding-upload-add"><ImageIcon size={18} aria-hidden="true" />Thêm ảnh</span>
        )}
      </Upload>
    </div>
  );

  const uploadZone = (slot: UploadSlot, title: string) => (
    <div className="onboarding-upload-card">
      {uploadLabel(title)}
      <Upload.Dragger {...uploadProps(slot)}>
        <Images size={18} aria-hidden="true" />
        <span>Kéo thả ảnh/tài liệu từ thiết bị vào đây hoặc</span>
        {/* Cả khung đã bấm và nhận phím được, nút này chỉ để nhìn. */}
        <span className="onboarding-upload-button">Tải lên</span>
      </Upload.Dragger>
    </div>
  );

  return (
    <main className="onboarding-page">
      <section className="onboarding-shell">
        <aside className="onboarding-steps">
          <img src="/assets/figma-auth/logo.png" alt="C.C.HOUSE" className="onboarding-logo" />
          {titleByStep.map((title, index) => {
            const Icon = index === 0 ? UserRound : index === 1 ? FileImage : KeyRound;
            return (
              <div className={`onboarding-step ${step === index ? "is-current" : step > index ? "is-complete" : ""}`} key={title}>
                <span className="onboarding-step-icon">
                  {step > index ? <Check size={18} /> : <Icon size={18} />}
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{descriptionByStep[index]}</p>
                </div>
              </div>
            );
          })}
        </aside>

        <section className="onboarding-content">
          {complete ? (
            <div className="onboarding-success">
              <span className="onboarding-success-icon"><Check size={26} /></span>
              <h1>Đăng ký thành công</h1>
              <p>Yêu cầu của bạn đã được gửi. Vui lòng chờ quản trị viên xét duyệt.</p>
              <Button type="primary" onClick={() => { window.location.href = "/login"; }}>Quay lại đăng nhập</Button>
            </div>
          ) : (
            <>
              <h1>{["Thông tin cá nhân", "Tải lên chứng từ", "Tạo mật khẩu mới"][step]}</h1>
              <p className="onboarding-subtitle">{descriptionByStep[step]}{step === 1 && "."}</p>
              {error && <Alert type="error" showIcon message={error} className="onboarding-error" />}

              {step === 0 && (
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={continueFromProfile}
                  initialValues={{ EmailExt: "@cchouse.vn" }}
                  className="onboarding-form"
                >
                  <Form.Item label="Họ tên" name="Name" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập họ tên" }, { max: 200 }]}>
                    <Input placeholder="Nguyễn Văn A" />
                  </Form.Item>
                  <div className="onboarding-grid">
                    <Form.Item label="Chức vụ" name="Position" rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}>
                      <Select placeholder="Chọn" options={positionOptions.map((label) => ({ value: label, label }))} />
                    </Form.Item>
                    <Form.Item label="Trình độ" name="Literacy" rules={[{ required: true, message: "Vui lòng chọn trình độ" }]}>
                      <Select placeholder="Chọn" options={educationOptions} />
                    </Form.Item>
                    <Form.Item label="Ngày sinh" name="DateOfBirth" rules={[{ required: true, message: "Vui lòng chọn ngày sinh" }]}>
                      <DatePicker format="DD/MM/YYYY" placeholder="dd/mm/yyyy" disabledDate={(date) => date.isAfter(dayjs(), "day")} />
                    </Form.Item>
                    <Form.Item label="Giới tính" name="Sex" rules={[{ required: true, message: "Vui lòng chọn giới tính" }]}>
                      <Select placeholder="Chọn" options={[{ value: 1, label: "Nam" }, { value: 2, label: "Nữ" }, { value: 3, label: "Khác" }]} />
                    </Form.Item>
                    <Form.Item label="Điện thoại" name="Phone" rules={[{ required: true, message: "Vui lòng nhập số điện thoại" }, { pattern: /^0\d{9}$/, message: "Số điện thoại không hợp lệ" }]}>
                      <Input placeholder="0xxxxxxxxx" autoComplete="tel" />
                    </Form.Item>
                    <Form.Item label="Email" required>
                      <Space.Compact block>
                        <Form.Item
                          noStyle
                          name="Email"
                          dependencies={["EmailExt"]}
                          rules={[
                            { required: true, message: "Vui lòng nhập email" },
                            { max: 200 },
                            {
                              validator: (_, value) =>
                                !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registrationEmail(value, form.getFieldValue("EmailExt")))
                                  ? Promise.resolve()
                                  : Promise.reject(new Error("Email không đúng định dạng")),
                            },
                          ]}
                        >
                          <Input aria-label="Email" placeholder="nguyenvana.cchouse" autoComplete="email" />
                        </Form.Item>
                        <Form.Item noStyle name="EmailExt">
                          <Select
                            aria-label="Tên miền email"
                            className="onboarding-email-domain"
                            options={emailDomains.map((value) => ({ value, label: value }))}
                          />
                        </Form.Item>
                      </Space.Compact>
                    </Form.Item>
                  </div>
                  <p className="onboarding-email-note"><Info size={14} aria-hidden="true" />Chỉ nhân sự chính thức mới được sử dụng đuôi @cchouse.vn</p>
                  <div className="onboarding-actions">
                    <Button type="primary" htmlType="submit" disabled={!profileFilled}>Tiếp tục <ArrowRight size={16} /></Button>
                  </div>
                </Form>
              )}

              {step === 1 && (
                <>
                  <div className="onboarding-upload-tiles">
                    {uploadTile("identityFront", "CCCD mặt trước")}
                    {uploadTile("identityBack", "CCCD mặt sau")}
                  </div>
                  {uploadZone("qualification", "Bằng cấp")}
                  {uploadZone("practiceCertificate", "Chứng chỉ môi giới")}
                  <div className="onboarding-actions onboarding-actions-split">
                    <Button icon={<ArrowLeft size={16} />} onClick={() => setStep(0)}>Quay lại</Button>
                    <Button
                      type="primary"
                      disabled={Object.values(files).some((list) => !list.length)}
                      onClick={() => {
                        setError("");
                        setStep(2);
                      }}
                    >
                      Tiếp tục <ArrowRight size={16} />
                    </Button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="onboarding-password-fields">
                    <label htmlFor="onboarding-password">Mật khẩu <span>*</span></label>
                    <Input.Password id="onboarding-password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
                    <ul className="onboarding-password-rules">
                      {passwordChecks.map((check) => <li className={check.valid ? "is-valid" : ""} key={check.label}>{check.label}</li>)}
                    </ul>
                    <label htmlFor="onboarding-confirm-password">Xác nhận mật khẩu <span>*</span></label>
                    <Input.Password id="onboarding-confirm-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" />
                  </div>
                  <div className="onboarding-actions onboarding-actions-split">
                    <Button icon={<ArrowLeft size={16} />} onClick={() => setStep(1)} disabled={loading}>Quay lại</Button>
                    <Button type="primary" onClick={submitRegistration} loading={loading} disabled={!passwordValid || password !== confirmation}>Hoàn thành</Button>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </section>
    </main>
  );
};

export default OnboardingPage;
