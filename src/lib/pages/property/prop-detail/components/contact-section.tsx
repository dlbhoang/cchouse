"use client";


import { EyeOff, Eye } from "lucide-react";
import { useSession } from "next-auth/react";
import { useMemo } from "react";
import RenderPhone from "@/lib/components/shared/CustomRender/RenderPhone";
import { isSoldContactHidden } from "@/lib/core/utils/sold-contact";
import { useRevealPhone } from "@/lib/hooks/useRevealPhone";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";

type Props = {
  data: IPropResponse;
};

const maskPhone = (phone: string) =>
  phone.includes("*") || phone.length <= 4 ? phone : `${phone.slice(0, -4)}****`;

const ContactSection = ({ data }: Props) => {
  const { data: session } = useSession();
  const { listed: phones, revealed, reveal, loading, quota, hide } = useRevealPhone(data.Id, data.CustomerPhone);

  const canViewPhone = useMemo(
    () =>
      !isSoldContactHidden(data) &&
      ([1, 2].includes(session?.user.RoleId ?? 0) ||
        session?.user.Id === data.UserAdminId ||
        !data.IsHidePhone),
    [data, session?.user.Id, session?.user.RoleId]
  );


  return (
    <div className="flex flex-col gap-4">
      <div className="pd-contact-row">
        <span className="pd-label">Nhận diện khách hàng</span>
        <span className="pd-value">{data.CustomerTypeName || "--"}</span>
      </div>

      <div className="pd-contact-row">
        <span className="pd-label">Điện thoại</span>
        <div className="pd-phone-row">
          <span className="pd-phone-name">{data.CustomerName || "--"}:</span>
          {phones.length === 0 ? (
            <span className="pd-value">--</span>
          ) : revealed ? (
            <RenderPhone phones={revealed} />
          ) : (
            <span className="pd-value">{phones.map(maskPhone).join(", ")}</span>
          )}
          {canViewPhone && phones.length > 0 && (
            <button
              type="button"
              className="pd-eye-btn"
              disabled={loading}
              onClick={() => (revealed ? hide() : reveal())}
              aria-label={revealed ? "Ẩn số điện thoại" : "Hiện số điện thoại"}
            >
              {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {quota && <span className="pd-empty-text text-xs">{quota}</span>}
        {!canViewPhone && (
          <span className="pd-empty-text text-xs">
            SĐT đang bị ẩn, vui lòng liên hệ quản lý
          </span>
        )}
      </div>
    </div>
  );
};

export default ContactSection;
