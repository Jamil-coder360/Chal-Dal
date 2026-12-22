import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Roots from "./components/main/Roots";
import HomePage from "./pages/HomePage";
import ErrorPage from "./pages/ErrorPage";
import ShopPage from "./pages/ShopPage";
import SignUpPage from "./pages/SignUpPage";
import SignInPage from "./pages/SignInPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import PaymentPage from "./pages/PaymentPage";
import ProductDetailPage from "./pages/ProductDetailPage";

import WishlistPage from "./pages/WishlistPage";
import CartPage from "./pages/CartPage";
import CheckOutPage from "./pages/CheckOutPage";
import AccounPage from "./pages/AccountPage";
import FaqPage from "./pages/FaqPage";
import ContactPage from "./pages/ContactPage";
import PopupCart from "./pages/PopupCart";
import ProductLoading from "./components/product/ProductLoading";
import OrderHistory from "./components/account/OrderHistory";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PaymentSuccess from "./pages/PaymentSuccess";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Roots />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "/shop",
        element: <ShopPage />,
      },
      {
        path: "/product/:id",
        element: <ProductDetailPage />,
      },
      {
        path: "/wishlist",
        element: <WishlistPage />,
      },
      {
        path: "/cart",
        element: <CartPage />,
      },
      {
        path: "/pop",
        element: <PopupCart />,
      },
      {
        path: "/check",
        element: <CheckOutPage />,
      },
      {
        path: "/signin",
        element: <SignInPage />,
      },
      {
        path: "/faqs",
        element: <FaqPage />,
      },
      {
        path: "/contact",
        element: <ContactPage />,
      },
      {
        path: "/account",
        element: <AccounPage />,
      },
      {
        path: "/order_history",
        element: <OrderHistory/>,
      },
      {
        path: "/ps",
        element: <ProductLoading />,
      },
      {
        path: "/signup",
        element: <SignUpPage />,
      },
      {
        path: "/payment-success",
        element: <PaymentSuccess />,
      },
      {
        path: "/verify-otp",
        element: <VerifyOtpPage />,
      },
      {
        path: "/change-password",
        element: <ChangePasswordPage />,
      },
      {
        path: "/payment/:orderId",
        element: <PaymentPage />,
      },
      {
        path: "/reset-password",
        element: <ResetPasswordPage />,
      },
      {
        path: "*",
        element: <ErrorPage />,
      },
    ],
  },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
