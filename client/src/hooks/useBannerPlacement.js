import { useContext, useMemo } from "react";
import { BannerContext } from "../context/bannerContext";
import {
  getBannerPlacement,
  getBannerSortOrder,
  getBannerStatus,
} from "../components/account/banner/bannerConstants";

const useBannerPlacement = (placement) => {
  const { items } = useContext(BannerContext);

  return useMemo(
    () =>
      items
        .filter(
          (item) =>
            getBannerPlacement(item) === placement && getBannerStatus(item),
        )
        .sort(
          (a, b) =>
            Number(getBannerSortOrder(a)) - Number(getBannerSortOrder(b)),
        ),
    [items, placement],
  );
};

export default useBannerPlacement;
