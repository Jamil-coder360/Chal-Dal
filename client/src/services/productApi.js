
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8001/api/v1"
).replace(/\/$/, "");

const CACHE_TTL_MS = 30_000;
const responseCache = new Map();
const inFlightRequests = new Map();

const cachedGet = (path, ttlMs = CACHE_TTL_MS) => {
  const now = Date.now();
  const cached = responseCache.get(path);
  if (cached && now - cached.timestamp < ttlMs) {
    return Promise.resolve(cached.data);
  }

  const pending = inFlightRequests.get(path);
  if (pending) return pending;

  const promise = request(path)
    .then((data) => {
      responseCache.set(path, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(path);
    });

  inFlightRequests.set(path, promise);
  return promise;
};

const clearCacheByPrefix = (prefix) => {
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      message || `Request failed with status ${response.status}`
    );
  }

  if (response.status === 204) return null;

  return response.json();
};

const jsonBody = (data) => ({
  body: JSON.stringify(data),
});

export const productApi = {
  // =========================
  // PRODUCT CRUD
  // =========================

  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return cachedGet(`/products${query ? `?${query}` : ""}`);
  },

  getById: (productId) =>
    cachedGet(`/products/${productId}`),

  getBySlug: (slug) =>
    cachedGet(`/products/slug/${encodeURIComponent(slug)}`),

  create: async (payload) => {
    const res = await request("/products", {
      method: "POST",
      ...jsonBody(payload),
    });
    clearCacheByPrefix("/products");
    return res;
  },

  update: async (productId, payload) => {
    const res = await request(`/products/${productId}`, {
      method: "PATCH",
      ...jsonBody(payload),
    });
    clearCacheByPrefix("/products");
    return res;
  },

  delete: async (productId) => {
    const res = await request(`/products/${productId}`, {
      method: "DELETE",
    });
    clearCacheByPrefix("/products");
    return res;
  },

  // =========================
  // PRODUCT IMAGES
  // =========================

  uploadImages: (productId, files) => {
    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    return request(`/products/${productId}/images`, {
      method: "POST",
      body: formData,
    });
  },

  // =========================
  // PRODUCT VARIANTS
  // =========================

  getVariants: (productId) =>
    request(`/products/${productId}/variants`),

  getVariantById: (productId, variantId) =>
    request(`/products/${productId}/variants/${variantId}`),

  createVariant: (productId, payload) =>
    request(`/products/${productId}/variants`, {
      method: "POST",
      ...jsonBody(payload),
    }),

  updateVariant: (productId, variantId, payload) =>
    request(`/products/${productId}/variants/${variantId}`, {
      method: "PATCH",
      ...jsonBody(payload),
    }),

  deleteVariant: (productId, variantId) =>
    request(`/products/${productId}/variants/${variantId}`, {
      method: "DELETE",
    }),

  // =========================
  // PRODUCT STATUS / STOCK / PRICE
  // =========================

  updateStatus: (productId, payload) =>
    request(`/products/${productId}/status`, {
      method: "PATCH",
      ...jsonBody(payload),
    }),

  updateStock: (productId, payload) =>
    request(`/products/${productId}/stock`, {
      method: "PATCH",
      ...jsonBody(payload),
    }),

  updatePrice: (productId, payload) =>
    request(`/products/${productId}/price`, {
      method: "PATCH",
      ...jsonBody(payload),
    }),

  // =========================
  // PRODUCT FILTERS
  // =========================

  getFeatured: () =>
    request("/products/featured"),

  getBestSelling: () =>
    request("/products/best-selling"),

  getNewArrivals: () =>
    request("/products/new-arrivals"),

  getLowStock: () =>
    request("/products/low-stock"),

  search: (query) =>
    cachedGet(`/products/search?q=${encodeURIComponent(query)}`, 15_000),

  getRelated: (productId) =>
    cachedGet(`/products/related/${productId}`),

  // =========================
  // PRODUCT REVIEWS
  // =========================

  getReviews: (productId) =>
    cachedGet(`/products/${productId}/reviews`, 60_000),

  getAllReviews: () =>
    cachedGet("/reviews", 60_000),

  createReview: async (payload) => {
    const res = await request("/reviews", {
      method: "POST",
      ...jsonBody(payload),
    });
    if (payload?.productId) {
      clearCacheByPrefix(`/products/${payload.productId}/reviews`);
    }
    clearCacheByPrefix("/reviews");
    return res;
  },
};
