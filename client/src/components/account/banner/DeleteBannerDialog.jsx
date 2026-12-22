import { Trash2, X } from "lucide-react";

const DeleteBannerDialog = ({ item, deleting, onCancel, onConfirm }) => (
  <div className="fixed inset-0 z-[60] bg-black/45 flex items-center justify-center p-4">
    <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
      <div className="flex items-start justify-between gap-4 p-5 border-b border-gray_100">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
            <Trash2 size={18} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-gray_900">
              Delete banner?
            </h2>
            <p className="text-xs text-gray_500">This action cannot be undone.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-gray_400 hover:bg-gray_50"
          aria-label="Close delete dialog"
        >
          <X size={18} />
        </button>
      </div>
      <div className="p-5">
        <p className="text-sm text-gray_600">
          Delete <strong>{item?.title || "this banner"}</strong>? It will no
          longer appear on the website.
        </p>
        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-gray_100 px-5 py-2.5 text-sm text-gray_700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete banner"}
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default DeleteBannerDialog;
