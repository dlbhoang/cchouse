import { Button, Modal, Typography } from "antd";
import authApi from "@/services/auth/authApi";

const ResetPasswordButton = ({ userId }: { userId: number }) => (
  <Button
    danger
    size="large"
    onClick={() =>
      Modal.confirm({
        title: "Cấp lại mật khẩu cho nhân viên này?",
        content: "Mật khẩu hiện tại sẽ không dùng được nữa.",
        okText: "Cấp lại",
        cancelText: "Đóng",
        onOk: async () => {
          const res: any = await authApi.resetPassword(userId);
          if (res?.Data)
            Modal.success({
              title: "Mật khẩu tạm thời (chỉ hiện một lần)",
              content: <Typography.Text copyable>{res.Data}</Typography.Text>,
            });
        },
      })
    }
  >
    Cấp lại mật khẩu
  </Button>
);

export default ResetPasswordButton;
