import { EBannerSlot } from "@/services/api/bannerApi";
import { EBrandSlot } from "@/services/api/bannerSlots";

type ImageSize = { size: string; note: string };

// Khớp tỉ lệ khung trên website: components/features/home/banner (index.tsx, ad-banner.tsx).
export const BANNER_SLOT_SIZE: Record<EBannerSlot, ImageSize> = {
  [EBannerSlot.Home]: {
    size: "1920 × 798 px",
    note: "Hiện hết chiều ngang màn hình. Ảnh khác tỉ lệ bị hở hai bên hoặc trên dưới; mép dưới bị phủ mờ trắng nên đừng đặt chữ ở đó.",
  },
  [EBannerSlot.FeedList]: {
    size: "1920 × 320 px",
    note: "Khung ngang tỉ lệ 6:1, nằm trên danh sách tin. Ảnh khác tỉ lệ bị cắt bớt.",
  },
  [EBannerSlot.FeedDetail]: {
    size: "1920 × 320 px",
    note: "Khung ngang tỉ lệ 6:1, nằm dưới nội dung tin. Ảnh khác tỉ lệ bị cắt bớt.",
  },
};

type SiteImage = ImageSize & { name: string; site: "Admin" | "Website" };

// Ảnh gốc của website không có trong admin nên lấy từ website thật.
export const WEBSITE = "https://cchouse.vn";

export const BRAND_IMAGES: (SiteImage & { slot: EBrandSlot; original: string })[] = [
  { slot: EBrandSlot.AdminLoginHero, original: "/assets/figma-auth/login-hero.jpg", site: "Admin", name: "Ảnh lớn trang đăng nhập", size: "1792 × 2400 px", note: "JPG. Ảnh neo góc trên trái, phần dưới hoặc bên phải bị cắt tuỳ màn hình; góc trên trái có logo và chữ đè lên." },
  { slot: EBrandSlot.AdminLoginLogoWhite, original: "/assets/figma-auth/logo-white.png", site: "Admin", name: "Logo trắng trên ảnh đăng nhập", size: "441 × 148 px", note: "PNG nền trong suốt. Hiện khoảng 175 × 59." },
  { slot: EBrandSlot.AdminLogoWide, original: "/logo_with_slogan.jpg", site: "Admin", name: "Logo ngang (đăng nhập, đăng ký, menu)", size: "1771 × 592 px", note: "JPG hoặc PNG nền trắng, tỉ lệ khoảng 3:1. Hiện rộng 140–238." },
  { slot: EBrandSlot.AdminLogo, original: "/logo.png", site: "Admin", name: "Logo vuông (menu thu gọn, mã QR, biểu tượng tab)", size: "512 × 512 px", note: "PNG nền trong suốt. Cũng hiện thay cho bất động sản chưa có ảnh." },
  { slot: EBrandSlot.WebsiteLogo, original: `${WEBSITE}/cchouse.png`, site: "Website", name: "Logo vuông (đầu trang, đăng nhập, đăng ký)", size: "512 × 512 px", note: "PNG nền trong suốt. Hiện 40–80. Trang đăng nhập website chỉ có logo này, không có banner." },
  { slot: EBrandSlot.WebsiteLogoSlogan, original: `${WEBSITE}/logo_with_slogan_new.png`, site: "Website", name: "Logo kèm khẩu hiệu (cuối trang, giới thiệu)", size: "1674 × 570 px", note: "PNG nền trong suốt. Khác tỉ lệ thì logo hiện nhỏ lại." },
  { slot: EBrandSlot.WebsiteShare, original: `${WEBSITE}/logo_w_slogan.png`, site: "Website", name: "Ảnh khi chia sẻ link (Zalo, Facebook)", size: "1200 × 628 px", note: "PNG hoặc JPG. Zalo, Facebook giữ ảnh cũ của link đã chia sẻ một thời gian." },
  { slot: EBrandSlot.WebsiteHome1, original: `${WEBSITE}/images/mobile/home/mb_home_1.jpg`, site: "Website", name: "Ảnh trang chủ mặc định 1", size: "1920 × 798 px", note: "JPG. Chỉ hiện khi không có banner Trang chủ nào đang chạy." },
  { slot: EBrandSlot.WebsiteHome2, original: `${WEBSITE}/images/mobile/home/mb_home_2.jpg`, site: "Website", name: "Ảnh trang chủ mặc định 2", size: "1920 × 798 px", note: "JPG. Chỉ hiện khi không có banner Trang chủ nào đang chạy." },
  { slot: EBrandSlot.WebsiteHome3, original: `${WEBSITE}/images/mobile/home/mb_home_3.jpg`, site: "Website", name: "Ảnh trang chủ mặc định 3", size: "1920 × 798 px", note: "JPG. Chỉ hiện khi không có banner Trang chủ nào đang chạy." },
  { slot: EBrandSlot.WebsiteHomeMiddle, original: `${WEBSITE}/images/banner_index.jpg`, site: "Website", name: "Ảnh giữa trang chủ", size: "2560 × 961 px", note: "JPG. Hiện khoảng 1120 × 420." },
  { slot: EBrandSlot.WebsiteHomePopup, original: `${WEBSITE}/images/mobile/home/main-banner.jpg`, site: "Website", name: "Ảnh bật lên ở trang chủ", size: "1400 × 1400 px", note: "JPG vuông. Hiện tối đa 700 × 700." },
  { slot: EBrandSlot.WebsiteFeedBottom, original: `${WEBSITE}/images/banner_rent_sell.jpg`, site: "Website", name: "Ảnh cuối danh sách tin", size: "1760 × 600 px", note: "JPG. Hiện 880 × 300 trên máy tính; sai tỉ lệ thì bị kéo méo." },
  { slot: EBrandSlot.WebsiteLaw, original: `${WEBSITE}/images/banner_law.jpg`, site: "Website", name: "Banner trang pháp lý", size: "2400 × 334 px", note: "JPG. Hiện 1200 × 167, chỉ trên máy tính." },
  { slot: EBrandSlot.WebsiteHiring1, original: `${WEBSITE}/images/hiring/image_1.png`, site: "Website", name: "Ảnh tuyển dụng và nhân sự 1", size: "2000 × 509 px", note: "JPG hoặc PNG. Trang nhân sự cắt còn cao 250, để nội dung chính ở giữa." },
  { slot: EBrandSlot.WebsiteHiring2, original: `${WEBSITE}/images/hiring/image_2.png`, site: "Website", name: "Ảnh tuyển dụng và nhân sự 2", size: "2000 × 509 px", note: "JPG hoặc PNG. Trang nhân sự cắt còn cao 250, để nội dung chính ở giữa." },
  { slot: EBrandSlot.WebsiteHiring3, original: `${WEBSITE}/images/hiring/image_3.png`, site: "Website", name: "Ảnh tuyển dụng và nhân sự 3", size: "2000 × 509 px", note: "JPG hoặc PNG. Trang nhân sự cắt còn cao 250, để nội dung chính ở giữa." },
  { slot: EBrandSlot.WebsiteHiring4, original: `${WEBSITE}/images/hiring/image_4.png`, site: "Website", name: "Ảnh tuyển dụng và nhân sự 4", size: "2000 × 509 px", note: "JPG hoặc PNG. Trang nhân sự cắt còn cao 250, để nội dung chính ở giữa." },
];
