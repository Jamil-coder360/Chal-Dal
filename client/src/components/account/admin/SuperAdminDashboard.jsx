import {
  Activity,
  Boxes,
  DollarSign,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import useAdminDashboardData from "../../../hooks/useAdminDashboardData";

const systemItems = [
  { label: "API status", value: "Operational", color: "text-success_207" },
  { label: "Database", value: "Healthy", color: "text-success_207" },
  { label: "Payment gateway", value: "Connected", color: "text-success_207" },
];

const SuperAdminDashboard = () => {
  const { users, products, orders, report, loading, error } =
    useAdminDashboardData();
  const adminUsers = users.filter(
    (item) =>
      item.role === "admin" ||
      item.role === "super_admin" ||
      item.role === "supper_admin" ||
      item.role === "sub_admin",
  );
  const recentAdmins = adminUsers.slice(0, 5);
  const roleCounts = [
    {
      label: "Super Admin",
      count: users.filter(
        (item) => item.role === "super_admin" || item.role === "supper_admin",
      ).length,
      color: "bg-success_207",
    },
    {
      label: "Admin",
      count: users.filter((item) => item.role === "admin").length,
      color: "bg-success_bright",
    },
    {
      label: "Sub Admin",
      count: users.filter((item) => item.role === "sub_admin").length,
      color: "bg-branding_warm",
    },
  ];

  const metrics = [
    { label: "Platform Revenue", value: `$${Number(report?.totalRevenue ?? report?.revenue ?? 0).toFixed(2)}`, change: "Live", icon: DollarSign },
    { label: "All Orders", value: String(orders.length), change: "Live", icon: ShoppingBag },
    { label: "Catalog Products", value: String(products.length), change: "Live", icon: Boxes },
    { label: "Admin Accounts", value: loading ? "..." : adminUsers.length.toString(), change: error ? "Unavailable" : "Backend roles", icon: ShieldCheck },
  ];

  return (
    <main className="flex-1 min-w-0 flex flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-success_207">Super Admin Dashboard</p>
          <h1 className="text-[24px] sm:text-[28px] font-semibold text-gray_900 leading-[120%]">
            Platform control
          </h1>
        </div>
        <p className="text-sm text-gray_500">Manage roles, stores, system access and performance.</p>
      </div>

      <div className="grid grid-cols-1 xs:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map(({ label, value, change, icon: Icon }) => (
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
            <p className="text-xs text-success_207 font-medium mt-3">{change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,1fr)] gap-5">
        <div className="bg-white rounded-xl border border-gray_100 shadow-sm p-5">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">Role distribution</h2>
              <p className="text-xs text-gray_500 mt-1">Administrative access by role</p>
            </div>
            <ShieldCheck className="text-success_207" size={22} />
          </div>
          <div className="space-y-5">
            {roleCounts.map((role) => (
              <div key={role.label}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray_700">{role.label}</span>
                  <span className="font-medium text-gray_900">{role.count}</span>
                </div>
                <div className="h-2 rounded-full bg-gray_50 overflow-hidden">
                <div
                  className={`h-full rounded-full ${role.color}`}
                  style={{
                    width: `${adminUsers.length ? Math.max((role.count / adminUsers.length) * 100, role.count ? 8 : 0) : 0}%`,
                  }}
                />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray_100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-lg bg-green-50 text-success_207 flex items-center justify-center">
              <Activity size={20} />
            </span>
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">System health</h2>
              <p className="text-xs text-gray_500">Core services status</p>
            </div>
          </div>
          <div className="space-y-4">
            {systemItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray_600">{item.label}</span>
                <span className={`text-xs font-semibold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-5">
        <div className="bg-white rounded-xl border border-gray_100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray_100">
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">Administrative Accounts</h2>
              <p className="text-xs text-gray_500 mt-1">Users with elevated platform access</p>
            </div>
            <Users className="text-success_207" size={22} />
          </div>
          {error ? (
            <p className="px-5 py-6 text-sm text-success_error">{error}</p>
          ) : loading ? (
            <p className="px-5 py-6 text-sm text-gray_500">Loading admin accounts...</p>
          ) : recentAdmins.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray_500">No administrative accounts found.</p>
          ) : (
            <div className="divide-y divide-gray_100">
              {recentAdmins.map((item, index) => (
                <div key={item.id ?? item.uid ?? item.email ?? index} className="px-5 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray_700 truncate">{item.name ?? item.displayName ?? item.email ?? "Admin"}</p>
                    <p className="text-xs text-gray_500 truncate">{item.email ?? "No email"}</p>
                  </div>
                  <span className="text-xs font-medium text-success_207 uppercase">{item.role ?? "admin"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray_100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-lg bg-green-50 text-success_207 flex items-center justify-center">
              <Settings size={20} />
            </span>
            <div>
              <h2 className="font-medium text-gray_900 text-[18px]">Super Admin Tools</h2>
              <p className="text-xs text-gray_500">Platform-level controls</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {["Manage roles", "Store settings", "Audit activity"].map((label) => (
              <button key={label} className="w-full text-left px-4 py-3 rounded-lg border border-gray_100 text-sm text-gray_700 hover:border-success_207 hover:text-success_207 transition">
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default SuperAdminDashboard;
