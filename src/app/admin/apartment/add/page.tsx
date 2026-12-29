import { Metadata } from "next";
import AddApartmentPage from "@/lib/pages/apartment/add";

export const metadata: Metadata = {
  title: "Thêm mới dự án",
};

export default function Page() {
  return <AddApartmentPage />;
}

