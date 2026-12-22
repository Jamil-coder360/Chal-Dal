import {
  Boxes,
  DollarSign,
  PackageCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import useAdminDashboardData from "../../../hooks/useAdminDashboardData";
import {
  formatOrderStatus,
  getOrderStatusStyle,
} from "../../../utils/orderStatus";

const AdminDashboard = () => {
  const { users, products, orders, report, loading, error } =
    useAdminDashboardData();
  const recentUsers = users.slice(0, 4);
  const recentOrders = orders.slice(0, 4);
  const lowStockProducts = products
    .filter((product) => Number(product.stock ?? 0) <= 10)
    .slice(0, 4);
  const metrics = [
    {
      label: "Total Revenue",
      value: `$${Number(report?.totalRevenue ?? report?.revenue ?? 0).toFixed(2)}`,
      change: "Live",
      note: "from orders report",
      icon: DollarSign,
    },
    {
      label: "Total Orders",
      value: String(orders.length),
      change: "Live",
      note: "from /orders/admin/all",
      icon: ShoppingBag,
    },
    {
      label: "Products",
      value: String(products.length),
      change: "Live",
      note: "from /products",
      icon: Boxes,
    },
  ];

  return (
    <main className="flex-1 min-w-0 flex flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-success_207">Admin Dashboard</p>
          <h1 className="text-[24px] sm:text-[28px] font-semibold text-gray_900 leading-[120%]">
            Store overview
          </h1>
        </div>
        <p className="text-sm text-gray_500">Track sales, orders, products and customers.</p>
      </div>

      <div className="grid grid-cols-1 xs:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map(({ label, value, change, note, icon: Icon }) => (
          <div key={label} className="bg-white border border-gray_100 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray_500">{label}</p>
                <p className="text-[24px] font-semibold text-gray_900 mt-1">{value}</p>
              </div>
              <span className="w-11 h-11 rounded-lg bg-green-50 text-success_207 flex items-center justify-center">
                <Icon size={22} />
              </span>
            </div>
            <p className="text-xs mt-3">
              <span className="text-success_207 font-medium">{change}</span>
              <span className="text-gray_400 ml-1">{note}</span>
            </p>
          </div>
        ))}

        <div className="bg-white border border-gray_100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-gray_500">Customers</p>
              <p className="text-[24px] font-semibold text-gray_900 mt-1">
                {loading ? "..." : users.length.toString()}
              </p>
            </div>
            <span className="w-11 h-11 rounded-lg bg-green-50 text-success_207 flex items-center justify-center">
              <Users size={22} />
            </span>
          </div>
          <p className="text-xs mt-3">
            <span className="text-success_207 font-medium">{error ? "Unavailable" : "Live"}</span>
            <span className="text-gray_400 ml-1">from /users</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-5">
        <div className="bg-white rounded-xl border border-gray_100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray_100">
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">Recent Orders</h2>
              <p className="text-xs text-gray_500 mt-1">Latest customer purchases</p>
            </div>
            <button className="text-success_207 text-sm font-medium hover:underline">View All</button>
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray_50 text-gray_700 uppercase text-xs">
                  <th className="px-5 py-3 text-left font-medium">Order</th>
                  <th className="px-5 py-3 text-left font-medium">Customer</th>
                  <th className="px-5 py-3 text-left font-medium">Total</th>
                  <th className="px-5 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray_50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray_50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray_700">{order.orderNumber || order.id}</p>
                      <p className="text-xs text-gray_400">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray_600">{order.user?.name || order.user?.email || "Customer"}</td>
                    <td className="px-5 py-3.5 font-medium text-gray_700">${Number(order.totalPrice ?? 0).toFixed(2)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>
                        {formatOrderStatus(order.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:hidden divide-y divide-gray_100">
            {recentOrders.map((order) => (
              <div key={order.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-gray_700">{order.orderNumber || order.id}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>
                    {formatOrderStatus(order.status)}
                  </span>
                </div>
                <p className="text-sm text-gray_600 mt-1">{order.user?.name || order.user?.email || "Customer"}</p>
                <p className="text-xs text-gray_400 mt-1">{new Date(order.createdAt).toLocaleDateString()} · ${Number(order.totalPrice ?? 0).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray_100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-lg bg-green-50 text-success_207 flex items-center justify-center">
              <PackageCheck size={20} />
            </span>
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">Inventory alerts</h2>
              <p className="text-xs text-gray_500">Products with low stock</p>
            </div>
          </div>
          <div className="space-y-4">
            {lowStockProducts.map((product) => (
              <div key={product.id ?? product._id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray_700 truncate">{product.name}</p>
                  <p className="text-xs text-gray_400">{product.slug || product.id}</p>
                </div>
                <span className="text-xs font-semibold text-success_error bg-red-50 px-2 py-1 rounded-full">
                  {product.stock} left
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray_100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray_100">
          <div>
            <h2 className="font-medium text-gray_900 text-[18px]">Recent Customers</h2>
            <p className="text-xs text-gray_500 mt-1">Data from the backend /users route</p>
          </div>
          <span className="text-sm font-medium text-success_207">
            {loading ? "Loading..." : `${users.length} users`}
          </span>
        </div>
        {error ? (
          <p className="px-5 py-6 text-sm text-success_error">{error}</p>
        ) : loading ? (
          <p className="px-5 py-6 text-sm text-gray_500">Loading customers...</p>
        ) : recentUsers.length === 0 ? (
          <p className="px-5 py-6 text-sm text-gray_500">No users found.</p>
        ) : (
          <div className="divide-y divide-gray_100">
            {recentUsers.map((item, index) => (
              <div key={item.id ?? item.uid ?? item.email ?? index} className="px-5 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray_700 truncate">{item.name ?? item.displayName ?? item.email ?? "User"}</p>
                  <p className="text-xs text-gray_500 truncate">{item.email ?? "No email"}</p>
                </div>
                <span className="text-xs font-medium text-gray_600 uppercase">{item.role ?? "customer"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminDashboard;
