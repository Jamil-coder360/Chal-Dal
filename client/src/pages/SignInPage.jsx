import { useContext, useState } from "react";
import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import Container from "../components/global/Container";
import { Eye, EyeOff } from "lucide-react";
import Button from "../components/global/Button";
import { AuthContext } from "../context/AuthContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import { Link } from "react-router";
import { FcGoogle } from "react-icons/fc";

const SignInPage = () => {
  const { signIn, signInWithGoogle } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {};

    for (let [key, value] of formData.entries()) {
      data[key] = value;
    }

    if (!data.email || !data.password) {
      toast.error("Please fill all fields");
      return;
    }

    setSubmitting(true);

    try {
      const { role } = await signIn(data.email, data.password);
      const isAdminRole =
        role === "admin" ||
        role === "super_admin" ||
        role === "supper_admin" ||
        role === "sub_admin";

      toast.success("Login Successful ✅");
      navigate(isAdminRole ? "/account" : "/");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Invalid Email or Password ❌");
      if (
        error.message?.toLowerCase().includes("account is not verified")
      ) {
        navigate("/verify-otp", { state: { email: data.email } });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    try {
      const parsed = await signInWithGoogle();
      toast.success("Google login successful!");
      navigate(
        parsed.role === "admin" ||
          parsed.role === "super_admin" ||
          parsed.role === "sub_admin"
          ? "/account"
          : "/",
      );
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Google login failed");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <PageHading mainname={"Account"} pagename={"Login"} />
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="flex items-center justify-center py-20">
            <div className="w-[520px] border border-gray_50 shadow-xl rounded-[8px]  flex flex-col items-center justify-center gap-5 p-6">
              <h2 className="text-[32px] leading-[120%] text-gray_900 font-semibold text-center">
                Sign In
              </h2>
              <form onSubmit={handleLogin} className=" w-full">
                <div className="relative flex flex-col gap-3 w-full">
                  <input
                    type="text"
                    name="email"
                    id="email"
                    placeholder="Email"
                    className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                  />
                  {/* <div className="relative">
  <input
    type={showPassword ? "text" : "password"}
    name="password"
    id="password"
    placeholder="Password"
    className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
  />

  {showPassword ? (
    <EyeOff
      onClick={() => setShowPassword(false)}
      className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
    />
  ) : (
    <Eye
      onClick={() => setShowPassword(true)}
      className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
    />
  )}
</div> */}
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Password"
                      className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <input type="checkbox" name="" id="" required />
                      <p className="text-[14px] leading-[150%] text-gray_600 font-normal ">
                        Remember me
                      </p>
                    </div>
                    <Link
                      to="/reset-password"
                      className="text-[14px] leading-[150%] text-gray_600 font-normal"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <Button type="submit" variant="green" className="w-full" disabled={submitting}>
                    {submitting ? "Logging in..." : "Login"}
                  </Button>
                </div>
              </form>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-gray_100 px-4 py-3.5 text-sm font-medium text-gray_900 hover:bg-gray_50 disabled:opacity-60"
              >
                <FcGoogle size={20} />
                Continue with Google
              </button>
              <div className="flex items-center gap-1 pb-2">
                <p className="text-[14px] leading-[150%] text-gray_600 font-normal ">
                  Don’t have account?
                </p>
                <Link
                  to="/signup"
                  className="text-[14px] leading-[150%] text-gray_900 font-medium"
                >
                  Register
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default SignInPage;
