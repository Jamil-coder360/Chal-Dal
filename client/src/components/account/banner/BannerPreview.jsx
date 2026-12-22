import { Monitor, Smartphone } from "lucide-react";

const BannerPreview = ({
  values,
  desktopUrl,
  mobileUrl,
  device,
  onDeviceChange,
}) => {
  const isMobile = device === "mobile";
  const imageUrl = isMobile ? mobileUrl || desktopUrl : desktopUrl;

  return (
    <div className="bg-gray_50 rounded-xl p-4">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-sm font-semibold text-gray_900">Live preview</p>
          <p className="text-xs text-gray_400">Website-ready banner preview</p>
        </div>
        <div className="inline-flex rounded-lg border border-gray_100 bg-white p-1">
          <button
            type="button"
            onClick={() => onDeviceChange("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              !isMobile
                ? "bg-green-50 text-success_207"
                : "text-gray_500 hover:text-gray_700"
            }`}
          >
            <Monitor size={14} /> Desktop
          </button>
          <button
            type="button"
            onClick={() => onDeviceChange("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              isMobile
                ? "bg-green-50 text-success_207"
                : "text-gray_500 hover:text-gray_700"
            }`}
          >
            <Smartphone size={14} /> Mobile
          </button>
        </div>
      </div>

      <div
        className={`mx-auto overflow-hidden rounded-xl bg-[#102718] shadow-sm ${
          isMobile ? "w-[280px] h-[480px]" : "w-full aspect-[16/8]"
        }`}
      >
        <div
          className="relative h-full w-full bg-cover bg-center"
          style={
            imageUrl
              ? { backgroundImage: `url("${imageUrl}")` }
              : {
                  backgroundImage:
                    "linear-gradient(135deg, #1f5132 0%, #00b207 100%)",
                }
          }
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
          <div
            className={`relative z-10 h-full flex flex-col justify-center ${
              isMobile ? "px-6" : "px-8 sm:px-12"
            }`}
          >
            {values.badgeText && (
              <span className="mb-3 w-fit rounded-full bg-success_207 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                {values.badgeText}
              </span>
            )}
            <h3
              className={`font-bold text-white leading-tight ${
                isMobile ? "text-2xl" : "text-3xl sm:text-4xl"
              }`}
            >
              {values.title || "Banner title"}
            </h3>
            {values.subtitle && (
              <p
                className={`text-white/85 mt-3 ${
                  isMobile ? "text-sm" : "text-base"
                }`}
              >
                {values.subtitle}
              </p>
            )}
            {values.discountText && (
              <p className="mt-3 text-sm font-semibold text-[#ffbe33]">
                {values.discountText}
              </p>
            )}
            {values.buttonText && (
              <button
                type="button"
                className="mt-5 w-fit rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#1a1a1a]"
              >
                {values.buttonText}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerPreview;
