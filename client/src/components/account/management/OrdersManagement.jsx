import ManagementPage from "./ManagementPage";

import {
  ORDER_STATUS_OPTIONS,
  formatOrderStatus,
  getOrderStatusStyle,
} from "../../../utils/orderStatus";

const fields = [
  {
    name: "status",
    label: "Order Status",
    type: "select",
    required: true,
    options: ORDER_STATUS_OPTIONS,
  },
];

const columns = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "total", label: "Total" },
  {
    key: "status",
    label: "Status",
    render: (value) => (
      <span
        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${getOrderStatusStyle(value)}`}
      >
        {formatOrderStatus(value)}
      </span>
    ),
  },
];

// const OrdersManagement = ({ onViewOrder }) => (
//   <ManagementPage
//     resource="orders"
//     fetchPath="/orders/admin/all"
//     updatePath={(id) =>
//       `/orders/${encodeURIComponent(id)}/status`
//     }
//     title="Orders"
//     description="Review customer orders and update fulfillment status."
//     fields={fields}
//     columns={columns}
//     allowCreate={false}
//     allowDelete={false}
//     onView={onViewOrder}
//   />
// );

const OrdersManagement = ({ onViewOrder }) => (
  <ManagementPage
    resource="orders"
    fetchPath="/orders/admin/all"
    updatePath={(id) => `/orders/${encodeURIComponent(id)}/status`}
    title="Orders"
    description="Review customer orders and update fulfillment status."
    fields={fields}
    columns={columns}
    allowCreate={false}
    allowDelete={false}
    onView={(order) => onViewOrder(order.id)}
  />
);

export default OrdersManagement;