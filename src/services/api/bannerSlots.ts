/** Vị trí logo, ảnh đăng nhập và ảnh cố định của website, khớp EBannerSlot (từ 10) ở API. Tách khỏi bannerApi để route phía server import được. */
export enum EBrandSlot {
  AdminLoginHero = 10,
  AdminLoginLogoWhite = 11,
  AdminLogoWide = 12,
  AdminLogo = 13,
  WebsiteLogo = 20,
  WebsiteLogoSlogan = 21,
  WebsiteShare = 22,
  WebsiteHome1 = 23,
  WebsiteHome2 = 24,
  WebsiteHome3 = 25,
  WebsiteHomeMiddle = 26,
  WebsiteHomePopup = 27,
  WebsiteFeedBottom = 28,
  WebsiteLaw = 29,
  WebsiteHiring1 = 30,
  WebsiteHiring2 = 31,
  WebsiteHiring3 = 32,
  WebsiteHiring4 = 33,
  WebsiteHomePopupOff = 34, // không phải ảnh: dòng này đang bật nghĩa là đã tắt ảnh bật lên
}
