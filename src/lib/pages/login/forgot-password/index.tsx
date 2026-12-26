'use client';

import { Alert, Button, ConfigProvider, Input, Typography } from 'antd';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FilterField } from '@/lib/components/shared/MyFormItem/FilterField';

import { adminDesignTheme } from '@/lib/core/configs/admin-design';
import authApi, { type IPasswordResetChallenge } from '@/services/auth/authApi';

const { Link, Text } = Typography;

type Props = {
  isVisible: boolean;
  onBack: () => void;
};

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.';
};

const passwordRules = [
  {
    label: 'Phải từ 8-15 ký tự',
    test: (value: string) => value.length >= 8 && value.length <= 15,
  }, // khớp backend MatchPasswordRule,
  {
    label: 'Phải chứa 1 ký tự viết hoa',
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    label: 'Phải chứa số, chữ cái và ký tự đặc biệt',
    test: (value: string) =>
      /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value),
  },
];

const ForgotPasswordForm = ({ isVisible, onBack }: Props) => {
  const [step, setStep] = useState<'email' | 'otp' | 'password' | 'done'>(
    'email'
  );
  const [email, setEmail] = useState('');
  const [challenge, setChallenge] = useState<IPasswordResetChallenge>();
  const [resetToken, setResetToken] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isVisible || seconds <= 0) return;
    const timer = window.setTimeout(
      () => setSeconds((value) => value - 1),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [isVisible, seconds]);

  if (!isVisible) return null;

  const requestCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await authApi.requestPasswordReset({
        Email: email.trim(),
      });
      setChallenge(response.data);
      setStep('otp');
      setCode('');
      setSeconds(60);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!challenge || !/^\d{6}$/.test(code)) {
      setError('Vui lòng nhập mã xác thực gồm 6 chữ số.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await authApi.verifyPasswordResetOtp({
        ChallengeId: challenge.ChallengeId,
        Code: code,
      });
      setResetToken(response.data.ResetToken);
      setStep('password');
    } catch (verifyError) {
      setError(getErrorMessage(verifyError));
    } finally {
      setLoading(false);
    }
  };

  const completeReset = async () => {
    if (!passwordRules.every((rule) => rule.test(password))) {
      setError('Mật khẩu chưa đáp ứng đủ yêu cầu.');
      return;
    }
    if (password !== confirmation) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await authApi.completePasswordReset({
        ResetToken: resetToken,
        Password: password,
      });
      setStep('done');
    } catch (resetError) {
      setError(getErrorMessage(resetError));
    } finally {
      setLoading(false);
    }
  };

  const title = {
    email: 'Quên mật khẩu',
    otp: 'Xác thực tài khoản',
    password: 'Tạo mật khẩu',
    done: 'Đổi mật khẩu thành công',
  }[step];

  return (
    <ConfigProvider theme={{ token: adminDesignTheme }}>
      <div className="forgot-password-flow">
        {step !== 'done' && (
          <button
            type="button"
            className="forgot-back"
            onClick={
              step === 'email'
                ? onBack
                : () => {
                    setStep(step === 'password' ? 'otp' : 'email');
                    setError('');
                  }
            }
          >
            <ArrowLeft size={17} />
            Quay lại
          </button>
        )}
        <h1>{title}</h1>
        <p className="forgot-description">
          {step === 'email' && 'Nhập email để nhận mã xác thực'}
          {step === 'otp' &&
            `Mã xác thực đã được gửi đến ${challenge?.MaskedEmail ?? email}.`}
          {step === 'password' &&
            'Thiết lập mật khẩu bảo mật thông tin dữ liệu'}
          {step === 'done' &&
            'Mật khẩu của bạn đã được cập nhật. Hãy đăng nhập lại.'}
        </p>

        {error && (
          <Alert
            type="error"
            showIcon
            message={error}
            className="forgot-error"
          />
        )}

        {step === 'email' && (
          <>
            <FilterField label="Email">
              <Input
                id="reset-email"
                aria-label="Email"
                autoComplete="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onPressEnter={requestCode}
                placeholder="nguyenvana@cchouse.vn"
                size="large"
              />
            </FilterField>
            <Button
              type="primary"
              size="large"
              block
              loading={loading}
              onClick={requestCode}
              className="forgot-submit"
            >
              Tiếp tục
            </Button>
          </>
        )}

        {step === 'otp' && (
          <>
            <label className="forgot-label" htmlFor="reset-code">
              Mã xác thực
            </label>
            <Input
              id="reset-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
              }
              onPressEnter={verifyCode}
              placeholder="Nhập mã gồm 6 chữ số"
              size="large"
            />
            <div className="forgot-resend">
              {seconds > 0 ? (
                <Text type="secondary">Gửi lại mã sau {seconds} giây</Text>
              ) : (
                <Link
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    requestCode();
                  }}
                >
                  Gửi lại mã
                </Link>
              )}
            </div>
            <Button
              type="primary"
              size="large"
              block
              loading={loading}
              onClick={verifyCode}
              className="forgot-submit"
            >
              Xác nhận
            </Button>
          </>
        )}

        {step === 'password' && (
          <>
            <label className="forgot-label" htmlFor="new-password">
              Mật khẩu
            </label>
            <Input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              suffix={
                <button
                  type="button"
                  className="password-visibility"
                  aria-label="Hiện hoặc ẩn mật khẩu"
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
              size="large"
            />
            <ul className="password-rules">
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={rule.test(password) ? 'is-valid' : ''}
                >
                  {rule.label}
                </li>
              ))}
            </ul>
            <label className="forgot-label" htmlFor="confirm-password">
              Xác nhận mật khẩu
            </label>
            <Input
              id="confirm-password"
              type={showConfirmation ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              suffix={
                <button
                  type="button"
                  className="password-visibility"
                  aria-label="Hiện hoặc ẩn mật khẩu xác nhận"
                  onClick={() => setShowConfirmation((value) => !value)}
                >
                  {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
              size="large"
            />
            <Button
              type="primary"
              size="large"
              block
              loading={loading}
              onClick={completeReset}
              className="forgot-submit"
            >
              Xác nhận
            </Button>
          </>
        )}

        {step === 'done' && (
          <Button
            type="primary"
            size="large"
            block
            onClick={onBack}
            className="forgot-submit"
          >
            Quay lại đăng nhập
          </Button>
        )}
      </div>
    </ConfigProvider>
  );
};

export default ForgotPasswordForm;
