import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../../context/AuthContext";
import useAdminResource from "../../../hooks/useAdminResource";
import {
  normalizeSaleProducts,
  saleProductApi,
} from "../../../services/saleProductApi";

const MAX_SALE_PRODUCTS = 4;

const getProductId = (product) =>
  product?.productId ?? product?.id ?? product?._id;

const getProductImage = (product) =>
  product?.image ??
  product?.thumbnail ??
  product?.images?.[0]?.url ??
  product?.images?.[0];

const SaleProduct = () => {
  const { user, token } = useContext(AuthContext);
  const { items: products, loading, error } = useAdminResource("products");
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedDetails, setSelectedDetails] = useState([]);
  const [loadingSelected, setLoadingSelected] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelingId, setCancelingId] = useState(null);
  const [search, setSearch] = useState("");

  const loadSelected = useCallback(async () => {
    setLoadingSelected(true);
    try {
      const response = await saleProductApi.getSelected();
      const selected = normalizeSaleProducts(response);
      setSelectedDetails(selected);
      setSelectedIds(
        selected
          .map((item) =>
            typeof item === "object" ? getProductId(item) : item,
          )
          .filter(Boolean),
      );
    } catch (requestError) {
      setSelectedDetails([]);
      setSelectedIds([]);
      toast.error(requestError.message || "Unable to load sale products");
    } finally {
      setLoadingSelected(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadSelected);
  }, [loadSelected]);

  const selectedProducts = useMemo(() => {
    const detailsById = new Map(
      selectedDetails
        .filter((item) => typeof item === "object")
        .map((item) => [
          String(getProductId(item)),
          item.product ?? item,
        ]),
    );

    return selectedIds
      .map((id) =>
        products.find((item) => String(getProductId(item)) === String(id)) ??
        detailsById.get(String(id)),
      )
      .filter(Boolean);
  }, [products, selectedDetails, selectedIds]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      String(product.name ?? "")
        .toLowerCase()
        .includes(query),
    );
  }, [products, search]);

  const toggleProduct = (id) => {
    setSelectedIds((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= MAX_SALE_PRODUCTS) {
        toast.error(`You can select up to ${MAX_SALE_PRODUCTS} products.`);
        return current;
      }
      return [...current, id];
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const authToken =
        token ?? (user ? await user.getIdToken() : null);
      await saleProductApi.save(selectedIds, authToken);

      toast.success("Sale products updated.");
      await loadSelected();
    } catch (requestError) {
      toast.error(requestError.message || "Unable to save sale products");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (productId) => {
    setCancelingId(productId);
    try {
      const authToken =
        token ?? (user ? await user.getIdToken() : null);
      await saleProductApi.cancel(productId, authToken);
      setSelectedIds((current) =>
        current.filter((id) => id !== productId),
      );
      toast.success("Sale product canceled.");
      await loadSelected();
    } catch (requestError) {
      toast.error(requestError.message || "Unable to cancel sale product");
    } finally {
      setCancelingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Sale Products</h2>
        <p className="mt-1 text-sm text-gray-500">
          Select up to {MAX_SALE_PRODUCTS} products for the Grocery Filter card.
        </p>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products"
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500"
            />
          </div>
          <span className="text-sm text-gray-500">
            {selectedIds.length}/{MAX_SALE_PRODUCTS} selected
          </span>
        </div>

        {loading || loadingSelected ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading products...
          </p>
        ) : error ? (
          <p className="py-8 text-center text-sm text-red-500">{error}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredProducts.map((product) => {
              const id = getProductId(product);
              const checked = selectedIds.includes(id);
              const image = getProductImage(product);

              return (
                <label
                  key={id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    checked
                      ? "border-green-500 bg-green-50"
                      : "border-gray-100 hover:border-green-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProduct(id)}
                    className="h-4 w-4 accent-green-600"
                  />
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {product.name}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      ${Number(product.price ?? 0).toFixed(2)}
                      {product.originalPrice ? (
                        <span className="ml-2 text-xs text-gray-400 line-through">
                          ${Number(product.originalPrice).toFixed(2)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loadingSelected}
            className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save sale products"}
          </button>
        </div>
      </div>

      {selectedProducts.length > 0 && (
        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <h3 className="mb-3 font-semibold text-gray-900">Selected preview</h3>
          <div className="space-y-2">
            {selectedProducts.map((product) => {
              const productId = getProductId(product);
              const canceling = cancelingId === productId;

              return (
                <div
                  key={productId}
                  className="flex items-center gap-3 rounded-lg bg-gray-50 p-3"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-500">
                    {product.name} - $
                    {Number(product.price ?? 0).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCancel(productId)}
                    disabled={canceling || saving}
                    className="shrink-0 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {canceling ? "Canceling..." : "Cancel"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SaleProduct;