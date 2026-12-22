const API_URL = (
  import.meta.env.VITE_API_URL || "https://ecobazar-ktbd.onrender.com"
).replace(/\/$/, "");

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

export const adminApi = {
  getAll: (resource, token, path) =>
    request(path ?? `/${resource}`, { headers: authHeaders(token) }),
  getById: (resource, id, token) =>
    request(`/${resource}/${encodeURIComponent(id)}`, {
      headers: authHeaders(token),
    }),
  create: (resource, payload, token, files = []) => {
    if (files.length > 0 && resource === "categories") {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      formData.append("image", files[0]);

      return request(`/${resource}`, {
        method: "POST",
        headers: authHeaders(token),
        body: formData,
      });
    }

    return request(`/${resource}`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },
  update: (resource, id, payload, token, files = [], path) => {
    const targetPath = path ?? `/${resource}/${encodeURIComponent(id)}`;

    if (files.length > 0 && resource === "categories") {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      formData.append("image", files[0]);

      return request(targetPath, {
        method: "PATCH",
        headers: authHeaders(token),
        body: formData,
      });
    }

    return request(targetPath, {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },
  remove: (resource, id, token) =>
    request(`/${resource}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
  uploadImages: (resource, id, files, token) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    return request(`/${resource}/${encodeURIComponent(id)}/images`, {
      method: "POST",
      headers: authHeaders(token),
      body: formData,
    });
  },
};
