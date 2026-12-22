import { useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import useBanners from "../../../hooks/useBanners";
import BannerForm from "../banner/BannerForm";
import BannerPlacementOverview from "../banner/BannerPlacementOverview";
import BannerPreview from "../banner/BannerPreview";
import BannerTable from "../banner/BannerTable";
import DeleteBannerDialog from "../banner/DeleteBannerDialog";
import {
  BANNER_TYPES,
  PLACEMENTS,
  formatPlacement,
  getBannerDesktopImage,
  getBannerId,
  getBannerMobileImage,
  getBannerPlacement,
  getBannerStatus,
  getBannerType,
} from "../banner/bannerConstants";

const PAGE_SIZE = 8;

const BannerManagement = () => {
  const {
    items,
    loading,
    error,
    reload,
    create,
    update,
    remove,
    toggleStatus,
  } = useBanners();
  const [search, setSearch] = useState("");
  const [placement, setPlacement] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingStatusId, setPendingStatusId] = useState(null);
  const [actionError, setActionError] = useState("");
  const listRef = useRef(null);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.title ?? "")
          .toLowerCase()
          .includes(query);
      const matchesPlacement =
        !placement || getBannerPlacement(item) === placement;
      const matchesType =
        !type || getBannerType(item).toLowerCase() === type.toLowerCase();
      const matchesStatus =
        !status ||
        (status === "active"
          ? getBannerStatus(item)
          : !getBannerStatus(item));
      return (
        matchesSearch &&
        matchesPlacement &&
        matchesType &&
        matchesStatus
      );
    });
  }, [items, placement, search, status, type]);

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visibleItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const openCreate = () => {
    setEditingItem(null);
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setActionError("");
    setFormOpen(true);
  };

  const handleSave = async (payload, files) => {
    setSubmitting(true);
    setActionError("");
    try {
      if (editingItem) {
        await update(getBannerId(editingItem), payload, files);
        toast.success("Banner updated successfully.");
      } else {
        await create(payload, files);
        toast.success("Banner created successfully.");
      }
      setFormOpen(false);
      setEditingItem(null);
    } catch (requestError) {
      setActionError(requestError.message || "Unable to save banner");
      toast.error(requestError.message || "Unable to save banner");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    setActionError("");
    try {
      await remove(getBannerId(deleteItem));
      toast.success("Banner deleted.");
      setDeleteItem(null);
    } catch (requestError) {
      setActionError(requestError.message || "Unable to delete banner");
      toast.error(requestError.message || "Unable to delete banner");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const id = getBannerId(item);
    setPendingStatusId(id);
    setActionError("");
    try {
      await toggleStatus(id, !getBannerStatus(item));
      toast.success(
        getBannerStatus(item) ? "Banner deactivated." : "Banner activated.",
      );
    } catch (requestError) {
      setActionError(requestError.message || "Unable to update banner status");
      toast.error(requestError.message || "Unable to update banner status");
    } finally {
      setPendingStatusId(null);
    }
  };

  const managePlacement = (value) => {
    setPlacement(value);
    setPage(1);
    window.requestAnimationFrame(() =>
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  const clearFilters = () => {
    setSearch("");
    setPlacement("");
    setType("");
    setStatus("");
    setPage(1);
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-success_207">
            Website content
          </p>
          <h1 className="text-[24px] sm:text-[28px] font-semibold text-gray_900">
            Banner management
          </h1>
          <p className="text-sm text-gray_500 mt-1">
            Create and control promotional banners across the entire storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-success_207 px-5 py-3 text-sm font-semibold text-white hover:bg-success_dark transition"
        >
          <Plus size={18} /> Create banner
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-red-700">
              Unable to load banners
            </p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600"
          >
            <RotateCcw size={14} /> Retry
          </button>
        </div>
      )}

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </p>
      )}

      <BannerPlacementOverview
        items={items}
        onManage={managePlacement}
      />

      <section
        ref={listRef}
        className="scroll-mt-5 rounded-xl border border-gray_100 bg-white shadow-sm overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray_100">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray_900">
                All banners
              </h2>
              <p className="text-xs text-gray_500 mt-1">
                {loading
                  ? "Loading..."
                  : `${filteredItems.length} banner${filteredItems.length === 1 ? "" : "s"} found`}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:flex gap-2">
              <div className="relative sm:col-span-2 xl:w-[240px]">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray_400"
                />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search title..."
                  className="w-full rounded-lg border border-gray_100 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-success_207"
                />
              </div>
              <select
                value={placement}
                onChange={(event) => {
                  setPlacement(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-gray_100 px-3 py-2.5 text-sm text-gray_600 outline-none focus:border-success_207"
              >
                <option value="">All placements</option>
                {PLACEMENTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <select
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-gray_100 px-3 py-2.5 text-sm text-gray_600 outline-none focus:border-success_207"
              >
                <option value="">All types</option>
                {BANNER_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-gray_100 px-3 py-2.5 text-sm text-gray_600 outline-none focus:border-success_207"
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {(search || placement || type || status) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray_100 px-3 py-2.5 text-sm text-gray_500 hover:text-gray_700"
                >
                  <X size={15} /> Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <BannerLoadingSkeleton />
        ) : filteredItems.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <span className="w-12 h-12 rounded-full bg-gray_50 text-gray_400 flex items-center justify-center mx-auto">
              <SlidersHorizontal size={21} />
            </span>
            <p className="mt-3 text-sm font-medium text-gray_700">
              No banners found
            </p>
            <p className="text-xs text-gray_400 mt-1">
              Adjust the filters or create a new banner.
            </p>
          </div>
        ) : (
          <BannerTable
            items={visibleItems}
            pendingStatusId={pendingStatusId}
            onPreview={(item) => {
              setPreviewItem(item);
              setPreviewDevice("desktop");
            }}
            onEdit={openEdit}
            onDelete={setDeleteItem}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {!loading && filteredItems.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray_100">
            <p className="text-xs text-gray_500">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredItems.length)} of{" "}
              {filteredItems.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="p-2 rounded-lg border border-gray_100 text-gray_600 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-medium text-gray_600">
                Page {safePage} of {pageCount}
              </span>
              <button
                type="button"
                disabled={page === pageCount}
                onClick={() =>
                  setPage((current) => Math.min(pageCount, current + 1))
                }
                className="p-2 rounded-lg border border-gray_100 text-gray_600 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {formOpen && (
        <BannerForm
          item={editingItem}
          submitting={submitting}
          submitError={actionError}
          onCancel={() => {
            setFormOpen(false);
            setEditingItem(null);
          }}
          onSubmit={handleSave}
        />
      )}

      {previewItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray_100">
              <div>
                <p className="text-xs text-success_207 font-medium">
                  {formatPlacement(getBannerPlacement(previewItem))}
                </p>
                <h2 className="text-lg font-semibold text-gray_900">
                  {previewItem.title || "Banner preview"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-2 rounded-lg text-gray_500 hover:bg-gray_50"
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              <BannerPreview
                values={previewItem}
                desktopUrl={getBannerDesktopImage(previewItem)}
                mobileUrl={getBannerMobileImage(previewItem)}
                device={previewDevice}
                onDeviceChange={setPreviewDevice}
              />
            </div>
          </div>
        </div>
      )}

      {deleteItem && (
        <DeleteBannerDialog
          item={deleteItem}
          deleting={deleting}
          onCancel={() => setDeleteItem(null)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
};

const BannerLoadingSkeleton = () => (
  <div className="p-5 animate-pulse">
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-[1fr_120px_100px_90px] gap-4 items-center"
        >
          <div className="h-10 rounded-lg bg-gray_50" />
          <div className="h-4 rounded bg-gray_50" />
          <div className="h-4 rounded bg-gray_50" />
          <div className="h-8 rounded-lg bg-gray_50" />
        </div>
      ))}
    </div>
  </div>
);

export default BannerManagement;
