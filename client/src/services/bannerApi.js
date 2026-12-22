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
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
};

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

const toFormData = (payload, files = {}) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  Object.entries(files).forEach(([key, file]) => {
    if (file instanceof File) formData.append(key, file);
  });

  return formData;
};

export const bannerApi = {
  getAll: (token) =>
    request("/banners", { headers: authHeaders(token) }),
  getById: (id, token) =>
    request(`/banners/${encodeURIComponent(id)}`, {
      headers: authHeaders(token),
    }),
  getByPlacement: (placement, token) =>
    request(`/banners/placement/${encodeURIComponent(placement)}`, {
      headers: authHeaders(token),
    }),
  create: (payload, files, token) => {
    const hasFiles = Object.values(files ?? {}).some(
      (file) => file instanceof File,
    );
    return request("/banners", {
      method: "POST",
      headers: authHeaders(token),
      body: hasFiles
        ? toFormData(payload, files)
        : JSON.stringify(payload),
    });
  },
  update: (id, payload, files, token) => {
    const hasFiles = Object.values(files ?? {}).some(
      (file) => file instanceof File,
    );
    const hasImageRemoval =
      payload.removeDesktopImage === true ||
      payload.removeMobileImage === true;

    return request(`/banners/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: authHeaders(token),
      body:
        hasFiles || hasImageRemoval
          ? toFormData(payload, files)
          : JSON.stringify(payload),
    });
  },
  remove: (id, token) =>
    request(`/banners/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
  updateStatus: async (id, status, token) => {
    try {
      return await request(`/banners/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers: authHeaders(token),
        body: JSON.stringify({ status }),
      });
    } catch (error) {
      if (error.status !== 404) throw error;

      return request(`/banners/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: authHeaders(token),
        body: JSON.stringify({ status }),
      });
    }
  },
};
