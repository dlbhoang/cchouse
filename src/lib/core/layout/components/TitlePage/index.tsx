import { Typography } from "antd";

import { adminDesignTheme } from "@/lib/core/configs/admin-design";
import { useAdminContext } from "@/lib/stored";

const TitlePage = ({ title }: { title?: string }) => {
  const { smallScreen } = useAdminContext();
  return (
    <Typography.Title
      level={smallScreen ? 5 : 4}
      style={{
        margin: "0px 0px 10px 0px",
        color: adminDesignTheme.colorText,
        fontWeight: 700,
        // Figma: tiêu đề trang 24/32px; màn nhỏ giữ cỡ của level 5.
        ...(smallScreen ? {} : { fontSize: 24, lineHeight: "32px" }),
      }}
    >
      {title?.toUpperCase()}
    </Typography.Title>
  );
};

export default TitlePage;
