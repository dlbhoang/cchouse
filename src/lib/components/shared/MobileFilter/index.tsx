"use client";
import { Button, ConfigProvider, Drawer } from "antd";
import { ListFilterPlus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useIsMobile } from "@/lib/hooks/use-mobile";

/** Trên điện thoại gom bộ lọc vào nút "Bộ lọc" mở drawer từ dưới lên; máy tính hiển thị như cũ. */
export default function MobileFilter({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const close = () => setTimeout(() => setOpen(false));
  if (!isMobile) return <>{children}</>;

  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <Button icon={<ListFilterPlus size={16} />} onClick={() => setOpen(true)}>
          Bộ lọc
        </Button>
        {extra}
      </div>
      {/* AntProvider đặt chữ Drawer màu trắng cho menu tối; bộ lọc nền trắng cần chữ tối. */}
      <ConfigProvider theme={{ components: { Drawer: { colorText: "#0a0a0a", colorIcon: "#737373" } } }}>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          placement="bottom"
          height="85%"
          title="Bộ lọc"
          forceRender
          styles={{ body: { padding: 16, overscrollBehavior: "contain" } }}
        >
          {/* Tìm xong thì đóng drawer để xem kết quả. Mỗi trang lọc kiểu khác nhau (submit, form.submit(), state) nên nhận theo nút. */}
          <div
            onSubmitCapture={close}
            onClickCapture={(e) => {
              const btn = (e.target as HTMLElement).closest("button");
              if (btn && (btn.type === "submit" || btn.querySelector(".lucide-search") || /Tìm kiếm|Áp dụng/.test(btn.innerText))) close();
            }}
            onKeyDownCapture={(e) => {
              const el = e.target as HTMLElement;
              if (e.key === "Enter" && el.tagName === "INPUT" && el.getAttribute("role") !== "combobox") close();
            }}
          >
            {children}
          </div>
        </Drawer>
      </ConfigProvider>
    </>
  );
}
