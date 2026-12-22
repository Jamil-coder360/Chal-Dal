import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import BannerImageUpload from "./BannerImageUpload";
import BannerPreview from "./BannerPreview";
import {
  BANNER_TYPES,
  PLACEMENTS,
  getBannerDesktopImage,
  getBannerMobileImage,
  getBannerPlacement,
  getBannerSortOrder,
  getBannerStatus,
  getBannerType,
  toDateInput,
} from "./bannerConstants";

const EMPTY_VALUES = {
  title: "",
  subtitle: "",
  description: "",
  badgeText: "",
  buttonText: "",
  buttonLink: "",
  productSlug: "",
  discountText: "",
  placement: "",
  type: "",
  startDate: "",
  endDate: "",
  sortOrder: 0,
  status: true,
};

const getInitialValues = (item) =>
  item
    ? {
        title: item.title ?? "",
        subtitle: item.subtitle ?? "",
        description: item.description ?? "",
        badgeText: item.badgeText ?? item.badge ?? "",
        buttonText: item.buttonText ?? item.ctaText ?? "",
        buttonLink: item.buttonLink ?? item.ctaLink ?? "",
        productSlug: item.productSlug ?? "",
        discountText: item.discountText ?? "",
        placement: getBannerPlacement(item),
        type: getBannerType(item),
        startDate: toDateInput(item.startDate ?? item.startsAt),
        endDate: toDateInput(item.endDate ?? item.endsAt),
        sortOrder: getBannerSortOrder(item),
        status: getBannerStatus(item),
      }
    : { ...EMPTY_VALUES };

const formInputClass =
  "w-full rounded-lg border border-gray_100 px-3 py-2.5 text-sm outline-none focus:border-success_207";

