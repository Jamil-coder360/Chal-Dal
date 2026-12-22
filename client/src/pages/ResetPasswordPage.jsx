import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../components/global/Button";
import Container from "../components/global/Container";
import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import { authApi, parseOtpResponse } from "../services/authApi";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleRequestOtp = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await authApi.forgotPassword({ email });
      const parsed = parseOtpResponse(response);
      if (!parsed.token) {
        throw new Error("Password reset OTP token was not returned");
      }
      setOtpToken(parsed.token);
      setStep("otp");
      toast.success("Password reset OTP sent to your email");
    } catch (error) {
      toast.error(error.message || "Unable to send reset OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await authApi.verifyOtp({
        token: otpToken,
        otp,
      });
      const token =
        response?.data?.accessToken ??
        response?.accessToken ??
        response?.data?.token ??
        response?.token ??
        "";
      if (!token) {
        throw new Error("Password reset access token was not returned");
      }
      setAccessToken(token);
      setStep("password");
      toast.success("OTP verified");
    } catch (error) {
      toast.error(error.message || "Unable to verify reset OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword(passwords, accessToken);
      toast.success("Password reset successfully");
      navigate("/signin");
    } catch (error) {
      toast.error(error.message || "Unable to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHading mainname="Account" pagename="Reset Password" />
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="flex items-center justify-center py-20">
            <form
              onSubmit={
                step === "email"
                  ? handleRequestOtp
                  : step === "otp"
                    ? handleVerifyOtp
                    : handleReset
              }
              className="w-full max-w-[520px] border border-gray_50 shadow-xl rounded-[8px] flex flex-col gap-5 p-6"
            >
              <h2 className="text-[32px] leading-[120%] text-gray_900 font-semibold text-center">
                Reset password
              </h2>

              {step === "email" && (
                <>
                  <p className="text-sm text-gray_600 text-center">
                    Enter your account email to receive a reset OTP.
                  </p>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email"
                    required
                    className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                  />
                </>
              )}

              {step === "otp" && (
                <>
                  <p className="text-sm text-gray_600 text-center">
                    Enter the 6-digit OTP sent to {email}.
                  </p>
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
                </>
              )}

              {step === "password" && (
                <>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(event) =>
                      setPasswords((current) => ({
                        ...current,
                        newPassword: event.target.value,
                      }))
                    }
                    placeholder="New password"
                    required
                    className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                  />
                  <input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(event) =>
                      setPasswords((current) => ({
                        ...current,
                        confirmPassword: event.target.value,
                      }))
                    }
                    placeholder="Confirm new password"
                    required
                    className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                  />
                </>
              )}

              <Button
                type="submit"
                variant="green"
                className="w-full"
                disabled={submitting}
              >
                {submitting
                  ? "Please wait..."
                  : step === "email"
                    ? "Send reset OTP"
                    : step === "otp"
                      ? "Verify OTP"
                      : "Reset Password"}
              </Button>
            </form>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default ResetPasswordPage;
