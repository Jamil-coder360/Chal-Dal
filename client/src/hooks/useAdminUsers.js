import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { userApi } from "../services/userApi";

const useAdminUsers = () => {
  const { user, token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadUsers = async () => {
      setLoading(true);
      setError("");

      try {
        const authToken = token ?? (user ? await user.getIdToken() : null);
        const response = await userApi.getAllUsers(authToken);
        const userList = Array.isArray(response)
          ? response
          : response?.users ?? response?.data ?? [];

        if (isActive) setUsers(userList);
      } catch (requestError) {
        if (isActive) {
          setUsers([]);
          setError(requestError.message || "Unable to load users");
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadUsers();

    return () => {
      isActive = false;
    };
  }, [token, user]);

  return { users, loading, error };
};

export default useAdminUsers;
