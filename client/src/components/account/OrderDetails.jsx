
import { useContext, useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CalendarDays,
  Hash,
} from "lucide-react";

import { AuthContext } from "../../context/AuthContext";
import { accountApi } from "../../services/accountApi";

import {
  formatOrderStatus,
  getOrderStatusStyle,
} from "../../utils/orderStatus";

// Date formatter
const formatDate = (value) => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Currency formatter
const money = (value) =>
  `$${Number(value ?? 0).toFixed(2)}`;

// Extract order from different API response structures
const extractOrder = (response) => {
  let current = response;

  // Axios response support
  if (current?.data && !current?.orderItems) {
    current = current.data;
  }

  // Unwrap common API response envelopes
  for (let i = 0; i < 6; i++) {
    if (!current || typeof current !== "object") break;

    // Found actual order
    if (
      Array.isArray(current.orderItems) ||
      current.orderNumber ||
      (current.id && current.createdAt)
    ) {
      return current;
    }

    if (current.order) {
      current = current.order;
      continue;
    }

    if (current.data) {
      current = current.data;
      continue;
    }

    if (current.result) {
      current = current.result;
      continue;
    }

    break;
  }

  return current;
};

const OrderDetails = ({ orderId, onBack }) => {
  const { token } = useContext(AuthContext);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadOrder = async () => {
      if (!orderId) {
        setError("Order ID is missing.");
        setLoading(false);
        return;
      }

      if (!token) {
        setError("Please login to view order details.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setOrder(null);

        const response = await accountApi.getOrderById(
          orderId,
          token
        );

        console.log("FULL ORDER API RESPONSE:", response);

        const result = extractOrder(response);

        console.log("EXTRACTED ORDER:", result);
        console.log("ORDER ITEMS:", result?.orderItems);

        if (!result || typeof result !== "object") {
          throw new Error("Invalid order response from server.");
        }

        if (isMounted) {
          setOrder(result);
        }
      } catch (err) {
        console.error("ORDER DETAILS ERROR:", err);

        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load order details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [orderId, token]);

  // Loading
  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-green-600" />

        <p className="mt-4 text-sm text-gray-500">
          Loading order details...
        </p>
      </div>
    );
  }

  // Error
  if (error || !order) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5">
        <p className="font-semibold text-red-700">
          Unable to load order
        </p>

        <p className="mt-2 text-sm text-red-600">
          {error || "Order not found."}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-4 text-sm font-medium text-green-600 hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  const items = Array.isArray(order.orderItems)
    ? order.orderItems
    : [];

  const address = order.shippingAddress;

  // Calculate subtotal from order items
  const subtotal = items.reduce((total, item) => {
    return (
      total +
      Number(item.price ?? 0) *
        Number(item.quantity ?? 1)
    );
  }, 0);

  return (
    <main className="space-y-5">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-600"
      >
        <ArrowLeft size={18} />
        Back to orders
      </button>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Order Details
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Order #{order.orderNumber || order.id}
          </p>
        </div>

        <span
          className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusStyle(order.status)}`}
        >
          {formatOrderStatus(order.status)}
        </span>
      </div>

      {/* Order Information */}
      <section className="rounded-xl border border-gray-100 bg-white p-5">
        <h3 className="font-semibold text-gray-800">
          Order Information
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays
              size={19}
              className="mt-0.5 text-green-600"
            />

            <div>
              <p className="text-xs text-gray-400">
                Order Date
              </p>

              <p className="mt-1 text-sm font-medium text-gray-700">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Hash
              size={19}
              className="mt-0.5 text-green-600"
            />

            <div>
              <p className="text-xs text-gray-400">
                Order ID
              </p>

              <p className="mt-1 break-all text-sm font-medium text-gray-700">
                {order.orderNumber || order.id}
              </p>
            </div>
          </div>

          {order.user && (
            <div>
              <p className="text-xs text-gray-400">
                Customer
              </p>

              <p className="mt-1 text-sm font-medium text-gray-700">
                {order.user.name ||
                  order.user.email ||
                  "Customer"}
              </p>
            </div>
          )}

          <div>
            <p className="text-xs text-gray-400">
              Payment Status
            </p>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {order.isPaid ? "Paid" : "Unpaid"}
            </p>
          </div>
        </div>
      </section>

      {/* Ordered Products */}
      <section className="rounded-xl border border-gray-100 bg-white p-5">
        <div className="flex items-center gap-2">
          <Package size={19} className="text-green-600" />

          <h3 className="font-semibold text-gray-800">
            Ordered Products ({items.length})
          </h3>
        </div>

        <div className="mt-4 divide-y divide-gray-100">
          {items.map((item, index) => {
            const product =
              item.product ||
              item.optionValue?.productOption?.product;

            const quantity = Number(item.quantity ?? 1);
            const price = Number(item.price ?? 0);

            return (
              <div
                key={item.id || index}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-800">
                    {product?.name || "Product unavailable"}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Quantity: {quantity}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Unit Price: {money(price)}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold text-gray-800">
                  {money(price * quantity)}
                </p>
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="py-8 text-center">
              <Package
                size={32}
                className="mx-auto text-gray-300"
              />

              <p className="mt-2 text-sm text-gray-500">
                No products found in this order.
              </p>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Items Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>

          <div className="flex justify-between font-semibold text-gray-900">
            <span>Order Total</span>
            <span>{money(order.totalPrice)}</span>
          </div>
        </div>
      </section>

      {/* Shipping Address */}
      {address && (
        <section className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-2">
            <MapPin size={19} className="text-green-600" />

            <h3 className="font-semibold text-gray-800">
              Shipping Address
            </h3>
          </div>

          <div className="mt-3 space-y-1 text-sm text-gray-600">
            <p>
              {address.fullName || address.name || ""}
            </p>

            <p>{address.phone || ""}</p>

            <p>
              {address.address || address.street || ""}
            </p>

            <p>
              {address.zone?.name || address.zoneName || ""}
            </p>
          </div>
        </section>
      )}

      {/* Payment Information */}
      {order.payments && (
        <section className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-2">
            <CreditCard
              size={19}
              className="text-green-600"
            />

            <h3 className="font-semibold text-gray-800">
              Payment Information
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-400">
                Transaction ID
              </p>

              <p className="mt-1 break-all font-medium text-gray-700">
                {order.payments.tranId || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">
                Payment Status
              </p>

              <p className="mt-1 font-medium text-gray-700">
                {order.payments.status || "Pending"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">
                Payment Amount
              </p>

              <p className="mt-1 font-semibold text-gray-800">
                {money(order.payments.amount)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">
                Payment Date
              </p>

              <p className="mt-1 font-medium text-gray-700">
                {formatDate(order.payments.paymentAt)}
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default OrderDetails;
