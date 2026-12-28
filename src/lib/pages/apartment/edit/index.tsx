"use client";
import { Alert, Spin } from "antd";
import { useEffect, useState } from "react";

import ApartmentForm from "@/lib/components/admin/apartment/form";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import apartmentApi from "@/services/api/apartment/apartmentApi";
import type { IApartmentResponse } from "@/services/api/apartment/IApartment";
import ProjectShell from "../project-shell";

const EditApartmentPage = ({ id }: { id: number }) => {
  const [data, setData] = useState<IApartmentResponse>();
  const [failed, setFailed] = useState(false);

  // Tải một lần: tự làm mới giữa chừng sẽ ghi đè chỗ đang sửa.
  useEffect(() => {
    apartmentApi.getById(id).then((result) => setData(result.data)).catch(() => setFailed(true));
  }, [id]);

  return (
    <ProjectShell crumb="Chỉnh sửa" title="Chỉnh sửa dự án" backUrl={`${AppRoutes.apartment.url}/${id}`}>
      {failed ? <Alert type="error" showIcon message="Không tải được dự án" /> : data ? <ApartmentForm model={data} /> : <Spin className="!block py-20" />}
    </ProjectShell>
  );
};

export default EditApartmentPage;
