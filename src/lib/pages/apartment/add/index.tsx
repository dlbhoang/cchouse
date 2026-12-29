"use client";
import ApartmentForm from "@/lib/components/admin/apartment/form";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import ProjectShell from "../project-shell";

const AddApartmentPage = () => (
  <ProjectShell crumb="Thêm mới" title="Thêm mới dự án" backUrl={AppRoutes.apartment.url}>
    <ApartmentForm />
  </ProjectShell>
);

export default AddApartmentPage;
