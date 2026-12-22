const API_URL = (import.meta.env.VITE_API_URL || "https://ecobazar-ktbd.onrender.com").replace(
  /\/$/,
  "",
);

const request = async (path, options = {}) => {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : null;
    } catch {
      responseData = null;
    }

    const message =
      responseData?.message ??
      responseData?.error ??
      responseText ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  if (response.status === 204) return null;

  return response.json();
};

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

export const userApi = {
  getAllUsers: (token) =>
    request("/users", {
      headers: authHeaders(token),
    }),

  getUserById: (id, token) =>
    request(`/users/${encodeURIComponent(id)}`, {
      headers: authHeaders(token),
    }),

  createUser: (payload, token) => {
    const hasImage = payload?.image instanceof File;
    const body = hasImage ? new FormData() : JSON.stringify(payload);

    if (hasImage) {
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          body.append(key, value);
        }
      });
    }

    return request("/users", {
      method: "POST",
      headers: authHeaders(token),
      body,
    });
  },

  updateUser: (id, payload, token) =>
    request(`/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  deleteUser: (id, token) =>
    request(`/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
};
