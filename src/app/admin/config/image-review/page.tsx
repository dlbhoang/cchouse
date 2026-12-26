import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import ImageReviewPage from "@/lib/pages/config/image-review";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AppRoutes.imageReview.name,
  };
}

export default function Page() {
  return <ImageReviewPage />;
}
