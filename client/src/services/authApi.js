const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8001/api/v1"
).replace(/\/$/, "");

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const responseText = await response.text();
  let responseData;

  try {
    responseData = responseText ? JSON.parse(responseText) : null;
  } catch {
    responseData = null;
  }

  if (!response.ok) {
    const message =
      responseData?.message ??
      responseData?.error ??
      responseText ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return responseData;
};

const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const findValue = (value, keys, seen = new Set()) => {
  if (!value || typeof value !== "object" || seen.has(value)) return undefined;
  seen.add(value);

  for (const key of keys) {
    if (typeof value[key] === "string") return value[key];
  }

  for (const nestedValue of Object.values(value)) {
    const result = findValue(nestedValue, keys, seen);
    if (result !== undefined) return result;
  }

  return undefined;
};

const findUser = (value, seen = new Set()) => {
  if (!value || typeof value !== "object" || seen.has(value)) return null;
  seen.add(value);

  if (
    typeof value.email === "string" &&
    (typeof value.role === "string" || value.id || value._id)
  ) {
    return value;
  }

  for (const nestedValue of Object.values(value)) {
    const result = findUser(nestedValue, seen);
    if (result) return result;
  }

  return null;
};

export const parseLoginResponse = (response, fallbackEmail = "") => {
  const token =
    findValue(response, ["accessToken", "access_token", "token"]) ?? "";
  const tokenPayload = token ? decodeJwtPayload(token) : null;
  const user = findUser(response);
  const role =
    findValue(response, ["role"]) ??
    tokenPayload?.role ??
    tokenPayload?.userRole ??
    tokenPayload?.user?.role ??
    "customer";

  return {
    token,
    user: {
      ...(user ?? {}),
      id: user?.id ?? user?._id ?? tokenPayload?.id ?? "",
      email: user?.email ?? fallbackEmail,
      role,
    },
    role,
  };
};

export const parseOtpResponse = (response) => ({
  token:
    response?.data?.token ??
    response?.token ??
    findValue(response, ["otpToken", "verificationToken"]) ??
    "",
  email: findValue(response, ["email"]) ?? "",
});

export const authApi = {
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  googleLogin: (payload) =>
    request("/auth/firebase", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resendOtp: (payload) =>
    request("/otp/resend-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyOtp: (payload) =>
    request("/otp/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  changePassword: (payload, token) =>
    request("/auth/change-password", {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }),
  forgotPassword: (payload) =>
    request("/auth/forget-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPassword: (payload, token) =>
    request("/auth/reset-password", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }),
};
