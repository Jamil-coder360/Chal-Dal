import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { accountApi } from "../services/accountApi";

const useAccountData = () => {
  const { user, token, role, setBackendSession } = useContext(AuthContext);
  const [profile, setProfile] = useState(user ?? null);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tokenPayload = useMemo(() => {
    try {
      const payload = token?.split(".")[1];
      if (!payload) return null;
      const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }, [token]);

  const userId =
    user?.id ??
    user?._id ??
    tokenPayload?.id ??
    tokenPayload?.userId ??
    tokenPayload?.sub ??
    "";

  const load = useCallback(async () => {
    if (!token || !userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const [profileResponse, addressResponse, orderResponse, zoneResponse] =
        await Promise.all([
          accountApi.getProfile(userId, token),
          accountApi.getAddresses(token),
          accountApi.getOrders(token),
          accountApi.getZones(),
        ]);

      setProfile(accountApi.normalizeObject(profileResponse));
      setAddresses(accountApi.normalizeCollection(addressResponse));
      setOrders(accountApi.normalizeCollection(orderResponse));
      setZones(accountApi.normalizeCollection(zoneResponse));
    } catch (requestError) {
      setError(requestError.message || "Unable to load account data");
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const saveProfile = async (payload) => {
    const { profile: profileFile, ...profilePayload } = payload;
    let profileUrl;
    if (profileFile instanceof File) {
      profileUrl = await accountApi.uploadProfile(profileFile, token);
    }
    const response = await accountApi.updateProfile(
      userId,
      {
        ...profilePayload,
        ...(profileUrl ? { profile: profileUrl } : {}),
      },
      token,
    );
    const updated = accountApi.normalizeObject(response);
    setProfile(updated);
    setBackendSession({
      token,
      user: updated,
      role,
    });
    return updated;
  };

  const saveAddress = async (payload) => {
    const current = addresses[0];
    const response = current
      ? await accountApi.updateAddress(current.id ?? current._id, payload, token)
      : await accountApi.createAddress(payload, token);
    const savedAddress = accountApi.normalizeObject(response);
    setAddresses((currentAddresses) =>
      current
        ? currentAddresses.map((item, index) =>
            index === 0 ? savedAddress : item,
          )
        : [savedAddress, ...currentAddresses],
    );
    return savedAddress;
  };

  const primaryAddress = useMemo(() => addresses[0] ?? null, [addresses]);

  return {
    profile,
    addresses,
    primaryAddress,
    orders,
    zones,
    loading,
    error,
    reload: load,
    saveProfile,
    saveAddress,
  };
};

export default useAccountData;
