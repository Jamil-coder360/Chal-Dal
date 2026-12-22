export const getProductImage = (product) => {
  const image =
    product?.image ??
    product?.thumbnail ??
    product?.images?.[0]?.url ??
    product?.images?.[0]?.imageUrl ??
    product?.images?.[0]?.secure_url ??
    product?.images?.[0]?.path ??
    product?.images?.[0];

  if (typeof image !== "string") return "";
  return image.replace(/^\.\//, "/");
};
