import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { adminApi } from "../services/adminApi";
import useAdminResource from "./useAdminResource";
import useAdminUsers from "./useAdminUsers";

const normalizeCollection = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.orders)) return response.orders;
  return [];
};

const useAdminDashboardData = () => {
  const { user, token } = useContext(AuthContext);
  const { items: products, loading: productsLoading } =
    useAdminResource("products");
  const { users, loading: usersLoading, error: usersError } =
    useAdminUsers();
  const [orders, setOrders] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const authToken = token ?? (user ? await user.getIdToken() : null);
      const [orderResponse, reportResponse] = await Promise.all([
        adminApi.getAll("orders", authToken, "/orders/admin/all"),
        adminApi.getAll("orders", authToken, "/orders/report"),
      ]);
      setOrders(normalizeCollection(orderResponse));
      setReport(reportResponse?.data ?? reportResponse);
    } catch (requestError) {
      setOrders([]);
      setReport(null);
      setError(requestError.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  return {
    users,
    products,
    orders,
    report,
    loading: loading || productsLoading || usersLoading,
    error: error || usersError,
  };
};

export default useAdminDashboardData;
