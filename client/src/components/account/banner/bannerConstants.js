export const PLACEMENTS = [
  { value: "home_hero", label: "Home Hero", group: "Homepage" },
  { value: "home_top", label: "Home Top", group: "Homepage" },
  { value: "home_bottom", label: "Home Bottom", group: "Homepage" },
  { value: "home_feature", label: "Home Feature", group: "Homepage" },
  { value: "home_banner", label: "Home Banner", group: "Homepage" },
  { value: "home_discount", label: "Home Discount", group: "Homepage" },
  { value: "home_follow", label: "Home Follow", group: "Homepage" },
  { value: "shop_top", label: "Shop Top", group: "Store pages" },
  { value: "category_top", label: "Category Top", group: "Store pages" },
  { value: "product_top", label: "Product Top", group: "Store pages" },
  {
    value: "product_sidebar",
    label: "Product Sidebar",
    group: "Store pages",
  },
  { value: "flash_sale", label: "Flash Sale", group: "Campaigns" },
  { value: "footer", label: "Footer", group: "Global" },
  { value: "page_heading", label: "Page Heading", group: "Global" },
];

export const BANNER_TYPES = [
  "Promotional",
  "Discount",
  "Seasonal",
  "Product",
  "Category",
  "Informational",
];

export const getBannerId = (item) => item?.id ?? item?._id;

export const getBannerPlacement = (item) =>
  item?.placement ?? item?.location ?? item?.websiteLocation ?? "";

export const getBannerType = (item) =>
  item?.type ?? item?.bannerType ?? item?.category ?? "";

export const getBannerStatus = (item) => {
  if (typeof item?.status === "boolean") return item.status;
  if (typeof item?.isActive === "boolean") return item.isActive;
  if (typeof item?.active === "boolean") return item.active;
  return String(item?.status ?? item?.isActive ?? "").toLowerCase() === "active";
};

export const getBannerDesktopImage = (item) =>
  item?.desktopImage ??
  item?.desktopImageUrl ??
  item?.desktopBannerImage ??
  item?.image ??
  "";

export const getBannerMobileImage = (item) =>
  item?.mobileImage ??
  item?.mobileImageUrl ??
  item?.mobileBannerImage ??
  "";

export const getBannerSortOrder = (item) =>
  item?.sortOrder ?? item?.displayOrder ?? item?.order ?? 0;

export const getBannerCreatedAt = (item) =>
  item?.createdAt ?? item?.created_on ?? item?.createdDate ?? "";

export const formatPlacement = (placement) =>
  PLACEMENTS.find((item) => item.value === placement)?.label ??
  String(placement ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const formatDate = (value) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

export const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};
