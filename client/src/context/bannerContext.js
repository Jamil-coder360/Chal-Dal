import { createContext } from "react";

export const BannerContext = createContext({
  items: [],
  loading: true,
  error: "",
});
