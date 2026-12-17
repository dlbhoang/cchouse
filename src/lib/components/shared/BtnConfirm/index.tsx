import { Popconfirm as LucidePopconfirm } from "@/lib/components/antd-lucide";
import {CircleAlert } from "lucide-react";

import { Button} from 'antd';
import { CSSProperties, ReactNode, useState } from 'react';

import { NotiBase } from '../NotiBase';

type Props = {
  title?: string;
  description?: ReactNode | string;
  type: 'icon' | 'text';
  icon?: ReactNode;
  btnText?: string;
  size?: 'small' | 'middle' | 'large';
  btnShape?: 'circle' | 'default' | 'round';
  btnType?: 'link' | 'text' | 'default' | 'ghost' | 'primary' | 'dashed';
  danger?: boolean;
  block?: boolean;
  style?: CSSProperties;
  className?: string;
  overlayClassName?: string;
  onOkClick: () => void;
};

const BtnConfirm = ({
  title,
  description,
  btnText,
  btnShape,
  btnType,
  danger,
  type,
  icon,
  onOkClick,
  overlayClassName,
  ...props
}: Props) => {
  const [open, setOpen] = useState<boolean>(false);
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);

  const showPopconfirm = () => {
    setOpen(true);
  };

  const handleOk = async () => {
    try {
      setConfirmLoading(true);
      await onOkClick();
      setOpen(false);
    } catch (e: any) {
      NotiBase('error', e?.message);
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <LucidePopconfirm
      title={title ?? 'Xác nhận xoá dữ liệu?'}
      description={description ?? 'Thao tác này không thể hoàn tác'}
      open={open}
      destroyOnHidden
      icon={
        <CircleAlert size={18}
          className={danger ? 'app-popconfirm-icon-danger' : 'app-popconfirm-icon-primary'}
        />
      }
      overlayClassName={`app-popconfirm${danger ? ' app-popconfirm-danger' : ''}${overlayClassName ? ` ${overlayClassName}` : ''}`}
      onConfirm={handleOk}
      okButtonProps={{
        loading: confirmLoading,
        className: danger ? 'app-popconfirm-ok-danger' : 'app-popconfirm-ok-primary',
      }}
      cancelButtonProps={{
        className: 'app-popconfirm-cancel-btn',
      }}
      onCancel={() => setOpen(false)}
      onOpenChange={(nextOpen) => setOpen(nextOpen)}
      okText="Xác nhận"
      cancelText="Huỷ"
    >
      {type === 'text' ? (
        <Button
          danger={danger}
          shape={btnShape}
          type={btnType as any}
          onClick={showPopconfirm}
          {...props}
        >
          {btnText}
        </Button>
      ) : (
        <Button
          danger={danger}
          type={btnType as any}
          shape={btnShape}
          onClick={showPopconfirm}
          icon={icon}
          {...props}
        />
      )}
    </LucidePopconfirm>
  );
};

export default BtnConfirm;
