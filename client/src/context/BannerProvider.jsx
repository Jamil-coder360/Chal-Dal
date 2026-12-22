import { useEffect, useMemo, useState } from "react";
import { bannerApi } from "../services/bannerApi";
import { BannerContext } from "./bannerContext";

const getCollection = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.banners)) return response.banners;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.banners)) return response.data.banners;
  return [];
};

const BannerProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    bannerApi
      .getAll()
      .then((response) => {
        if (active) setItems(getCollection(response));
      })
      .catch((requestError) => {
        if (active) {
          setItems([]);
          setError(requestError.message || "Unable to load banners");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({ items, loading, error }),
    [items, loading, error],
  );

  return (
    <BannerContext.Provider value={value}>{children}</BannerContext.Provider>
  );
};

export default BannerProvider;
