import AdminDashboard from "./admin/AdminDashboard";
import SuperAdminDashboard from "./admin/SuperAdminDashboard";
import {
  formatOrderStatus,
  getOrderStatusStyle,
} from "../../utils/orderStatus";
import useAccountData from "../../hooks/useAccountData";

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

const Dashboard = ({ role, onEditProfile, onEditAddress }) => {
  const { profile, primaryAddress, orders, loading, error } =
    useAccountData();

  if (role === "super_admin") {
    return <SuperAdminDashboard />;
  }

  if (role === "admin") {
    return <AdminDashboard />;
  }

  const recentOrders = orders.slice(0, 6);

  return (
    <main className="flex-1 min-w-0 flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-green-100 mb-3">
            {profile?.profile ? (
              <img
                src={profile.profile}
                alt={profile.name || "Profile"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-green-200 to-green-400 flex items-center justify-center text-white text-2xl font-bold select-none">
                {(profile?.name || profile?.email || "U").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <p className="font-medium text-gray_900 text-[20px] leading-[150%]">{profile?.name || "User"}</p>
          <p className="text-gray_500 text-sm leading-[150%] font-normal mt-0.5 mb-4">Customer</p>
          <button onClick={onEditProfile} className="text-success_207 text-sm font-medium hover:text-green-700 hover:underline transition">
            Edit Profile
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray_100 shadow-sm p-6">
          <p className="text-[14px] font-medium text-gray_400 uppercase tracking-[3%] mb-3">Billing Address</p>
          <p className="font-medium text-gray_900 text-[18px] leading-[150%]">{profile?.name || "User"}</p>
          <p className="text-gray_600 text-sm mt-1 leading-[150%] font-normal">
            {primaryAddress
              ? [primaryAddress.street, primaryAddress.city, primaryAddress.state, primaryAddress.country]
                  .filter(Boolean)
                  .join(", ")
              : "No billing address added"}
          </p>
          <p className="text-gray_900 text-[16px] leading-[150%] font-normal mt-3">{profile?.email || ""}</p>
          <p className="text-gray900 text-[16px] leading-[150%] font-normal mt-1">
            {primaryAddress?.phoneNumber || profile?.phoneNumber || ""}
          </p>
          <button onClick={onEditAddress} className="text-success_207 text-sm font-medium hover:text-green-700 hover:underline transition mt-4 block">
            Edit Address
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray_900 text-[20px] leading-[150%]">Recent Order History</h2>
          <button className="text-success_207 text-sm font-medium hover:text-green-700 hover:underline transition">View All</button>
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray_50 text-gray_700 uppercase text-xs tracking-[3%] leading-[100%]">
                <th className="px-6 py-3 text-left font-medium">Order ID</th>
                <th className="px-6 py-3 text-left font-medium">Date</th>
                <th className="px-6 py-3 text-left font-medium">Total</th>
                <th className="px-6 py-3 text-left font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-gray-700">{order.orderNumber || order.id}</td>
                  <td className="px-6 py-3.5 text-gray-500">{formatDate(order.createdAt)}</td>
                  <td className="px-6 py-3.5 text-gray-700">
                    <span className="font-medium">${Number(order.totalPrice ?? 0).toFixed(2)}</span>
                    <span className="text-gray-400 text-xs ml-1">
                      ({order.orderItems?.length ?? 0} {(order.orderItems?.length ?? 0) === 1 ? "Product" : "Products"})
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>
                      {formatOrderStatus(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button className="text-green-600 text-sm font-medium hover:text-green-700 hover:underline transition">View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sm:hidden divide-y divide-gray-100">
          {recentOrders.map((order) => (
            <div key={order.id} className="px-5 py-4 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-700 text-sm">{order.orderNumber || order.id}</span>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>
                    {formatOrderStatus(order.status)}
                  </span>
                </div>
                <p className="text-gray-400 text-xs">{formatDate(order.createdAt)}</p>
                <p className="text-gray-700 text-sm mt-1">
                  <span className="font-medium">${Number(order.totalPrice ?? 0).toFixed(2)}</span>
                  <span className="text-gray-400 text-xs ml-1">
                    · {order.orderItems?.length ?? 0} {(order.orderItems?.length ?? 0) === 1 ? "product" : "products"}
                  </span>
                </p>
              </div>
              {loading && <p className="px-6 py-4 text-sm text-gray-500">Loading account data...</p>}
              {!loading && error && <p className="px-6 py-4 text-sm text-red-500">{error}</p>}
              {!loading && !error && recentOrders.length === 0 && (
                <p className="px-6 py-4 text-sm text-gray-500">No orders found.</p>
              )}
              <button className="text-green-600 text-xs font-medium hover:underline shrink-0 mt-0.5">View Details</button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
