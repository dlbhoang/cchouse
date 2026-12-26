"use client";
import { FloatButton } from "antd";
import { ArrowUpIcon, PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAdminContext } from "@/lib/stored";

type Props = {
  href?: string;
  onClick?: () => void;
  showAddButton?: boolean;
  addButtonClassName?: string;
};

const FloatBtn = ({
  href,
  onClick,
  showAddButton = true,
  addButtonClassName,
}: Props) => {
  const router = useRouter();
  const { smallScreen } = useAdminContext();

  return (
    // Nằm trên bong bóng Chat nội bộ (góc phải dưới, 56px).
    // Khung nhóm (kể cả khi rỗng) không nhận chạm, để không che nút Gửi của khung chat bên dưới.
    <FloatButton.Group style={{ bottom: smallScreen ? 168 : 96, pointerEvents: "none" }}>
      {showAddButton && (
        <FloatButton
          shape="circle"
          type="primary"
          className={addButtonClassName}
          tooltip="Thêm mới"
          style={{ bottom: 60, pointerEvents: "auto" }}
          icon={<PlusIcon className="size-4" />}
          onClick={() => (onClick ? onClick() : router.push(href!))}
        />
      )}
      <FloatButton.BackTop
        tooltip="Trở về đầu trang"
        style={{ pointerEvents: "auto" }}
        icon={<ArrowUpIcon className="size-4" />}
      />
    </FloatButton.Group>
  );
};

export default FloatBtn;
