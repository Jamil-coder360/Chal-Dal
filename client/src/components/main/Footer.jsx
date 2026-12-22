import { Link } from "react-router";
import pay_1 from "../../assets/pay_1.png";
import pay_2 from "../../assets/pay_2.png";
import pay_3 from "../../assets/pay_3.png";
import pay_4 from "../../assets/pay_4.png";
import pay_5 from "../../assets/pay_5.png";
import Container from "../global/Container";
import { FaFacebook, FaTwitter } from "react-icons/fa6";
import { FaInstagram } from "react-icons/fa";
import { TiSocialPinterest } from "react-icons/ti";

const payData = [
  { id: 1, name: "Apple Pay", image: pay_1 },
  { id: 2, name: "Visa", image: pay_2 },
  { id: 3, name: "Discover", image: pay_3 },
  { id: 4, name: "Mastercard", image: pay_4 },
  { id: 5, name: "Secure Payment", image: pay_5 },
];

const socialData = [
  { id: "facebook", label: "Facebook", icon: <FaFacebook /> },
  { id: "twitter", label: "Twitter", icon: <FaTwitter /> },
  { id: "pinterest", label: "Pinterest", icon: <TiSocialPinterest /> },
  { id: "instagram", label: "Instagram", icon: <FaInstagram /> },
];

const Footer = () => {
  return (
    <div className="mt-12">
      {/* Newsletter Strip */}
      <div className="glass-panel border-x-0 px-5 lg:px-8 py-9 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/4 h-44 w-72 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <Container>
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Left text */}
            <div className="text-center lg:text-left max-w-md">
              <h2 className="text-[22px] sm:text-[26px] font-semibold text-gray_900 mb-1.5 leading-[130%]">
                Subscribe to our <span className="exclusive-text">Newsletter</span>
              </h2>
              <p className="text-sm text-gray_500 leading-[160%]">
                Get fresh organic deals, seasonal harvests, and exclusive member
                offers delivered to your inbox.
              </p>
            </div>

            {/* Email input + button */}
            <form
              onSubmit={(event) => event.preventDefault()}
              className="flex w-full max-w-[460px] items-stretch rounded-full border border-gray_200/80 bg-white/90 dark:bg-black/30 shadow-sm backdrop-blur-md focus-within:border-success_207 focus-within:shadow-[0_0_20px_rgba(0,178,7,0.18)] transition-all overflow-hidden"
            >
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 min-w-0 px-5 py-3.5 text-sm text-gray_700 outline-none bg-transparent"
              />
              <button
                type="submit"
                className="glossy-btn glossy-btn-green shrink-0 bg-gradient-to-b from-[#08c90f] to-success_207 text-white font-semibold text-sm sm:text-base px-6 sm:px-8 py-3.5 rounded-full cursor-pointer"
              >
                Subscribe
              </button>
            </form>

            {/* Social icons */}
            <div className="flex items-center gap-2 shrink-0">
              {socialData.map((item) => (
                <a
                  key={item.id}
                  href="#"
                  aria-label={item.label}
                  className="hover-lift h-10 w-10 rounded-full border border-gray_200/70 bg-white/60 dark:bg-white/5 text-gray_700 hover:text-white hover:bg-success_207 hover:border-success_207 hover:shadow-[0_6px_18px_rgba(0,178,7,0.35)] flex items-center justify-center transition-all"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </Container>
      </div>

      {/* Main Footer */}
      <footer className="relative overflow-hidden bg-gradient-to-b from-[#111c17] via-[#0d1612] to-[#080f0c] dark:from-[#07100c] dark:via-[#050c09] dark:to-[#030705] text-gray_400 px-5 lg:px-8 pt-16 pb-8">
        {/* Subtle top emerald glow line */}
        <div
          aria-hidden="true"
          className="exclusive-divider absolute inset-x-0 top-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <Container>
          <div className="relative z-10">
            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.5fr)_repeat(4,1fr)] gap-10 lg:gap-8 mb-12 items-start">
              {/* Brand */}
              <div className="flex flex-col items-start">
                <Link
                  to="/"
                  className="inline-flex items-center mb-5 transition-transform duration-300 hover:scale-[1.03]"
                >
                  <img
                    src="/logof.png"
                    alt="Ecobazar"
                    className="h-9 sm:h-10 w-auto object-contain object-left"
                  />
                </Link>

                <p className="text-sm leading-relaxed text-gray-400 mb-6 max-w-xs">
                  Fresh organic produce, pantry essentials, and eco-friendly
                  groceries delivered straight to your doorstep with care.
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <a
                    href="tel:+12195550114"
                    className="text-white font-medium border-b border-success_207/80 pb-1 hover:text-emerald-300 transition-colors"
                  >
                    (219) 555-0114
                  </a>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">
                    or
                  </span>
                  <a
                    href="mailto:Proxy@gmail.com"
                    className="text-emerald-400 font-medium border-b border-success_207/80 pb-1 hover:text-emerald-300 transition-colors"
                  >
                    Proxy@gmail.com
                  </a>
                </div>
              </div>

              {/* My Account */}
              <div>
                <h4 className="text-white font-semibold mb-5 text-sm tracking-wide uppercase">
                  My Account
                </h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      to="/account"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      My Account
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/order_history"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Order History
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/cart"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Shopping Cart
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/wishlist"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Wishlist
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Helps */}
              <div>
                <h4 className="text-white font-semibold mb-5 text-sm tracking-wide uppercase">
                  Helps
                </h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      to="/contact"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Contact
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/faqs"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      FAQs
                    </Link>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Terms &amp; Condition
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Privacy Policy
                    </a>
                  </li>
                </ul>
              </div>

              {/* Proxy */}
              <div>
                <h4 className="text-white font-semibold mb-5 text-sm tracking-wide uppercase">
                  Proxy
                </h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      to="/about"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Shop
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Products
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/order_history"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Track Order
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Categories */}
              <div>
                <h4 className="text-white font-semibold mb-5 text-sm tracking-wide uppercase">
                  Categories
                </h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      to="/shop?category=fruit-vegetables"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Fruit &amp; Vegetables
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=meat-fish"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Meat &amp; Fish
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=bread-bakery"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Bread &amp; Bakery
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=beverages"
                      className="text-gray-400 hover:text-emerald-400 hover:translate-x-1 inline-block transition-all"
                    >
                      Beauty &amp; Health
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-xs text-gray-400 text-center md:text-left">
                Ecobazar eCommerce © {new Date().getFullYear()}. All Rights
                Reserved.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {payData.map((item) => (
                  <div
                    key={item.id}
                    className="hover-lift rounded-lg border border-white/10 bg-white/10 backdrop-blur-sm px-2.5 py-1.5 flex items-center justify-center h-8"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-4.5 w-auto object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default Footer;
