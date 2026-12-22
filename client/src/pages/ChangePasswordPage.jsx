import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import Button from "../components/global/Button";
import Container from "../components/global/Container";
import PageHading from "../components/global/PageHading";
import Section from "../components/global/Section";
import { AuthContext } from "../context/AuthContext";
import { authApi } from "../services/authApi";

const ChangePasswordPage = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = async (event) => {
    event.preventDefault();
    if (!token) {
      toast.error("Please sign in again");
      navigate("/signin");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.changePassword(passwords, token);
      toast.success("Password changed successfully");
      navigate("/account");
    } catch (error) {
      toast.error(error.message || "Unable to change password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHading mainname="Account" pagename="Change Password" />
      <Section className="px-5 lg:px-0">
        <Container>
          <div className="flex items-center justify-center py-20">
            <form
              onSubmit={handleChange}
              className="w-full max-w-[520px] border border-gray_50 shadow-xl rounded-[8px] flex flex-col gap-5 p-6"
            >
              <h2 className="text-[32px] leading-[120%] text-gray_900 font-semibold text-center">
                Change password
              </h2>
              {[
                ["oldPassword", "Current password"],
                ["newPassword", "New password"],
                ["confirmPassword", "Confirm new password"],
              ].map(([name, placeholder]) => (
                <input
                  key={name}
                  type="password"
                  name={name}
                  value={passwords[name]}
                  onChange={(event) =>
                    setPasswords((current) => ({
                      ...current,
                      [name]: event.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  required
                  className="py-3.5 px-4 border border-gray_100 rounded-[10px] w-full"
                />
              ))}
              <Button
                type="submit"
                variant="green"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Changing..." : "Change Password"}
              </Button>
            </form>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default ChangePasswordPage;
