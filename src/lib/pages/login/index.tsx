"use client";

import { Divider, Flex, Image, QRCode, Typography } from "antd";
import { useEffect, useState } from "react";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ChangePasswordModal } from "@/lib/components/shared/MyModal/ChangePasswordShadcn";
import LoginForm from "./login-form";
import RegisterForm from "./register-form";
import ForgotPasswordForm from "./forgot-password";
import "./login.css";

const FORCE_CHANGE_PASSWORD_KEY = "cchouse-force-change-password";

const { Text } = Typography;

function LoginPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [mustChangePasswordOpen, setMustChangePasswordOpen] = useState(false);

  useEffect(() => {
    const shouldOpen =
      sessionStorage.getItem(FORCE_CHANGE_PASSWORD_KEY) === "1";
    if (shouldOpen) {
      setMustChangePasswordOpen(true);
      sessionStorage.removeItem(FORCE_CHANGE_PASSWORD_KEY);
    }
  }, []);

  return (
    <>
      <ChangePasswordModal
        isOpen={mustChangePasswordOpen}
        required
        onClose={() => {
          setMustChangePasswordOpen(false);
          sessionStorage.removeItem(FORCE_CHANGE_PASSWORD_KEY);
          window.location.href = `${AppRoutes.property.url}?TransType=1`;
        }}
      />

      <main
        className={`login-page flex w-full min-h-(--app-vh100) bg-white overflow-x-hidden ${mode === "register" ? "login-page--register" : mode === "forgot" ? "login-page--forgot" : ""}`}
      >
        <section className="relative hidden min-h-(--app-vh100) flex-1 shrink overflow-hidden bg-[#071945] md:block">
          <img
            src={
              mode === "register"
                ? "/assets/figma-auth/registration-artwork.svg"
                : "/assets/figma-auth/login-hero.jpg"
            }
            alt=""
            className={
              mode === "register"
                ? "absolute inset-0 block h-full w-full object-cover object-left-top"
                : "absolute inset-0 block h-full w-full object-cover object-left-top"
            }
          />
          {mode !== "register" && (
            <>
              <img
                src="/assets/figma-auth/logo-white.png"
                alt=""
                aria-hidden="true"
                className="login-hero-logo"
              />
              <div className="login-hero-message" aria-hidden="true">
                <p>Quản lý giỏ hàng &amp; data khách hàng thủ công?</p>
                <h1>SỐ HÓA QUY TRÌNH MÔI GIỚI BẤT ĐỘNG SẢN TOÀN DIỆN</h1>
              </div>
            </>
          )}
        </section>

        <section className="login-aside flex min-h-(--app-vh100) w-full shrink-0 flex-col bg-white px-5 py-6 sm:px-10 md:w-[47%] md:max-w-[676px] md:px-8 md:py-8">
          <header className="login-brand-header flex shrink-0 items-start justify-between gap-6">
            <Image
              src={
                mode === "register"
                  ? "/assets/figma-auth/logo.png"
                  : "/logo_with_slogan.jpg"
              }
              alt="C.C.HOUSE"
              preview={false}
              width={238}
              height={80}
              className="shrink-0 object-contain object-left"
            />
            {mode === "forgot" && (
              <Text className="login-header-copyright max-w-[286px] pt-5 text-right text-sm leading-5 text-slate-500">
                © Copyright @ 2027 C.C.House. All rights reserved - Since 2015
              </Text>
            )}
          </header>

          <div className="login-form-content mx-auto w-full max-w-[528px] flex-1 pt-14 md:pt-16">
            {mode === "login" && (
              <div className="mb-8">
                <Text className="text-base text-slate-500">Xin chào bạn!</Text>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  Đăng nhập để tiếp tục
                </h2>
              </div>
            )}

            <LoginForm
              isVisible={mode === "login"}
              onModeChange={() => setMode("register")}
              onForgotPassword={() => setMode("forgot")}
              onMustChangePassword={() => setMustChangePasswordOpen(true)}
            />
            <RegisterForm
              isVisible={mode === "register"}
              onModeChange={() => setMode("login")}
              onContinue={(values) => {
                sessionStorage.setItem("cchouse-onboarding-start", JSON.stringify(values));
                window.location.href = AppRoutes.onboarding.url;
              }}
            />
            <ForgotPasswordForm
              isVisible={mode === "forgot"}
              onBack={() => setMode("login")}
            />

            {mode !== "forgot" && (
              <>
              <Divider className="my-8" />
              <Flex align="center" justify="center" gap={18}>
                <QRCode
                  size={90}
                  errorLevel="Q"
                  value={
                    process.env.NEXT_PUBLIC_LOGIN?.toString() ??
                    "https://admin.cchouse.vn"
                  }
                  icon="/logo.png"
                  iconSize={18}
                />
                <Text className="login-qr-caption text-sm text-slate-700">
                  {mode === "register"
                    ? "Quét mã QR để đăng nhập"
                    : "Quét mã QR để truy cập"}
                </Text>
              </Flex>
              </>
            )}
          </div>

          {mode !== "forgot" && (
            <footer className="login-contact-footer mx-auto mt-8 w-full max-w-[528px] border-t border-slate-100 pt-7">
            <Text className="text-sm font-bold tracking-wide text-slate-900">
              MỌI CHI TIẾT LIÊN HỆ
            </Text>
            <Flex vertical gap={3} className="mt-4">
              <Text className="text-sm text-slate-700">
                0917 07 17 19 - 0919 70 74 77
              </Text>
              <Text className="text-sm text-slate-700">
                Email: info@cchouse.vn
              </Text>
              <Text className="text-sm text-slate-700">
                Mã số thuế: 0313463662
              </Text>
            </Flex>
            <p className="login-footer-copyright">
              © Copyright @ 2027 C.C.House. All rights reserved - Since 2015
            </p>
            </footer>
          )}
        </section>
      </main>
    </>
  );
}

export default LoginPage;
