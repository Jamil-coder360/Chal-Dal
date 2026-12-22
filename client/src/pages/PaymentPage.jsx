import { useContext, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "react-toastify";
import { CreditCard, Lock, Truck } from "lucide-react";
import Button from "../components/global/Button";
import Container from "../components/global/Container";
import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import { AuthContext } from "../context/AuthContext";
import { accountApi } from "../services/accountApi";

const PAID_STATUSES = new Set(["paid", "succeeded", "completed"]);

const paymentOptions = [
  {
    value: "stripe",
    label: "Stripe (Card / Online Payment)",
    description: "Pay securely via Stripe Checkout",
  },
  {
    value: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives",
  },
];

const PaymentPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useContext(AuthContext);
  const [paymentMethod, setPaymentMethod] = useState(
    location.state?.paymentMethod === "cod" ? "cod" : "stripe",
  );
  const [submitting, setSubmitting] = useState(false);

  const clientSecret = location.state?.clientSecret ?? "";
  const paymentId = location.state?.paymentId ?? "";
  const paymentError = location.state?.paymentError ?? "";
  const paymentStatus = location.state?.paymentStatus ?? "";
  const amount = location.state?.amount;
  const isCancelled =
    searchParams.get("canceled") === "true" ||
    searchParams.get("cancelled") === "true" ||
    searchParams.get("status") === "cancelled" ||
    searchParams.get("status") === "canceled";

  const handleContinue = async () => {
    if (!token || !orderId) {
      toast.error("Payment session is invalid");
      navigate("/check");
      return;
    }

    if (paymentMethod === "cod") {
      toast.success("Cash on Delivery selected");
      navigate("/order_history");
      return;
    }

    setSubmitting(true);
    try {
      const response = await accountApi.createPayment({ orderId }, token);
      const paymentInfo = accountApi.extractPaymentInfo(response);

      if (paymentInfo.checkoutUrl) {
        toast.success("Redirecting to Stripe Checkout...");
        window.location.assign(paymentInfo.checkoutUrl);
        return;
      }

      if (PAID_STATUSES.has(paymentInfo.status)) {
        toast.success("Payment completed successfully");
        navigate("/order_history");
        return;
      }

      if (paymentInfo.clientSecret) {
        toast.info(
          "Stripe payment intent created. Configure Stripe Elements with VITE_STRIPE_PUBLISHABLE_KEY to complete card payment.",
        );
        navigate(`/payment/${orderId}`, {
          replace: true,
          state: {
            ...location.state,
            paymentId: paymentInfo.paymentId || paymentId,
            clientSecret: paymentInfo.clientSecret,
            paymentStatus: paymentInfo.status,
            paymentError: "",
          },
        });
        return;
      }

      toast.info("Payment initiated. Check your order history for status updates.");
      navigate("/order_history");
    } catch (error) {
      toast.error(error.message || "Unable to initiate Stripe payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHading mainname="Checkout" pagename="Payment" />
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="flex justify-center py-20">
            <div className="w-full max-w-[520px] border border-gray_100 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-[24px] font-semibold text-gray_900">
                Complete Payment
              </h2>
              <p className="mt-2 text-sm text-gray_500">
                Order {location.state?.orderNumber ?? orderId} was placed.
                {typeof amount === "number" && amount > 0
                  ? ` Total due: $${amount.toFixed(2)}.`
                  : " Choose how you want to pay."}
              </p>

              {isCancelled && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Stripe checkout was cancelled. You can retry payment below.
                </div>
              )}

              {paymentError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {paymentError}
                </div>
              )}

              {clientSecret && (
                <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                  Stripe PaymentIntent created
                  {paymentId ? ` (ID: ${paymentId})` : ""}. Add{" "}
                  <code className="font-mono text-xs">
                    VITE_STRIPE_PUBLISHABLE_KEY
                  </code>{" "}
                  and Stripe Elements if your backend uses PaymentIntent instead
                  of Checkout Session redirect.
                </div>
              )}

              {!clientSecret && paymentStatus && (
                <p className="mt-3 text-xs text-gray_500">
                  Payment status:{" "}
                  <span className="font-medium capitalize text-gray_800">
                    {paymentStatus}
                  </span>
                </p>
              )}

              <div className="mt-6 space-y-3">
                {paymentOptions.map((option) => {
                  const isSelected = paymentMethod === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
                        isSelected
                          ? "border-success_207 bg-green-50/50"
                          : "border-gray_100 hover:border-gray_200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={option.value}
                        checked={isSelected}
                        onChange={() => setPaymentMethod(option.value)}
                        className="mt-1 h-4 w-4 accent-green-600"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-gray_900">
                          {option.value === "stripe" ? (
                            <CreditCard
                              size={16}
                              className="text-success_207 shrink-0"
                            />
                          ) : (
                            <Truck
                              size={16}
                              className="text-gray_600 shrink-0"
                            />
                          )}
                          <span>{option.label}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-gray_500">
                          {option.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === "stripe" && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-gray_500">
                  <Lock size={12} className="text-success_207 shrink-0" />
                  <span>Payments are processed securely through Stripe.</span>
                </p>
              )}

              <Button
                type="button"
                variant="green"
                className="mt-6 w-full"
                disabled={submitting}
                onClick={handleContinue}
              >
                {submitting
                  ? paymentMethod === "stripe"
                    ? "Redirecting to Stripe..."
                    : "Saving..."
                  : paymentMethod === "stripe"
                    ? "Pay with Stripe"
                    : "Continue"}
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default PaymentPage;
