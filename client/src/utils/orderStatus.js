export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "outForDelivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "canceled", label: "Canceled" },
  { value: "refunded", label: "Refunded" },
];

export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  outForDelivery: "Out for Delivery",
  delivered: "Delivered",
  canceled: "Canceled",
  refunded: "Refunded",
};

export const ORDER_STATUS_STYLES = {
  pending: "text-amber-600 bg-amber-50",
  processing: "text-amber-500 bg-amber-50",
  shipped: "text-blue-500 bg-blue-50",
  outForDelivery: "text-indigo-600 bg-indigo-50",
  delivered: "text-green-600 bg-green-50",
  canceled: "text-red-500 bg-red-50",
  refunded: "text-purple-600 bg-purple-50",
};

export const formatOrderStatus = (status) => {
  const key = String(status ?? "pending");
  if (ORDER_STATUS_LABELS[key]) return ORDER_STATUS_LABELS[key];
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export const getOrderStatusStyle = (status) =>
  ORDER_STATUS_STYLES[String(status ?? "pending")] ||
  "text-gray-500 bg-gray-100";
