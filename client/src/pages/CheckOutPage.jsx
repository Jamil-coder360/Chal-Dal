import { useContext, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { CreditCard, Lock, Truck } from "lucide-react";
import { useAppSelector } from "../store/hooks";

import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import Container from "../components/global/Container";
import Button from "../components/global/Button";
import { getProductImage } from "../utils/productImage";
import useAccountData from "../hooks/useAccountData";
import { AuthContext } from "../context/AuthContext";
import { accountApi } from "../services/accountApi";
import { userDataApi } from "../services/userDataApi";
import { clearCart } from "../features/cart/cartSlice";

const PAID_STATUSES = new Set(["paid", "succeeded", "completed"]);

const paymentMethods = [
  {
    value: "stripe",
    label: "Stripe (Card / Online Payment)",
    description: "Pay securely with Visa, Mastercard, or debit card",
  },
  {
    value: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives",
  },
];

const CheckOutPage = () => {
  const [shipToDifferent, setShipToDifferent] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [submitting, setSubmitting] = useState(false);
  const [billing, setBilling] = useState({
    firstName: "",
    lastName: "",
    company: "",
    street: "",
    country: "",
    state: "",
    zip: "",
    email: "",
    phone: "",
    note: "",
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token } = useContext(AuthContext);
  const { profile, primaryAddress, saveAddress } = useAccountData();

  // Cart items 
  const cartItems = useAppSelector((state) => state.cart.items);

  // Total calculate 
  const subtotal = cartItems.reduce((sum, item) => {
    const price = parseFloat(item.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  useEffect(() => {
    const nameParts = String(profile?.name ?? "").trim().split(/\s+/);
    Promise.resolve().then(() =>
      setBilling((current) => ({
        ...current,
        firstName: nameParts[0] ?? "",
        lastName: nameParts.slice(1).join(" "),
        email: profile?.email ?? "",
        street: primaryAddress?.street ?? "",
        country: primaryAddress?.country ?? "",
        state: primaryAddress?.state ?? "",
        zip: primaryAddress?.postalCode ?? "",
        phone:
          primaryAddress?.phoneNumber ?? profile?.phoneNumber ?? "",
      })),
    );
  }, [primaryAddress, profile]);

  const updateBilling = (field) => (event) =>
    setBilling((current) => ({
      ...current,
      [field]: event.target.value,
    }));

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error("Please sign in to place an order");
      navigate("/signin");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setSubmitting(true);
    try {
      await userDataApi.saveCart(cartItems, token);
      const savedAddress = await saveAddress({
        zoneId: billing.state || billing.country,
        street: billing.street,
        phoneNumber: billing.phone,
        city: billing.state,
        state: billing.state,
        country: billing.country,
        postalCode: billing.zip,
        addressType: "home",
      });
      const addressId = savedAddress?.id ?? savedAddress?._id;

      if (!addressId) {
        throw new Error("Unable to determine the saved address");
      }

      const orderResponse = await accountApi.createOrder(
        {
          addressId,
          note: billing.note || undefined,
        },
        token,
      );
      const order =
        orderResponse?.data?.order ??
        orderResponse?.data ??
        orderResponse?.order ??
        orderResponse;
      const orderId = order?.id ?? order?._id;

      if (!orderId) {
        throw new Error("Order was created but its ID was not returned");
      }

      if (paymentMethod === "cod") {
        dispatch(clearCart());
        toast.success("Order placed successfully");
        navigate("/order_history");
        return;
      }

      let paymentResponse;
      try {
        paymentResponse = await accountApi.createPayment({ orderId }, token);
      } catch (paymentError) {
        toast.error(
          paymentError.message ||
            "Order placed, but unable to start Stripe payment",
        );
        navigate(`/payment/${orderId}`, {
          state: {
            orderId,
            orderNumber: order?.orderNumber,
            paymentMethod: "stripe",
            paymentError: paymentError.message,
            amount: subtotal,
          },
        });
        return;
      }

      const { checkoutUrl, clientSecret, paymentId, status } =
        accountApi.extractPaymentInfo(paymentResponse);

      if (checkoutUrl) {
        dispatch(clearCart());
        toast.success("Redirecting to Stripe Checkout...");
        window.location.assign(checkoutUrl);
        return;
      }

      if (PAID_STATUSES.has(status)) {
        dispatch(clearCart());
        toast.success("Payment completed successfully");
        navigate("/order_history");
        return;
      }

      if (clientSecret) {
        dispatch(clearCart());
        navigate(`/payment/${orderId}`, {
          state: {
            orderId,
            orderNumber: order?.orderNumber,
            paymentId,
            clientSecret,
            paymentMethod: "stripe",
            paymentStatus: status,
            amount: subtotal,
          },
        });
        return;
      }

      dispatch(clearCart());
      toast.success("Order placed. Continue to complete payment.");
      navigate(`/payment/${orderId}`, {
        state: {
          orderId,
          orderNumber: order?.orderNumber,
          paymentId,
          paymentMethod: "stripe",
          paymentStatus: status,
          amount: subtotal,
        },
      });
    } catch (error) {
      toast.error(error.message || "Unable to place order");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <PageHading pagename="Checkout" mainname={"Shopping Cart"} />

      <Section className="pt-4 lg:pt-8 pb-8 lg:pb-20 px-5 lg:px-0">
        <Container>
          <div className="">
            <form
              onSubmit={handlePlaceOrder}
              className="flex flex-col lg:flex-row gap-5 lg:gap-8 items-start"
            >
              {/* Left: Billing Form */}
              <div className="w-full lg:w-[872px]">
                <h2 className="text-2xl font-medium leading-[150%] text-gray_900 mb-6">
                  Billing Information
                </h2>

                {/* Name Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      First name
                    </label>
                    <input
                      type="text"
                      value={billing.firstName}
                      onChange={updateBilling("firstName")}
                      placeholder="Your first name"
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      Last name
                    </label>
                    <input
                      type="text"
                      value={billing.lastName}
                      onChange={updateBilling("lastName")}
                      placeholder="Your last name"
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900mb-1">
                      Company Name{" "}
                      <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={billing.company}
                      onChange={updateBilling("company")}
                      placeholder="Company name"
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                </div>

                {/* Street Address */}
                <div className="mb-4">
                  <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={billing.street}
                    onChange={updateBilling("street")}
                    placeholder="Street address"
                    required
                    className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                  />
                </div>

                {/* Country / State / Zip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      Country / Region
                    </label>
                    <select
                      value={billing.country}
                      onChange={updateBilling("country")}
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 focus:outline-none focus:border-green-500 bg-white"
                    >
                      <option value="">Select</option>
                      <option>Bangladesh</option>
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>India</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      States
                    </label>
                    <select
                      value={billing.state}
                      onChange={updateBilling("state")}
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray-500 focus:outline-none focus:border-green-500 bg-white"
                    >
                      <option value="">Selects</option>
                      <option>Dhaka</option>
                      <option>Chittagong</option>
                      <option>Barisal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      Zip Code
                    </label>
                    <input
                      type="text"
                      value={billing.zip}
                      onChange={updateBilling("zip")}
                      placeholder="Zip Code"
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                </div>

                {/* Email / Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={billing.email}
                      onChange={updateBilling("email")}
                      placeholder="Email Address"
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={billing.phone}
                      onChange={updateBilling("phone")}
                      placeholder="Phone number"
                      required
                      className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                    />
                  </div>
                </div>

                {/* Ship to different */}
                <div className="flex items-center gap-2 mb-8">
                  <input
                    type="checkbox"
                    id="ship-diff"
                    checked={shipToDifferent}
                    onChange={() => setShipToDifferent(!shipToDifferent)}
                    className="w-4 h-4 accent-green-500 cursor-pointer"
                  />
                  <label
                    htmlFor="ship-diff"
                    className="text-sm leading-[150%] font-normal text-gray_900 cursor-pointer"
                  >
                    Ship to a different address
                  </label>
                </div>

                {/* Additional Info */}
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  Additional Info
                </h2>
                <div>
                  <label className="block text-sm leading-[150%] font-normal text-gray_900 mb-1">
                    Order Notes{" "}
                    <span className="text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    rows={5}
                    value={billing.note}
                    onChange={updateBilling("note")}
                    placeholder="Notes about your order, e.g. special notes for delivery"
                    className="w-full border border-gray_100 rounded-md px-4 py-3.5 text-sm text-gray_700 placeholder-gray-400 focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>

              {/* Right: Order Summary */}
              <div className="w-full max-w-[424px] bg-white border border-gray-200 rounded-xl p-6 ">
                <h3 className="text-[20px] font-medium leading-[150%] text-gray_900 mb-3">
                  Order Summery
                </h3>

                {/* Cart Items */}
                {cartItems.length > 0 ? (
                  cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 border-b border-gray-100"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-15 h-15 rounded-lg bg-green-50 flex items-center justify-center text-xl shrink-0">
                          {getProductImage(item) ? (
                            <img
                              src={getProductImage(item)}
                              alt={item.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            ""
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-normal leading-[150%] text-gray_900">
                            {item.name}
                          </p>
                          {item.quantity > 1 && (
                            <p className="text-sm font-normal leading-[150%] text-gray_900">
                              x{item.quantity}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="text-sm font-normal leading-[150%] text-gray_900">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-center text-gray-400">
                    <p>No Product on CheckOut</p>
                  </div>
                )}

                {/* Totals */}
                <div className="pt-3 pb-6 space-y-2">
                  <div className="flex justify-between text-sm text-gray_700 py-3 border-b border-b-gray_100">
                    <span>Subtotal:</span>
                    <span className="text-gray-800">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray_700 py-3 border-b border-b-gray_100">
                    <span>Shipping:</span>
                    <span className="text-green-500 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-gray-800  pt-3">
                    <span>Total:</span>
                    <span className="text-base">${subtotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <h4 className="text-[20px] font-medium leading-[150%] text-gray_900 mb-3">
                    Payment Method
                  </h4>
                  <div className="space-y-2.5">
                    {paymentMethods.map((method) => {
                      const isSelected = paymentMethod === method.value;
                      return (
                        <label
                          key={method.value}
                          className={`flex items-start gap-3 cursor-pointer rounded-lg border px-4 py-3 transition ${
                            isSelected
                              ? "border-success_207 bg-green-50/50"
                              : "border-gray_100 hover:border-gray_200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method.value}
                            checked={isSelected}
                            onChange={() => setPaymentMethod(method.value)}
                            className="mt-1 w-4 h-4 accent-green-600 cursor-pointer"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray_900">
                              {method.value === "stripe" ? (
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
                              <span>{method.label}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-gray_500">
                              {method.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {paymentMethod === "stripe" && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-gray_500">
                      <Lock size={12} className="text-success_207 shrink-0" />
                      <span>
                        You will be redirected to Stripe&apos;s secure checkout
                        after clicking Place Order.
                      </span>
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="green"
                  className="w-full !py-4"
                  disabled={submitting}
                >
                  {submitting
                    ? paymentMethod === "stripe"
                      ? "Redirecting to Stripe..."
                      : "Placing order..."
                    : paymentMethod === "stripe"
                      ? "Place Order & Pay with Stripe"
                      : "Place Order"}
                </Button>
              </div>
            </form>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default CheckOutPage;
