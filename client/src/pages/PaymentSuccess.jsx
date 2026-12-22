
import { useContext, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import { accountApi } from "../services/accountApi";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const { token } = useContext(AuthContext);

  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Please wait while we verify your payment.");
  const [orderId, setOrderId] = useState("");

  const verifyPayment = async () => {
    if (!sessionId) {
      setStatus("failed");
      setMessage("Payment session ID was not found.");
      return;
    }

    if (!token) {
      setStatus("pending");
      setMessage("Please log in to verify your payment.");
      return;
    }

    try {
      setStatus("verifying");
      setMessage("Verifying your payment with Stripe...");

      const response = await accountApi.verifyCheckoutSession(
        sessionId,
        token
      );

      const result = response?.data ?? response;

      if (result?.status === "paid" || result?.paymentStatus === "paid") {
        setStatus("success");
        setMessage("Your payment has been successfully confirmed.");
        setOrderId(result?.orderId || result?.order?.id || "");
      } else if (result?.status === "pending") {
        setStatus("pending");
        setMessage("Your payment is still being processed. Please check again shortly.");
      } else {
        setStatus("failed");
        setMessage("We could not confirm your payment.");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      setStatus("failed");
      setMessage(
        error?.message || "Unable to verify your payment. Please try again."
      );
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [sessionId, token]);

  const statusConfig = {
    verifying: {
      icon: <RefreshCw className="w-16 h-16 text-blue-500 animate-spin" />,
      title: "Verifying Payment",
    },
    success: {
      icon: <CheckCircle2 className="w-16 h-16 text-green-500" />,
      title: "Payment Successful!",
    },
    pending: {
      icon: <Clock className="w-16 h-16 text-amber-500" />,
      title: "Payment Processing",
    },
    failed: {
      icon: <XCircle className="w-16 h-16 text-red-500" />,
      title: "Payment Verification Failed",
    },
  };

  const current = statusConfig[status];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-gray-100 p-8 sm:p-10 text-center">
        <div className="flex justify-center mb-6">{current.icon}</div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
          {current.title}
        </h1>

        <p className="text-gray-500 leading-relaxed mb-8">{message}</p>

        {status === "success" && (
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6">
            <p className="text-sm text-green-700 font-medium">
              Thank you for shopping with Ecobazar!
            </p>

            {orderId && (
              <p className="text-sm text-gray-600 mt-2">
                Order ID: <span className="font-semibold">{orderId}</span>
              </p>
            )}
          </div>
        )}

        {status === "pending" && (
          <button
            onClick={verifyPayment}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-lg transition mb-3"
          >
            Check Payment Again
          </button>
        )}

        {status === "failed" && (
          <button
            onClick={verifyPayment}
            className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition mb-3"
          >
            Try Again
          </button>
        )}

        {status === "verifying" && (
          <p className="text-sm text-gray-400">
            Please don't close this page.
          </p>
        )}

        {status === "success" && (
          <Link
            to="/order_history"
            className="flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition"
          >
            <ShoppingBag size={18} />
            View My Orders
          </Link>
        )}

        {status !== "success" && (
          <Link
            to="/"
            className="block mt-4 text-sm text-gray-500 hover:text-green-600"
          >
            Back to Home
          </Link>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
