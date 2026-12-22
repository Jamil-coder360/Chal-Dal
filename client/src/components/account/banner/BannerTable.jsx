import {
  Eye,
  ImageOff,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import {
  formatDate,
  formatPlacement,
  getBannerCreatedAt,
  getBannerDesktopImage,
  getBannerId,
  getBannerMobileImage,
  getBannerSortOrder,
  getBannerStatus,
  getBannerType,
} from "./bannerConstants";

const BannerTable = ({
  items,
  pendingStatusId,
  onPreview,
  onEdit,
  onDelete,
  onToggleStatus,
}) => (
  <>
    <div className="hidden lg:block overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray_50 text-gray_700 uppercase text-xs">
            <th className="px-5 py-3 text-left font-medium">Banner</th>
            <th className="px-5 py-3 text-left font-medium">Placement</th>
            <th className="px-5 py-3 text-left font-medium">Type</th>
            <th className="px-5 py-3 text-left font-medium">Images</th>
            <th className="px-5 py-3 text-left font-medium">Schedule</th>
            <th className="px-5 py-3 text-left font-medium">Order</th>
            <th className="px-5 py-3 text-left font-medium">Status</th>
            <th className="px-5 py-3 text-left font-medium">Created</th>
            <th className="px-5 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray_50">
          {items.map((item, index) => {
            const id = getBannerId(item) ?? index;
            const active = getBannerStatus(item);
            const desktop = getBannerDesktopImage(item);
            const mobile = getBannerMobileImage(item);
            return (
              <tr key={id} className="hover:bg-gray_50/60">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-[190px]">
                    {desktop ? (
                      <img
                        src={desktop}
                        alt=""
                        className="w-14 h-10 rounded-lg object-cover border border-gray_100"
                      />
                    ) : (
                      <span className="w-14 h-10 rounded-lg bg-gray_50 flex items-center justify-center text-gray_400">
                        <ImageOff size={17} />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-gray_800 truncate max-w-[180px]">
                        {item.title || "Untitled banner"}
                      </p>
                      <p className="text-xs text-gray_400 truncate max-w-[180px]">
                        {item.subtitle || "No subtitle"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-gray_600">
                  {formatPlacement(item.placement)}
                </td>
                <td className="px-5 py-3.5 text-gray_600">
                  {getBannerType(item) || "-"}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-1.5">
                    <Availability active={Boolean(desktop)} label="Desktop" />
                    <Availability active={Boolean(mobile)} label="Mobile" />
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs text-gray_500">
                  <p>{formatDate(item.startDate ?? item.startsAt)}</p>
                  <p>to {formatDate(item.endDate ?? item.endsAt)}</p>
                </td>
                <td className="px-5 py-3.5 text-gray_700">
                  {getBannerSortOrder(item)}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge active={active} />
                </td>
                <td className="px-5 py-3.5 text-xs text-gray_500">
                  {formatDate(getBannerCreatedAt(item))}
                </td>
                <td className="px-5 py-3.5">
                  <ActionButtons
                    item={item}
                    active={active}
                    pending={pendingStatusId === getBannerId(item)}
                    onPreview={onPreview}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleStatus={onToggleStatus}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    <div className="lg:hidden divide-y divide-gray_100">
      {items.map((item, index) => {
        const active = getBannerStatus(item);
        const desktop = getBannerDesktopImage(item);
        return (
          <article key={getBannerId(item) ?? index} className="p-5">
            <div className="flex gap-3">
              {desktop ? (
                <img
                  src={desktop}
                  alt=""
                  className="w-20 h-14 rounded-lg object-cover border border-gray_100"
                />
              ) : (
                <span className="w-20 h-14 rounded-lg bg-gray_50 flex items-center justify-center text-gray_400">
                  <ImageOff size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-gray_800 truncate">
                    {item.title || "Untitled banner"}
                  </p>
                  <StatusBadge active={active} />
                </div>
                <p className="text-xs text-gray_500 mt-1">
                  {formatPlacement(item.placement)} · {getBannerType(item)}
                </p>
                <p className="text-xs text-gray_400 mt-1">
                  Order {getBannerSortOrder(item)} ·{" "}
                  {formatDate(getBannerCreatedAt(item))}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Availability
                active={Boolean(desktop)}
                label="Desktop image"
              />
              <Availability
                active={Boolean(getBannerMobileImage(item))}
                label="Mobile image"
              />
            </div>
            <div className="mt-4">
              <ActionButtons
                item={item}
                active={active}
                pending={pendingStatusId === getBannerId(item)}
                onPreview={onPreview}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleStatus={onToggleStatus}
              />
            </div>
          </article>
        );
      })}
    </div>
  </>
);

const Availability = ({ active, label }) => (
  <span
    className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
      active
        ? "bg-green-50 text-success_207"
        : "bg-gray_50 text-gray_400"
    }`}
  >
    {label}: {active ? "Yes" : "No"}
  </span>
);

const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
      active
        ? "bg-green-50 text-success_207"
        : "bg-gray_50 text-gray_500"
    }`}
  >
    {active ? "Active" : "Inactive"}
  </span>
);

const ActionButtons = ({
  item,
  active,
  pending,
  onPreview,
  onEdit,
  onDelete,
  onToggleStatus,
}) => (
  <div className="flex flex-wrap justify-end gap-2">
    <button
      type="button"
      onClick={() => onPreview(item)}
      className="p-2 rounded-lg text-gray_500 hover:bg-green-50 hover:text-success_207"
      aria-label="Preview banner"
    >
      <Eye size={16} />
    </button>
    <button
      type="button"
      onClick={() => onEdit(item)}
      className="p-2 rounded-lg text-gray_500 hover:bg-green-50 hover:text-success_207"
      aria-label="Edit banner"
    >
      <Pencil size={16} />
    </button>
    <button
      type="button"
      disabled={pending}
      onClick={() => onToggleStatus(item)}
      className={`p-2 rounded-lg disabled:opacity-50 ${
        active
          ? "text-amber-600 hover:bg-amber-50"
          : "text-success_207 hover:bg-green-50"
      }`}
      aria-label={active ? "Deactivate banner" : "Activate banner"}
    >
      <Power size={16} />
    </button>
    <button
      type="button"
      onClick={() => onDelete(item)}
      className="p-2 rounded-lg text-gray_500 hover:bg-red-50 hover:text-red-500"
      aria-label="Delete banner"
    >
      <Trash2 size={16} />
    </button>
  </div>
);

export default BannerTable;