const BannerForm = ({ item, onCancel, onSubmit, submitting, submitError }) => {
  const [values, setValues] = useState(() => getInitialValues(item));
  const [desktopFile, setDesktopFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);
  const [desktopRemoved, setDesktopRemoved] = useState(false);
  const [mobileRemoved, setMobileRemoved] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [error, setError] = useState("");

  const desktopUrl = useMemo(
    () =>
      desktopFile
        ? URL.createObjectURL(desktopFile)
        : desktopRemoved
          ? ""
          : getBannerDesktopImage(item),
    [desktopFile, desktopRemoved, item],
  );
  const mobileUrl = useMemo(
    () =>
      mobileFile
        ? URL.createObjectURL(mobileFile)
        : mobileRemoved
          ? ""
          : getBannerMobileImage(item),
    [mobileFile, mobileRemoved, item],
  );

  useEffect(
    () => () => {
      if (desktopUrl?.startsWith("blob:")) URL.revokeObjectURL(desktopUrl);
      if (mobileUrl?.startsWith("blob:")) URL.revokeObjectURL(mobileUrl);
    },
    [desktopUrl, mobileUrl],
  );

  const updateValue = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    // if (!values.title.trim()) {
    //   setError("Banner title is required.");
    //   return;
    // }
    if (!values.placement || !values.type) {
      setError("Placement and banner type are required.");
      return;
    }
    if (!desktopFile && (!getBannerDesktopImage(item) || desktopRemoved)) {
      setError("A desktop banner image is required.");
      return;
    }
    if (
      values.startDate &&
      values.endDate &&
      new Date(values.endDate) < new Date(values.startDate)
    ) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const payload = {
      ...values,
      sortOrder: Number(values.sortOrder || 0),
      desktopImage: desktopFile
        ? undefined
        : desktopRemoved
          ? ""
          : getBannerDesktopImage(item),
      mobileImage: mobileFile
        ? undefined
        : mobileRemoved
          ? ""
          : getBannerMobileImage(item),
      removeDesktopImage: desktopRemoved,
      removeMobileImage: mobileRemoved,
    };

    onSubmit(payload, {
      desktopImage: desktopFile,
      mobileImage: mobileFile,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
      <div className="w-full max-w-[1120px] h-full bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-gray_100">
          <div>
            <p className="text-xs font-medium text-success_207">
              Banner management
            </p>
            <h2 className="text-xl font-semibold text-gray_900">
              {item ? "Edit banner" : "Create banner"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-gray_500 hover:bg-gray_50"
            aria-label="Close banner form"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)] gap-7">
            <div className="space-y-7">
              <section>
                <h3 className="text-sm font-semibold text-gray_900 mb-4">
                  Basic information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Banner title" required>
                    <input
                      value={values.title}
                      onChange={(event) => updateValue("title", event.target.value)}
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Subtitle">
                    <input
                      value={values.subtitle}
                      onChange={(event) =>
                        updateValue("subtitle", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Badge text">
                    <input
                      value={values.badgeText}
                      onChange={(event) =>
                        updateValue("badgeText", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Discount text">
                    <input
                      value={values.discountText}
                      onChange={(event) =>
                        updateValue("discountText", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Button text">
                    <input
                      value={values.buttonText}
                      onChange={(event) =>
                        updateValue("buttonText", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Button link">
                    <input
                      value={values.buttonLink}
                      onChange={(event) =>
                        updateValue("buttonLink", event.target.value)
                      }
                      placeholder="/shop"
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Product slug">
                    <input
                      value={values.productSlug}
                      onChange={(event) =>
                        updateValue("productSlug", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Description" full>
                    <textarea
                      value={values.description}
                      onChange={(event) =>
                        updateValue("description", event.target.value)
                      }
                      rows={3}
                      className={`${formInputClass} resize-none`}
                    />
                  </Field>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray_900 mb-4">
                  Banner images
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <BannerImageUpload
                    label="Desktop banner"
                    helper="Recommended 1920 × 800"
                    existingUrl={getBannerDesktopImage(item)}
                    file={desktopFile}
                    removed={desktopRemoved}
                    required
                    onFileChange={(file) => {
                      setDesktopFile(file);
                      setDesktopRemoved(false);
                    }}
                    onRemove={() => {
                      setDesktopFile(null);
                      setDesktopRemoved(true);
                    }}
                  />
                  <BannerImageUpload
                    label="Mobile banner"
                    helper="Recommended 750 × 1000"
                    existingUrl={getBannerMobileImage(item)}
                    file={mobileFile}
                    removed={mobileRemoved}
                    onFileChange={(file) => {
                      setMobileFile(file);
                      setMobileRemoved(false);
                    }}
                    onRemove={() => {
                      setMobileFile(null);
                      setMobileRemoved(true);
                    }}
                  />
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray_900 mb-4">
                  Placement and scheduling
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Placement" required>
                    <select
                      value={values.placement}
                      onChange={(event) =>
                        updateValue("placement", event.target.value)
                      }
                      className={formInputClass}
                    >
                      <option value="">Select placement</option>
                      {PLACEMENTS.map((placement) => (
                        <option key={placement.value} value={placement.value}>
                          {placement.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Banner type" required>
                    <select
                      value={values.type}
                      onChange={(event) =>
                        updateValue("type", event.target.value)
                      }
                      className={formInputClass}
                    >
                      <option value="">Select type</option>
                      {BANNER_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Start date">
                    <input
                      type="date"
                      value={values.startDate}
                      onChange={(event) =>
                        updateValue("startDate", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="End date">
                    <input
                      type="date"
                      value={values.endDate}
                      min={values.startDate || undefined}
                      onChange={(event) =>
                        updateValue("endDate", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <Field label="Display order">
                    <input
                      type="number"
                      min="0"
                      value={values.sortOrder}
                      onChange={(event) =>
                        updateValue("sortOrder", event.target.value)
                      }
                      className={formInputClass}
                    />
                  </Field>
                  <label className="flex items-center gap-3 rounded-lg border border-gray_100 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={values.status}
                      onChange={(event) =>
                        updateValue("status", event.target.checked)
                      }
                      className="h-4 w-4 accent-[#00B207]"
                    />
                    <span>
                      <span className="block text-sm font-medium text-gray_700">
                        Banner active
                      </span>
                      <span className="text-xs text-gray_400">
                        Publish this banner immediately
                      </span>
                    </span>
                  </label>
                </div>
              </section>
            </div>

            <div className="xl:sticky xl:top-0 xl:self-start">
              <BannerPreview
                values={values}
                desktopUrl={desktopUrl}
                mobileUrl={mobileUrl}
                device={device}
                onDeviceChange={setDevice}
              />
            </div>
          </div>

          {(error || submitError) && (
            <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error || submitError}
            </p>
          )}

          <div className="mt-7 flex justify-end gap-3 border-t border-gray_100 pt-5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-gray_100 px-5 py-2.5 text-sm font-medium text-gray_700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-success_207 px-6 py-2.5 text-sm font-semibold text-white hover:bg-success_dark disabled:opacity-60"
            >
              {submitting ? "Saving..." : item ? "Save changes" : "Create banner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Field = ({ label, required, full, children }) => (
  <label className={full ? "sm:col-span-2" : ""}>
    <span className="block text-sm font-medium text-gray_700 mb-1.5">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </span>
    {children}
  </label>
);

export default BannerForm;
