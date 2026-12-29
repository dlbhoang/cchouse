"use client";
import vi_VN from "antd/locale/vi_VN";
import { message } from "antd";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { Session } from "next-auth";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import BottomFixed from "@/lib/components/shared/BottomFixed";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETransType } from "@/lib/core/enum";
import { useIsMobile } from "@/lib/hooks/use-mobile";
import { useAdminContext, usePropStore } from "../../lib/stored";
import { compareItems } from "@/lib/stored/PropStored/CompareSlice";
import { ApartmentUnitCarts } from "./apartment-unit-carts";
import { AppSidebar } from "./app-sidebar";
import { CustomerWishlist } from "./customer-wishlist";
import MenuTabs from "./menu-tabs";
import { NavUser } from "./nav-user";
import { PropCarts } from "./prop-carts";
import { TopNavigation } from "./top-navigation";
import TopNotification from "./top-notification";
import { Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChangePasswordModal } from "@/lib/components/shared/MyModal/ChangePasswordShadcn";
import { adminDesignVariables } from "@/lib/core/configs/admin-design";
import "@/lib/styles/admin-design.css";
import AntProvider from "@/lib/components/AntProvider";
import CheckPermission from "@/services/auth/common";
import { canOpenPage } from "./navigation/page-access";

const PropCompare = dynamic(
  () => import("@/lib/core/layout/components/PropCompare"),
  { ssr: false }
);
const NewNotificationPopup = dynamic(
  () => import("./new-notification-popup"),
  { ssr: false }
);
const BirthdayNotificationPopup = dynamic(
  () => import("./birthday-notification-popup"),
  { ssr: false }
);
const HolidayNoticePopup = dynamic(
  () => import("./holiday-notice-popup"),
  { ssr: false }
);
const ChatWidget = dynamic(
  () => import("@/components/features/internal-chat/chat-widget"),
  { ssr: false }
);
const ServerConfigModal = dynamic(() => import("@/lib/pages/config/server"), {
  ssr: false,
});

type LayoutProps = {
  hideMobileMenu?: boolean;
  children: ReactNode;
  session: Session;
};

//map all url from AppRoutes to array
const RoutesShowMobileMenu = Object.values(AppRoutes).map((route) => route.url);

const getPageLayout = (pathname: string | null) => {
  if (pathname === AppRoutes.role.url) {
    return {
      isNewsPage: true,
      sidebarStyle: { "--sidebar-width-icon": "68px" } as CSSProperties,
      contentClass:
        "admin-design-content min-w-0 gap-2 px-4 pb-4 pt-4 bg-[#f7f8fa]",
    };
  }

  if (pathname === AppRoutes.map.url) {
    return {
      isNewsPage: false,
      sidebarStyle: { "--sidebar-width-icon": "68px" } as CSSProperties,
      contentClass: "min-w-0 gap-2 bg-white",
    };
  }

  const isPropertyPage =
    pathname === AppRoutes.property.url ||
    pathname?.startsWith(`${AppRoutes.property.url}/`);

  // Các trang dự án; /admin/apartment/unit là màn khác.
  const isProjectPage = /^\/(add|\d+(\/edit)?)$/.test(pathname?.split(AppRoutes.apartment.url)[1] ?? "");

  if (
    isPropertyPage ||
    isProjectPage ||
    [
      AppRoutes.news.url,
      AppRoutes.addressManager.url,
      AppRoutes.agencyManager.url,
      AppRoutes.department.url,
      AppRoutes.apartment.url,
      AppRoutes.apartmentUnit.url,
    ].includes(pathname ?? "")
  ) {
    return {
      isNewsPage: true,
      sidebarStyle: { "--sidebar-width-icon": "68px" } as CSSProperties,
      contentClass: `admin-design-content min-w-0 gap-4 px-4 pb-4 pt-4 max-md:px-3 max-md:pt-4 ${pathname === AppRoutes.news.url ? "bg-white" : "bg-[#fbfbfd]"}`,
    };
  }

  return {
    isNewsPage: false,
    sidebarStyle: { "--sidebar-width-icon": "68px" } as CSSProperties,
    contentClass: "gap-4 bg-gray-50 md:pb-24",
  };
};

