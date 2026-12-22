import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { adminApi } from "../services/adminApi";

const getCollection = (response, resource) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[resource])) return response[resource];
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.[resource])) {
    return response.data[resource];
  }
  return [];
};

const getId = (response) =>
  response?.id ??
  response?._id ??
  response?.data?.id ??
  response?.data?._id ??
  response?.data?.product?.id ??
  response?.data?.product?._id ??
  response?.product?.id ??
  response?.product?._id;

const useAdminResource = (resource, fetchPath, updatePath) => {
  const { user, token } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authToken = token ?? (user ? await user.getIdToken() : null);
      const response = await adminApi.getAll(resource, authToken, fetchPath);
      setItems(getCollection(response, resource));
    } catch (requestError) {
      setItems([]);
      setError(requestError.message || `Unable to load ${resource}`);
    } finally {
      setLoading(false);
    }
  }, [fetchPath, resource, token, user]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const mutate = async (method, payload, id, files = []) => {
    const authToken = token ?? (user ? await user.getIdToken() : null);
    let response;
    if (method === "create") {
      response = await adminApi.create(
        resource,
        payload,
        authToken,
        files,
      );
    } else if (method === "update") {
      const resolvedUpdatePath =
        typeof updatePath === "function" ? updatePath(id) : updatePath;
      response = await adminApi.update(
        resource,
        id,
        payload,
        authToken,
        files,
        resolvedUpdatePath,
      );
    } else {
      await adminApi.remove(resource, id, authToken);
    }

    if (files.length > 0 && resource === "products") {
      const productId = id ?? getId(response);
      if (!productId) {
        throw new Error("Product was saved but its ID could not be determined for image upload");
      }
      await adminApi.uploadImages(resource, productId, files, authToken);
    }

    await load();
    return response;
  };

  return { items, loading, error, reload: load, mutate };
};

export default useAdminResource;
