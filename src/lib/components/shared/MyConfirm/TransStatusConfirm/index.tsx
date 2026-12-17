import { Alert, Button, Input, Modal } from "antd";
import { useEffect, useState } from "react";

import { TransStatusSelect } from "@/lib/components/shared/MySelect/Property/TransStatusSelect";
import { findAbbreviation } from "@/lib/components/shared/noteModal/abbreviation";
import { useNoteAbbreviations } from "@/lib/components/shared/noteModal/useNoteAbbreviations";
import { ETransType } from "@/lib/core/enum";
import "./status-confirm.css";

const { TextArea } = Input;
type Props = {
  propId: number;
  transType: ETransType;
  transStatus: number;
  handleOkClick: (status: number, reason?: string) => void;
};
export const TransStatusConfirm = ({
  propId,
  transType,

  transStatus,
  handleOkClick,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<number>();
  const [reason, setReason] = useState<string>();
  const abbreviations = useNoteAbbreviations();
  const abbreviation = status === 7 ? findAbbreviation(reason ?? "", abbreviations) : null;

  useEffect(() => {
    setStatus(transStatus);
  }, [transStatus]);

  const handleStatus = () => {
    const val = Number(status);
    handleOkClick(val, reason);
  };

  const title = "Bạn đang thay đổi trạng thái?";

  const confirm = () => {
    setOpen(false);
    handleStatus();
  };

  return (
    <>
      <TransStatusSelect
        transType={transType}
        value={status}
        allowClear={false}
        onChange={(val) => {
          setStatus(Number(val));
          setOpen(true);
        }}
      />
      <Modal
        className="property-status-confirm"
        title={status === 7 ? "Vui lòng nhập lý do xoá?" : title}
        open={open}
        width={512}
        style={{ top: "calc(31*var(--app-vh))" }}
        closable={false}
        maskClosable={false}
        onCancel={() => {
          setOpen(false);
          setStatus(transStatus);
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setOpen(false);
              setStatus(transStatus);
            }}
          >
            Huỷ
          </Button>,
          <Button key="confirm" type="primary" onClick={confirm} disabled={Boolean(abbreviation)}>
            Xác nhận
          </Button>,
        ]}
      >
        {status === 7 ? (
          <>
            <TextArea
              placeholder="Lý do"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {abbreviation && (
              <Alert
                type="warning"
                showIcon
                style={{ marginTop: 8 }}
                message={`Không được viết tắt "${abbreviation.abbr}", hãy viết đầy đủ "${abbreviation.full}".`}
              />
            )}
          </>
        ) : (
          "Thao tác này không thể hoàn tác"
        )}
      </Modal>
    </>
  );
};
