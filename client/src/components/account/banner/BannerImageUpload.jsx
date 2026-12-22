import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const BannerImageUpload = ({
  label,
  helper,
  existingUrl,
  file,
  removed,
  onFileChange,
  onRemove,
  required,
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const objectUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  useEffect(
    () => () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    },
    [objectUrl],
  );

  const validateAndSet = (selectedFile) => {
    setError("");
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setError("Choose a valid image file.");
      return;
    }
    if (selectedFile.size > MAX_IMAGE_SIZE) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    onFileChange(selectedFile);
  };

  const previewUrl = objectUrl || (!removed ? existingUrl : "");

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <div>
          <p className="text-sm font-medium text-gray_700">
            {label}
            {required && <span className="text-red-500"> *</span>}
          </p>
          <p className="text-xs text-gray_400 mt-0.5">{helper}</p>
        </div>
        {previewUrl && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-600"
          >
            <Trash2 size={14} /> Remove
          </button>
        )}
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          validateAndSet(event.dataTransfer.files?.[0]);
        }}
        className={`relative min-h-[180px] rounded-xl border-2 border-dashed overflow-hidden transition ${
          dragging
            ? "border-success_207 bg-green-50"
            : "border-gray_100 bg-gray_50"
        }`}
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={`${label} preview`}
              className="w-full h-[180px] object-cover"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute inset-x-3 bottom-3 inline-flex items-center justify-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-gray_700 shadow"
            >
              <ImagePlus size={15} /> Replace image
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-5 text-center"
          >
            <span className="w-11 h-11 rounded-full bg-white text-success_207 flex items-center justify-center shadow-sm">
              <UploadCloud size={21} />
            </span>
            <span className="text-sm font-medium text-gray_700">
              Drop an image or click to upload
            </span>
            <span className="text-xs text-gray_400">
              JPG, PNG, WebP or GIF · up to 5 MB
            </span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => validateAndSet(event.target.files?.[0])}
        />
      </div>
      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default BannerImageUpload;