const RootLayout = ({ children, session }: LayoutProps) => {
  const sessionUser = session?.user as any;
  const [serverConfigOpen, setServerConfigOpen] = useState(false);
  // Popup lúc vào trang hiện lần lượt: sinh nhật, lịch nghỉ, thông báo mới.
  const [birthdayDone, setBirthdayDone] = useState(false);
  const [holidayDone, setHolidayDone] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(
    Boolean(
      sessionUser?.MustChangePassword ?? sessionUser?.mustChangePassword
    )
  );
  const permissionDeniedNotifiedRef = useRef(false);
  const { init, setSmallScreen } = useAdminContext();
  const pathname = usePathname();
  const router = useRouter();
  const pageLayout = getPageLayout(pathname);
  const useAdminDesignTheme =
    pageLayout.isNewsPage || pathname === AppRoutes.branch.url || pathname.startsWith(AppRoutes.userAdmin.url);

  const hideMobileMenu = !RoutesShowMobileMenu.includes(pathname ?? "");
  // Bong bóng chat nằm cách đáy 96px trên điện thoại: chừa chỗ để cuộn hết nội dung ra khỏi nó.
  const chatBubbleClearance =
    pathname === AppRoutes.map.url || pathname === AppRoutes.internalChat.url ? "md:pb-4" : "max-md:pb-40";
  const isUserAdminRoute = pathname?.startsWith(AppRoutes.userAdmin.url);
  const hasUserAdminPermission = CheckPermission(
    Number(sessionUser?.Permission ?? 0),
    2
  );
  const accessDenied =
    (isUserAdminRoute && !hasUserAdminPermission) ||
    !canOpenPage(
      pathname ?? "",
      Number(sessionUser?.RoleId ?? 0),
      Number(sessionUser?.Permission ?? 0)
    );

  const isMobile = useIsMobile();
  useEffect(() => {
    setSmallScreen(isMobile);
  }, [isMobile, setSmallScreen]);

  useEffect(() => {
    setMustChangePassword(
      Boolean(
        sessionUser?.MustChangePassword ?? sessionUser?.mustChangePassword
      )
    );
  }, [sessionUser?.MustChangePassword, sessionUser?.mustChangePassword]);

  useEffect(() => {
    if (!accessDenied) {
      permissionDeniedNotifiedRef.current = false;
      return;
    }
    if (!permissionDeniedNotifiedRef.current) {
      permissionDeniedNotifiedRef.current = true;
      void message.error("Không có quyền thực hiện");
    }
    const redirectTimer = window.setTimeout(() => {
      router.replace(AppRoutes.property.url);
    }, 300);
    return () => window.clearTimeout(redirectTimer);
  }, [accessDenied, router]);
  const { getCountOld, listCompare, visible } = usePropStore();
  const isUnitList = pathname === AppRoutes.apartmentUnit.url;
  useEffect(() => {
    init({
      userId: sessionUser?.Id,
      readRoles: CheckPermission(Number(sessionUser?.Permission ?? 0), 3), // manage_role
    });
    getCountOld();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (accessDenied) {
    return null;
  }

  return (
    <AntProvider locale={vi_VN} designTheme={useAdminDesignTheme}>
      <SidebarProvider
        defaultOpen={false}
        style={pageLayout.isNewsPage ? { ...adminDesignVariables, ...pageLayout.sidebarStyle } : pageLayout.sidebarStyle}
        className={pageLayout.isNewsPage ? "admin-design-shell" : undefined}
      >
        <AppSidebar isNewsPage />
        <SidebarInset className="min-w-0">
          <header
            className="flex h-16 shrink-0 items-center gap-2 z-30 border-b border-gray-100 bg-white md:h-[78px]"
          >
            <div className="admin-header-inner flex justify-between w-full items-center px-4">
              <div className="admin-header-navigation flex gap-2 items-center">
                <SidebarTrigger className="admin-sidebar-trigger hidden md:flex -ml-1" />
                <Link
                  href={`${AppRoutes.property.url}?TransType=${ETransType.sell}`}
                  className="flex md:hidden"
                >
                  <Image
                    src="/brand/menu-logo"
                    alt="cchouse-logo"
                    className="object-cover"
                    width={140}
                    height={30}
                  />
                </Link>
                <TopNavigation />
              </div>
              {/* <SearchCommand isIconOnly={smallScreen} /> */}

              {session?.user && (
                <div className="flex items-center gap-2">
                  {[1, 2].includes(Number(session.user.RoleId)) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Cấu hình máy chủ"
                      onClick={() => setServerConfigOpen(true)}
                    >
                      <Server size={18} />
                    </Button>
                  )}
                  <TopNotification />
                  {session.user?.Id && <PropCarts userId={session.user?.Id} />}
                  <div className="hidden md:flex gap-2">
                    <ApartmentUnitCarts />
                    <CustomerWishlist />
                  </div>
                  <NavUser user={session.user} />
                </div>
              )}
            </div>
          </header>
          {session?.user?.Id && !mustChangePassword && (
            <>
              <NewNotificationPopup
                userId={session.user.Id}
                roleId={Number(session.user.RoleId)}
                hold={!holidayDone}
              />
              <BirthdayNotificationPopup userId={session.user.Id} onDone={() => setBirthdayDone(true)} />
              {birthdayDone && <HolidayNoticePopup userId={session.user.Id} onDone={() => setHolidayDone(true)} />}
              <ChatWidget />
            </>
          )}
          <div className={`flex flex-1 flex-col p-4 ${pageLayout.contentClass} ${chatBubbleClearance}`}>
            {children}
          </div>
          {[1, 2].includes(Number(session.user.RoleId)) && serverConfigOpen && (
            <ServerConfigModal
              open={serverConfigOpen}
              onClose={() => setServerConfigOpen(false)}
            />
          )}
          {!hideMobileMenu && (
            <div className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-gray-200 bg-white/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur md:hidden ${pathname === AppRoutes.map.url ? "!z-50" : ""}`}>
              <MenuTabs />
              <SidebarTrigger
                className="size-9 shrink-0"
                variant={"outline"}
              />
            </div>
          )}

          <ChangePasswordModal
            isOpen={mustChangePassword}
            required
            onClose={() => {
              setMustChangePassword(false);
              window.location.reload();
            }}
          />

          {visible && [AppRoutes.property.url, AppRoutes.apartmentUnit.url].includes(pathname ?? "") && compareItems(listCompare, isUnitList).length > 0 && (
            <BottomFixed>
              <PropCompare isUnit={isUnitList} />
            </BottomFixed>
          )}
        </SidebarInset>
      </SidebarProvider>
    </AntProvider>
  );
};

export default RootLayout;
