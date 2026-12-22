import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../components/global/Button";
import Container from "../components/global/Container";
import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import { authApi, parseOtpResponse } from "../services/authApi";

const VerifyOtpPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = location.state?.email ?? "";
  const [email, setEmail] = useState(initialEmail);
  const storedToken = initialEmail
    ? sessionStorage.getItem(`ecobazar_otp_token:${initialEmail}`)
    : "";
  const [token, setToken] = useState(
    location.state?.token ?? storedToken ?? "",
  );
  const tokenRef = useRef(location.state?.token ?? storedToken ?? "");
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const initialResendStarted = useRef(false);

  const handleResend = useCallback(async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setResending(true);
    try {
      const response = await authApi.resendOtp({ email });
      const otpResponse = parseOtpResponse(response);
      if (!otpResponse.token) {
        throw new Error("OTP verification token was not returned");
      }
      tokenRef.current = otpResponse.token;
      sessionStorage.setItem(
        `ecobazar_otp_token:${email}`,
        otpResponse.token,
      );
      setToken(otpResponse.token);
      toast.success("A new OTP was sent to your email");
    } catch (error) {
      toast.error(error.message || "Unable to resend OTP");
    } finally {
      setResending(false);
    }
  }, [email]);

  useEffect(() => {
    if (initialResendStarted.current || token || !email) return;
    initialResendStarted.current = true;
    handleResend();
  }, [email, handleResend, token]);

  const handleVerify = async (event) => {
    event.preventDefault();
    const verificationToken = tokenRef.current || token;
    if (!verificationToken) {
      toast.error("Please request a new OTP");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.verifyOtp({ token: verificationToken, otp });
      sessionStorage.removeItem(`ecobazar_otp_token:${email}`);
      toast.success("Account verified. Please sign in.");
      navigate("/signin", { state: { email } });
    } catch (error) {
      toast.error(error.message || "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHading mainname="Account" pagename="Verify OTP" />
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="flex items-center justify-center py-20">
            <form
              onSubmit={handleVerify}
              className="w-full max-w-[520px] border border-gray_50 shadow-xl rounded-[8px] flex flex-col gap-5 p-6"
            >
              <h2 className="text-[32px] leading-[120%] text-gray_900 font-semibold text-center">
                Verify your account
              </h2>
              <p className="text-sm text-gray_600 text-center">
                Enter the 6-digit OTP sent to your email.
              </p>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email"
                required
                className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
              />
              <input
                type="text"
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="6-digit OTP"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full text-center tracking-[0.5em]"
              />
              <Button
                type="submit"
                variant="green"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Verifying..." : "Verify OTP"}
              </Button>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-sm font-medium text-success_207 disabled:opacity-60"
              >
                {resending ? "Sending..." : "Resend OTP"}
              </button>
            </form>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default VerifyOtpPage;
