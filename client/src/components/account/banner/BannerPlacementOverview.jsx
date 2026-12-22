import { ArrowRight, ImageIcon } from "lucide-react";
import {
  PLACEMENTS,
  getBannerDesktopImage,
  getBannerPlacement,
  getBannerStatus,
} from "./bannerConstants";

const BannerPlacementOverview = ({ items, onManage }) => (
  <section>
    <div className="flex items-end justify-between gap-3 mb-4">
      <div>
        <h2 className="text-lg font-semibold text-gray_900">
          Website placement overview
        </h2>
        <p className="text-sm text-gray_500 mt-1">
          Manage banners across every public storefront location.
        </p>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {PLACEMENTS.map((placement) => {
        const placementItems = items.filter(
          (item) => getBannerPlacement(item) === placement.value,
        );
        const activeCount = placementItems.filter(getBannerStatus).length;
        const previews = placementItems
          .map(getBannerDesktopImage)
          .filter(Boolean)
          .slice(0, 3);

        return (
          <article
            key={placement.value}
            className="rounded-xl border border-gray_100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-success_207">
                  {placement.group}
                </p>
                <h3 className="text-sm font-semibold text-gray_900 mt-1">
                  {placement.label}
                </h3>
              </div>
              <span className="text-xs font-semibold text-gray_600 bg-gray_50 rounded-full px-2.5 py-1">
                {placementItems.length}
              </span>
            </div>

            <div className="mt-4 h-16 rounded-lg bg-gray_50 overflow-hidden flex">
              {previews.length > 0 ? (
                previews.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt=""
                    className="h-full min-w-0 flex-1 object-cover border-r border-white/80 last:border-r-0"
                  />
                ))
              ) : (
                <div className="w-full flex items-center justify-center text-gray_400">
                  <ImageIcon size={20} />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 mt-4">
              <p className="text-xs text-gray_500">
                <span className="font-semibold text-success_207">
                  {activeCount} active
                </span>
                <span className="mx-1">·</span>
                {placementItems.length - activeCount} inactive
              </p>
              <button
                type="button"
                onClick={() => onManage(placement.value)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-success_207 hover:text-success_dark"
              >
                Manage <ArrowRight size={13} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  </section>
);

export default BannerPlacementOverview;
