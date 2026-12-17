import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { ReactNode } from 'react';

type Props = {
  isModalOpen: boolean;
  children?: ReactNode;
  handleCancel: () => void;
};

const GeocodeModal = ({ isModalOpen, children, handleCancel }: Props) => {
  return (
    <LucideModal
      title="XÁC NHẬN VỊ TRÍ TRÊN BẢN ĐỒ"
      open={isModalOpen}
      className="property-geocode-modal"
      width="min(1152px, calc(var(--app-vw100) - 32px))"
      onCancel={() => {
        handleCancel();
      }}
      centered
      footer={null}
    >
      {children}
    </LucideModal>
  );
};

export default GeocodeModal;
