
import { useState } from "react";
import useAccountData from "../../hooks/useAccountData";
import {
  formatOrderStatus,
  getOrderStatusStyle,
} from "../../utils/orderStatus";
import OrderDetails from "./OrderDetails";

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

const OrderHistory = ({ onViewOrder }) => {
  const { orders = [], loading, error } = useAccountData();

  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Open order details
  const handleViewOrder = (orderId) => {
    if (!orderId) {
      console.error("Order ID is missing");
      return;
    }

    // If parent AccountPage provides callback,
    // let AccountPage show the shared OrderDetails.
    if (onViewOrder) {
      onViewOrder(orderId);
    } else {
      // Otherwise show details inside this page.
      setSelectedOrderId(orderId);
    }
  };

  // Back to order history
  const handleBack = () => {
    setSelectedOrderId(null);
  };

  // View Details button
  const viewButton = (order) => (
    <button
      type="button"
      onClick={() => handleViewOrder(order.id)}
      className="text-green-600 text-sm font-medium hover:text-green-700 hover:underline"
    >
      View Details
    </button>
  );

  // Show Order Details when opened directly
  if (selectedOrderId) {
    return (
      <OrderDetails
        orderId={selectedOrderId}
        onBack={handleBack}
      />
    );
  }

  return (
    <main>
      <h3 className="text-[20px] leading-[150%] font-medium text-gray-900 mb-4">
        Order History
      </h3>

      {/* Loading */}
      {loading && (
        <p className="py-4 text-sm text-gray-500">
          Loading orders...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="py-4 text-sm text-red-500">
          {error}
        </p>
      )}

      {/* Empty */}
      {!loading && !error && orders.length === 0 && (
        <p className="py-4 text-sm text-gray-500">
          No orders found.
        </p>
      )}

      {/* Orders */}
      {!loading && !error && orders.length > 0 && (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-700 uppercase text-xs">
                  <th className="px-6 py-3 text-left font-medium">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left font-medium">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left font-medium">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left font-medium">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/60"
                  >
                    <td className="px-6 py-3.5 font-medium text-gray-700">
                      {order.orderNumber || order.id}
                    </td>

                    <td className="px-6 py-3.5 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-6 py-3.5 text-gray-700">
                      ${Number(order.totalPrice ?? 0).toFixed(2)}
                      <span className="ml-1 text-xs text-gray-400">
                        ({order.orderItems?.length ?? 0} products)
                      </span>
                    </td>

                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}
                      >
                        {formatOrderStatus(order.status)}
                      </span>
                    </td>

                    <td className="px-6 py-3.5 text-right">
                      {viewButton(order)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden divide-y divide-gray-100">
            {orders.map((order) => (
              <div
                key={order.id}
                className="px-5 py-4 flex items-start justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-700 text-sm">
                      {order.orderNumber || order.id}
                    </span>

                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}
                    >
                      {formatOrderStatus(order.status)}
                    </span>
                  </div>

                  <p className="text-gray-400 text-xs">
                    {formatDate(order.createdAt)}
                  </p>

                  <p className="text-gray-700 text-sm mt-1">
                    ${Number(order.totalPrice ?? 0).toFixed(2)}
                    <span className="text-gray-400 text-xs ml-1">
                      · {order.orderItems?.length ?? 0} products
                    </span>
                  </p>
                </div>

                {viewButton(order)}
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
};

export default OrderHistory;
