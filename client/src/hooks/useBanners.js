import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { bannerApi } from "../services/bannerApi";
import { getBannerId } from "../components/account/banner/bannerConstants";

const getCollection = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.banners)) return response.banners;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.banners)) return response.data.banners;
  return [];
};

const getResponseData = (response) =>
  response?.banner ??
  response?.data?.banner ??
  response?.data ??
  response;

const useBanners = () => {
  const { user, token } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const lastLoadRef = useRef(null);

  const getAuthToken = useCallback(
    async () => token ?? (user ? user.getIdToken() : null),
    [token, user],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await bannerApi.getAll(await getAuthToken());
      setItems(getCollection(response));
    } catch (requestError) {
      setItems([]);
      setError(requestError.message || "Unable to load banners");
    } finally {
      setLoading(false);
    }
  }, [getAuthToken]);

  useEffect(() => {
    if (lastLoadRef.current === load) return;
    lastLoadRef.current = load;
    Promise.resolve().then(load);
  }, [load]);

  const create = async (payload, files) => {
    const response = await bannerApi.create(
      payload,
      files,
      await getAuthToken(),
    );
    await load();
    return getResponseData(response);
  };

  const update = async (id, payload, files) => {
    const response = await bannerApi.update(
      id,
      payload,
      files,
      await getAuthToken(),
    );
    await load();
    return getResponseData(response);
  };

  const remove = async (id) => {
    await bannerApi.remove(id, await getAuthToken());
    setItems((current) =>
      current.filter((item) => getBannerId(item) !== id),
    );
  };

  const toggleStatus = async (id, status) => {
    const response = await bannerApi.updateStatus(
      id,
      status,
      await getAuthToken(),
    );
    const updated = getResponseData(response);
    setItems((current) =>
      current.map((item) =>
        getBannerId(item) === id
          ? { ...item, ...(updated && typeof updated === "object" ? updated : {}), status }
          : item,
      ),
    );
    return updated;
  };

  return { items, loading, error, reload: load, create, update, remove, toggleStatus };
};

export default useBanners;
