const API_URL = (
  import.meta.env.VITE_API_URL || "https://ecobazar-ktbd.onrender.com"
).replace(/\/$/, "");

let cartSyncQueue = Promise.resolve();
let wishlistSyncQueue = Promise.resolve();

const decodeJwtPayload = (token) => {
  try {
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const request = async (path, options = {}, token) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message;
    try {
      const data = responseText ? JSON.parse(responseText) : null;
      message = data?.message ?? data?.error ?? responseText;
    } catch {
      message = responseText;
    }
    const error = new Error(
      message || `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
};

const getItems = (response) => {
  const normalizeEntry = (item) => {
    const product =
      item?.product && typeof item.product === "object" ? item.product : null;
    const merged = product ? { ...product } : { ...item };

    if (product) {
      Object.entries(item).forEach(([key, value]) => {
        if (key === "product" || value === undefined || value === null) return;
        merged[key] = value;
      });
    }

    const productId = product?.id ?? item?.productId ?? item?.id;
    const quantity = Number(item?.quantity ?? product?.quantity ?? 1);
    const price = Number(item?.price ?? product?.price ?? 0);

    return {
      ...merged,
      id: productId,
      productId,
      cartItemId: item?.cartItemId ?? (product ? item.id : undefined),
      price: Number.isFinite(price) ? price : 0,
      quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
    };
  };

  const findCollection = (value, seen = new Set()) => {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object" || seen.has(value)) return null;

    seen.add(value);

    const collectionKeys = [
      "items",
      "cartItems",
      "wishlistItems",
      "cart",
      "wishlist",
      "data",
    ];

    for (const key of collectionKeys) {
      const collection = findCollection(value[key], seen);
      if (collection) return collection;
    }

    return null;
  };

  const collection = findCollection(response);
  return (collection ?? [])
    .map(normalizeEntry)
    .filter((item) => item.id != null);
};

const buildCartSignature = (items) =>
  JSON.stringify(
    (Array.isArray(items) ? items : [])
      .map((item) => ({
        productId: String(item?.productId ?? item?.id ?? ""),
        optionValueId: item?.optionValueId ? String(item.optionValueId) : "",
        quantity: Number(item?.quantity ?? 1),
      }))
      .filter((item) => item.productId)
      .sort((a, b) =>
        `${a.productId}:${a.optionValueId}`.localeCompare(
          `${b.productId}:${b.optionValueId}`,
        ),
      ),
  );

const buildWishlistSignature = (items) =>
  JSON.stringify(
    (Array.isArray(items) ? items : [])
      .map((item) => String(item?.productId ?? item?.id ?? ""))
      .filter(Boolean)
      .sort(),
  );

const enqueueCartSync = (task) => {
  const run = cartSyncQueue.then(task, task);
  cartSyncQueue = run.catch(() => {});
  return run;
};

const enqueueWishlistSync = (task) => {
  const run = wishlistSyncQueue.then(task, task);
  wishlistSyncQueue = run.catch(() => {});
  return run;
};

export const userDataApi = {
  getProfile: (token) => {
    const payload = decodeJwtPayload(token);
    const userId = payload?.id ?? payload?.userId ?? payload?.sub ?? "";

    if (!userId) {
      return Promise.reject(new Error("Unable to determine user ID"));
    }

    return request(`/users/${encodeURIComponent(userId)}`, {}, token);
  },
  getCart: (token) => request("/cart", {}, token),
  clearCart: (token) =>
    enqueueCartSync(() => request("/cart", { method: "DELETE" }, token)),
  addCartItem: (item, token) => {
    const productId = item?.productId ?? item?.id;
    if (!productId) return Promise.resolve(null);

    const payload = {
      productId,
      quantity: Math.min(5, Math.max(1, Number(item?.quantity ?? 1))),
      ...(item?.optionValueId ? { optionValueId: item.optionValueId } : {}),
    };

    return request(
      "/cart/items",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    );
  },
  saveCart: (items, token) =>
    enqueueCartSync(async () => {
      await request("/cart", { method: "DELETE" }, token);

      for (const item of Array.isArray(items) ? items : []) {
        const productId = item?.productId ?? item?.id;
        if (!productId) continue;

        const payload = {
          productId,
          quantity: Math.min(5, Math.max(1, Number(item?.quantity ?? 1))),
          ...(item?.optionValueId ? { optionValueId: item.optionValueId } : {}),
        };

        await request(
          "/cart/items",
          {
            method: "POST",
            body: JSON.stringify(payload),
          },
          token,
        );
      }
    }),
  getWishlist: (token) => request("/wishlist", {}, token),
  saveWishlist: (items, token) =>
    enqueueWishlistSync(async () => {
      await request("/wishlist", { method: "DELETE" }, token);

      for (const item of Array.isArray(items) ? items : []) {
        const productId = item?.productId ?? item?.id;
        if (!productId) continue;

        await request(
          "/wishlist",
          {
            method: "POST",
            body: JSON.stringify({ productId }),
          },
          token,
        );
      }
    }),
  normalizeItems: getItems,
  buildCartSignature,
  buildWishlistSignature,
};
