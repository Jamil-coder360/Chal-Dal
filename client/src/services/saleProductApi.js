const API_URL = (
  import.meta.env.VITE_API_URL || "https://ecobazar-ktbd.onrender.com"
).replace(/\/$/, "");

const getAuthToken = (token) => {
  if (token) return token;

  try {
    return (
      JSON.parse(localStorage.getItem("ecobazar_backend_session"))?.token ??
      localStorage.getItem("token")
    );
  } catch {
    return localStorage.getItem("token");
  }
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, options);

  if (!response.ok) {
    const responseText = await response.text();
    let message;

    try {
      const responseData = responseText ? JSON.parse(responseText) : null;
      message =
        responseData?.message ??
        responseData?.error ??
        responseText ??
        `Request failed with status ${response.status}`;
    } catch {
      message =
        responseText || `Request failed with status ${response.status}`;
    }

    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
};

export const normalizeSaleProducts = (response) => {
  if (Array.isArray(response)) return response;

  const data = response?.data;
  if (Array.isArray(data)) return data;

  const collections = [
    response?.saleProducts,
    response?.selectedProducts,
    response?.products,
    response?.productIds,
    data?.saleProducts,
    data?.selectedProducts,
    data?.products,
    data?.productIds,
  ];

  return collections.find(Array.isArray) ?? [];
};

export const saleProductApi = {
  getSelected: async () => {
    const response = await fetch(
      `${API_URL}/sale-products`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch sale products");
    }

    return response.json();
  },

  save: async (productIds, token) => {
    const authToken = getAuthToken(token);

    return request("/sale-products", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ productIds }),
    });
  },

  update: async (productId, payload = {}, token) => {
    const authToken = getAuthToken(token);

    return request(`/sale-products/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });
  },

  cancel: async (productId, token) => {
    const authToken = getAuthToken(token);

    return request(`/sale-products/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
  },
};