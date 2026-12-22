const API_URL = (
  import.meta.env.VITE_API_URL).replace(/\/$/, "");

const request = async (path, options = {}, token) => {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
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
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
};

const normalizeCollection = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.addresses)) return response.addresses;
  if (Array.isArray(response?.orders)) return response.orders;
  if (Array.isArray(response?.zones)) return response.zones;
  return [];
};

const normalizeObject = (response) =>
  response?.data?.user ??
  response?.data ??
  response?.user ??
  response;

const firstString = (...values) =>
  values
    .find((value) => typeof value === "string" && value.trim().length > 0)
    ?.trim() ?? "";

const firstId = (...values) => {
  const found = values.find(
    (value) =>
      (typeof value === "string" && value.trim().length > 0) ||
      typeof value === "number",
  );
  return found === undefined ? "" : String(found).trim();
};

const isSafeHttpUrl = (value) => {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const extractPaymentInfo = (response) => {
  const data = response?.data ?? response;
  const payment = data?.payment ?? response?.payment ?? data;
  const session = data?.session ?? response?.session ?? payment?.session;
  const paymentIntent =
    data?.paymentIntent ?? response?.paymentIntent ?? payment?.paymentIntent;

  const rawUrl = firstString(
    payment?.checkoutUrl,
    payment?.sessionUrl,
    payment?.paymentUrl,
    payment?.redirectUrl,
    payment?.url,
    session?.url,
    data?.checkoutUrl,
    data?.sessionUrl,
    data?.paymentUrl,
    data?.redirectUrl,
    data?.url,
    response?.checkoutUrl,
    response?.sessionUrl,
    response?.paymentUrl,
    response?.redirectUrl,
    response?.url,
  );

  const clientSecret = firstString(
    payment?.clientSecret,
    payment?.client_secret,
    paymentIntent?.client_secret,
    paymentIntent?.clientSecret,
    data?.clientSecret,
    data?.client_secret,
    response?.clientSecret,
    response?.client_secret,
  );

  const paymentId = firstId(
    payment?.id,
    payment?._id,
    payment?.paymentId,
    data?.paymentId,
    data?.id,
    data?._id,
    response?.paymentId,
    response?.id,
  );

  const status = firstString(
    payment?.status,
    data?.status,
    response?.status,
  ).toLowerCase();

  return {
    payment,
    paymentId,
    checkoutUrl: isSafeHttpUrl(rawUrl) ? rawUrl : "",
    clientSecret,
    status,
  };
};

export const accountApi = {
  getProfile: (id, token) =>
    request(`/users/${encodeURIComponent(id)}`, {}, token),
  updateProfile: (id, payload, token) =>
    request(
      `/users/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      token,
    ),
  uploadProfile: async (file, token) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await request(
      "/uploads/single",
      {
        method: "POST",
        body: formData,
      },
      token,
    );
    return response?.data?.profile ?? response?.profile ?? "";
  },
  getAddresses: (token) => request("/addresses", {}, token),
  createAddress: (payload, token) =>
    request(
      "/addresses",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    ),
  updateAddress: (id, payload, token) =>
    request(
      `/addresses/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      token,
    ),
  getOrders: (token) => request("/orders/my", {}, token),
  
  getOrderById: (orderId, token) =>
  request(
    `/orders/${encodeURIComponent(orderId)}`,
    {},
    token,
  ),
  createOrder: (payload, token) =>
    request(
      "/orders",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    ),
  createPayment: (payload, token) =>
    request(
      "/payments",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    ),
    verifyCheckoutSession: (sessionId, token) =>
  request(
    `/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
    {},
    token
  ),
  getMyPayments: (token) => request("/payments", {}, token),
  getPaymentById: (paymentId, token) =>
    request(`/payments/${encodeURIComponent(paymentId)}`, {}, token),
  getZones: () => request("/delivery-zones"),
  extractPaymentInfo,
  normalizeCollection,
  normalizeObject,
};
