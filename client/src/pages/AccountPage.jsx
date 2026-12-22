import { useContext, useState } from "react";
import { MdDashboard } from "react-icons/md";
import History from "../components/icon/History";
import { IoMdHeartEmpty } from "react-icons/io";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { IoLogOutOutline, IoSettingsOutline } from "react-icons/io5";
import OrderHistory from "../components/account/OrderHistory";
import Dashboard from "../components/account/Dashboard";
import WishlistPage from "./WishlistPage";
import CartPage from "./CartPage";
import Setting from "../components/account/Setting";
import LogOut from "../components/account/LogOut";
import Section from "../components/global/Section";
import PageHading from "../components/global/PageHading";
import { AuthContext } from "../context/AuthContext";
import OrderDetails from "../components/account/OrderDetails";
import {
  BarChart3,
  BadgePercent,
  ClipboardList,
  ImageIcon,
  MessageSquareText,
  Package,
  Tags,
  Users,
} from "lucide-react";
// import ProductsManagement from "../account/admin/management/ProductsManagement";
import ProductsManagement from "../components/account/management/ProductsManagement";
import CategoriesManagement from "../components/account/management/CategoriesManagement";
import CustomersManagement from "../components/account/management/CustomersManagement";
import OrdersManagement from "../components/account/management/OrdersManagement";
import ReportsManagement from "../components/account/management/ReportsManagement";
import ReviewsManagement from "../components/account/management/ReviewsManagement";
import BrandsManagement from "../components/account/management/BrandManegement";
import SubCategoriesManagement from "../components/account/management/SubCategoriesManagement";
import BannerManagement from "../components/account/management/BannerManagement";
import SaleProduct from "../components/account/saleProducts/SaleProduct";

const navItems = [
  {
    label: "Dashboard",
    icon:<MdDashboard />,
    component :<Dashboard />
},
{
    label: "Order History",
    icon: <History  className="fill-[#cccccc]"/>,
    component: <OrderHistory />
  },
  {
    label: "Wishlist",
    icon: <IoMdHeartEmpty />,
    component : <WishlistPage showPageHeading={false} />
  },
  {
    label: "Shopping Cart",
    icon:  <HiOutlineShoppingBag /> ,
    component : <CartPage showPageHeading={false} />
  },
  {
    label: "Settings",
    icon:<IoSettingsOutline />,
    component : <Setting />
  },
  {
    label: "Log out",
    icon:<IoLogOutOutline />,
    component: <LogOut />
  },
];



export default function AccounPage() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { role } = useContext(AuthContext);
 const isAdmin = [
  "admin",
  "super_admin",
  "sub_admin",
].includes(role);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const accountNavItems = isAdmin
    ? [
        {
          label: "Dashboard",
          icon: <MdDashboard />,
          component: (
            <Dashboard
              role={role}
              onEditProfile={() => setActiveNav("Settings")}
              onEditAddress={() => setActiveNav("Settings")}
            />
          ),
        },
        {
          label: "Products",
          icon: <Package />,
          component: <ProductsManagement />,
        },
        {
          label: "Categories",
          icon: <Tags />,
          component: <CategoriesManagement />,
        },
        {
          label: "Sub-Categories",
          icon: <Tags />,
          component: <SubCategoriesManagement />,
        },
        {
          label: "Brands",
          icon: <Tags />,
          component: <BrandsManagement />,
        },
        {
          label: "Banners",
          icon: <ImageIcon />,
          component: <BannerManagement />,
        },
        {
          label: "Settings",
          icon: <IoSettingsOutline />,
          component: <Setting />,
        },
        {
          label: "Sale Products",
          icon: <BadgePercent />,
          component: <SaleProduct />,
        },
        {
          label: "Customers",
          icon: <Users />,
          component: <CustomersManagement />,
        },
        {
          label: "Orders",
          icon: <ClipboardList />,
          component: <OrdersManagement />,
        },
        {
          label: "Reports",
          icon: <BarChart3 />,
          component: <ReportsManagement />,
        },
        {
          label: "Reviews",
          icon: <MessageSquareText />,
          component: <ReviewsManagement />,
        },
        {
          label: "Log out",
          icon: <IoLogOutOutline />,
          component: <LogOut />,
        },
      ]
    : navItems;
  const activeAccountItem =
    accountNavItems.find((item) => item.label === activeNav) ??
    accountNavItems[0];

const handleOpenOrder = (orderId) => {
  console.log("Selected Order ID:", orderId);

  if (!orderId) {
    console.error("Order ID is missing!");
    return;
  }

  setSelectedOrderId(orderId);
  setSidebarOpen(false);
};

const handleBackFromOrder = () => {
  setSelectedOrderId(null);
};
  return (
    <>
    <PageHading 
    mainname={"Account"}
    pagename={isAdmin ? (role === "super_admin" ? "Super Admin" : "Admin") : activeAccountItem.label}
    />
    
    <Section>

    <div className=" bg-gray-50 font-sans">
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between  py-3 bg-white border-b border-gray-100 shadow-sm">
        <span className="font-semibold text-gray-800 text-base">My Account</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      <div className="container mx-auto py-6 flex flex-col md:flex-row gap-5">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? "block" : "hidden"} md:block
            w-full md:w-[312px] shrink-0
            absolute md:static top-[57px] left-0 right-0 z-20 md:z-auto
            bg-white md:bg-white
            shadow-lg md:shadow-none
            rounded-b-xl md:rounded-xl
            border border-gray-100
            overflow-hidden
            md:self-start
          `}
        >
          <div className="px-5 py-4 border-b border-gray-100">
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Navigation</span>
          </div>
          <nav className="py-2">
            {accountNavItems.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  setActiveNav(item.label);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-all
                  ${
                    activeNav === item.label
                      ? "bg-green-50 text-green-600 font-semibold border-l-4 border-green-500"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-700 border-l-4 border-transparent"
                  }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>
        {/* <div className="flex-1 min-w-0 w-full">
          {activeAccountItem?.component}
        </div> */}

        {/* <div className="flex-1 min-w-0 w-full">
  {selectedOrderId ? (
    <OrderDetails
      orderId={selectedOrderId}
      onBack={handleBackFromOrder}
    />
  ) : activeNav === "Order History" && !isAdmin ? (
    <OrderHistory onViewOrder={handleOpenOrder} />
  ) : activeNav === "Orders" && isAdmin ? (
    <OrdersManagement onViewOrder={handleOpenOrder} />
  ) : (
    activeAccountItem?.component
  )}
</div> */}

<div className="flex-1 min-w-0 w-full">
  {console.log("Active Nav:", activeNav)}
  {console.log("Selected Order ID:", selectedOrderId)}
  {console.log("Is Admin:", isAdmin)}

  {selectedOrderId ? (
    <OrderDetails
      orderId={selectedOrderId}
      onBack={handleBackFromOrder}
    />
  ) : activeNav === "Order History" && !isAdmin ? (
    <OrderHistory onViewOrder={handleOpenOrder} />
  ) : activeNav === "Orders" && isAdmin ? (
    <OrdersManagement onViewOrder={handleOpenOrder} />
  ) : (
    activeAccountItem?.component
  )}
</div>

      </div>
    </div>
    </Section>
    </>
  );
}