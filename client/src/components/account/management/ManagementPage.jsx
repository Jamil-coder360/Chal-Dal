import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Eye } from "lucide-react";
import useAdminResource from "../../../hooks/useAdminResource";

const getId = (item) => item?.id ?? item?._id;

const serializeValue = (value) => {
  if (value === undefined || value === null || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
};

const ManagementPage = ({
  resource,
  fetchPath,
  updatePath,
  title,
  singularTitle = title.replace(/s$/, ""),
  description,
  fields,
  columns,
  allowCreate = true,
  allowEdit = true,
  allowDelete = true,
  onView,
}) => {
  const { items, loading, error, mutate } = useAdminResource(
    resource,
    fetchPath,
    updatePath,
  );
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) =>
      columns.some((column) =>
        serializeValue(item[column.key]).toLowerCase().includes(query),
      ),
    );
  }, [columns, items, search]);

  const openCreate = () => {
    setEditingItem(null);
    setActionError("");
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setActionError("");
    setModalOpen(true);
  };
const openView = (item) => {
  if (onView) {
    onView(item);
  }
};

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");

    const form = new FormData(event.currentTarget);
    const payload = {};
    const files = [];
    let fileError = "";

    fields.forEach((field) => {
      if (field.type === "file") {
        const selectedFiles = form
          .getAll(field.name)
          .filter((file) => file instanceof File && file.size > 0);
        if (field.maxFiles && selectedFiles.length > field.maxFiles) {
          fileError = `${field.label} can have up to ${field.maxFiles} files`;
          return;
        }
        files.push(...selectedFiles);
        return;
      }

      const rawValue = form.get(field.name);
      if (
        field.omitIfUncheckedOnCreate &&
        !editingItem &&
        field.type === "checkbox" &&
        rawValue !== "on"
      ) {
        return;
      }
      if (field.omitIfEmpty && rawValue === "") return;
      if (field.type === "number") {
        payload[field.name] = rawValue === "" ? null : Number(rawValue);
      } else if (field.type === "checkbox") {
        payload[field.name] = form.get(field.name) === "on";
      } else {
        payload[field.name] = rawValue;
      }
    });

    if (fileError) {
      setActionError(fileError);
      setSubmitting(false);
      return;
    }

    try {
      await mutate(
        editingItem ? "update" : "create",
        payload,
        editingItem ? getId(editingItem) : undefined,
        files,
      );
      setModalOpen(false);
    } catch (requestError) {
      setActionError(requestError.message || "Unable to save item");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${serializeValue(item[columns[0]?.key])}?`)) {
      return;
    }
    setActionError("");
    try {
      await mutate("delete", null, getId(item));
    } catch (requestError) {
      setActionError(requestError.message || "Unable to delete item");
    }
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-success_207">
            E-commerce Management
          </p>
          <h1 className="text-[24px] sm:text-[28px] font-semibold text-gray_900 leading-[120%]">
            {title}
          </h1>
          <p className="text-sm text-gray_500 mt-1">{description}</p>
        </div>
        {allowCreate && (
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-success_207 px-5 py-3 text-sm font-semibold text-white hover:bg-success_dark transition"
          >
            <Plus size={18} /> Add {singularTitle}
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray_100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray_100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray_500">
            {loading ? "Loading..." : `${filteredItems.length} record(s)`}
          </p>
          <div className="relative w-full sm:w-[280px]">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray_400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              className="w-full rounded-lg border border-gray_100 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-success_207"
            />
          </div>
        </div>

        {actionError && (
          <p className="px-5 py-3 text-sm text-success_error">{actionError}</p>
        )}
        {error ? (
          <p className="px-5 py-8 text-sm text-success_error">{error}</p>
        ) : loading ? (
          <p className="px-5 py-8 text-sm text-gray_500">
            Loading {title.toLowerCase()}...
          </p>
        ) : filteredItems.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray_500">No records found.</p>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray_50 text-gray_700 uppercase text-xs">
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className="px-5 py-3 text-left font-medium"
                      >
                        {column.label}
                      </th>
                    ))}
                    {(onView || allowEdit || allowDelete) && (
                      <th className="px-5 py-3 text-right font-medium">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray_50">
                  {filteredItems.map((item, index) => (
                    <tr key={getId(item) ?? index} className="hover:bg-gray_50">
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className="px-5 py-3.5 text-gray_600"
                        >
                          {column.render
                            ? column.render(item[column.key], item)
                            : serializeValue(item[column.key])}
                        </td>
                      ))}
                      {(onView || allowEdit || allowDelete) && (
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-2">
                            {onView && (
                              <button
                                aria-label="View"
                                onClick={() => openView(item)}
                                className="p-2 rounded-lg text-gray_500 hover:bg-blue-50 hover:text-success_207"
                              >
                                <Eye size={16} />
                              </button>
                            )}
                            {allowEdit && (
                              <button
                                aria-label="Edit"
                                onClick={() => openEdit(item)}
                                className="p-2 rounded-lg text-gray_500 hover:bg-green-50 hover:text-success_207"
                              >
                                <Pencil size={16} />
                              </button>
                            )}
                            {allowDelete && (
                              <button
                                aria-label="Delete"
                                onClick={() => handleDelete(item)}
                                className="p-2 rounded-lg text-gray_500 hover:bg-red-50 hover:text-success_error"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-gray_100">
              {filteredItems.map((item, index) => (
                <div key={getId(item) ?? index} className="px-5 py-4">
                  {columns.map((column) => (
                    <div
                      key={column.key}
                      className="flex items-start justify-between gap-3 py-1"
                    >
                      <span className="text-xs text-gray_400">
                        {column.label}
                      </span>
                      <span className="text-sm text-gray_700 text-right">
                        {column.render
                          ? column.render(item[column.key], item)
                          : serializeValue(item[column.key])}
                      </span>
                    </div>
                  ))}
                  {(allowEdit || allowDelete) && (
                    <div className="flex justify-end gap-2 mt-3">
                      {allowEdit && (
                        <button
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-lg border border-gray_100 text-gray_600"
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      {allowDelete && (
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-lg border border-gray_100 text-success_error"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 p-4 flex items-center justify-center">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray_100">
              <h2 className="text-[18px] font-medium text-gray_900">
                {editingItem ? "Edit" : "Add"} {singularTitle}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray_50"
              >
                <X size={20} />
              </button>
            </div>
            {/* <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map((field) => (
                <label key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
                  <span className="block text-sm font-medium text-gray_700 mb-1">{field.label}</span>
                  {field.type === "textarea" ? (
                    <textarea name={field.name} defaultValue={editingItem?.[field.name] ?? ""} required={field.required} rows="4" className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207" />
                  ) : field.type === "select" ? (
                    <select name={field.name} defaultValue={editingItem?.[field.name] ?? field.options?.[0]?.value ?? ""} required={field.required} className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207">
                      {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  ) : field.type === "checkbox" ? (
                    <input type="checkbox" name={field.name} defaultChecked={Boolean(editingItem?.[field.name])} className="w-4 h-4 accent-[#00B207]" />
                  ) : (
                    <input type={field.type ?? "text"} name={field.name} defaultValue={editingItem?.[field.name] ?? ""} required={field.required} step={field.step} className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207" />
                  )}
                </label>
              ))}
              {actionError && <p className="sm:col-span-2 text-sm text-success_error">{actionError}</p>}
              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-full border border-gray_100 text-sm text-gray_700">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-full bg-success_207 text-sm font-semibold text-white disabled:opacity-60">
                  {submitting ? "Saving..." : editingItem ? "Save Changes" : "Create"}
                </button>
              </div>
            </form> */}

            <form
              onSubmit={handleSubmit}
              className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {fields.map((field) => (
                <div
                  key={field.name}
                  className={
                    field.type === "textarea"
                      ? "sm:col-span-2"
                      : "flex flex-col gap-1.5"
                  }
                >
                  <label className="text-sm font-medium text-gray_700">
                    {field.label}
                    {field.required && <span className="text-red-500"> *</span>}
                  </label>

                  {field.type === "select" ? (
                    <select
                      name={field.name}
                      defaultValue={
                        (field.getValue && editingItem
                          ? field.getValue(editingItem)
                          : editingItem?.[field.name]) ?? ""
                      }
                      required={field.required}
                      className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207"
                    >
                      <option value="">Select {field.label}</option>

                      {(field.options ?? []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "checkbox" ? (
                    <label className="flex items-center gap-2 py-2">
                      <input
                        type="checkbox"
                        name={field.name}
                        defaultChecked={Boolean(editingItem?.[field.name])}
                        className="h-4 w-4 accent-green-600"
                      />
                      <span className="text-sm text-gray_700">
                        {field.label}
                      </span>
                    </label>
                  ) : field.type === "file" ? (
                    <div className="flex flex-col gap-2">
                      {(editingItem?.images?.length > 0 ||
                        editingItem?.[field.name]) && (
                        <div className="flex flex-wrap gap-2">
                          {(editingItem.images ?? [editingItem[field.name]])
                            .map((image, index) => {
                            const imageUrl =
                              typeof image === "string" ? image : image?.url;
                            return imageUrl ? (
                              <img
                                key={image?.id ?? index}
                                src={imageUrl}
                                alt={`Current product image ${index + 1}`}
                                className="h-16 w-16 rounded-lg object-cover border border-gray_100"
                              />
                            ) : null;
                            })
                          }
                        </div>
                      )}
                      <input
                        type="file"
                        name={field.name}
                        accept={field.accept}
                        multiple={field.multiple}
                        required={field.required}
                        className="w-full border border-gray_100 rounded-lg px-3 py-2 text-sm outline-none focus:border-success_207"
                      />
                      {field.maxFiles && (
                        <span className="text-xs text-gray_400">
                          Select up to {field.maxFiles} images
                        </span>
                      )}
                    </div>
                  ) : field.type === "textarea" ? (
                    <textarea
                      name={field.name}
                      defaultValue={editingItem?.[field.name] ?? ""}
                      required={field.required}
                      rows={4}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207 resize-none"
                    />
                  ) : (
                    <input
                      type={field.type || "text"}
                      name={field.name}
                      defaultValue={editingItem?.[field.name] ?? ""}
                      required={field.required}
                      step={field.step}
                      pattern={field.pattern}
                      title={field.title}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className="w-full border border-gray_100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-success_207"
                    />
                  )}
                </div>
              ))}

              {actionError && (
                <p className="sm:col-span-2 text-sm text-red-500">
                  {actionError}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-gray_100 text-sm text-gray_700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full bg-success_207 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default ManagementPage;
