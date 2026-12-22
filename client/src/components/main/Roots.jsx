import { Outlet } from 'react-router';
import Header from "./Header";
import Footer from "./Footer";
import { QuickViewProvider } from '../../context/QuickViewContext';
import { CartPopupProvider } from '../../context/CartPopupContext';
import BannerProvider from '../../context/BannerProvider';

const Roots = () => {
  return (
    <BannerProvider>
      <QuickViewProvider>
        <CartPopupProvider>
          <div className="relative min-h-screen overflow-x-clip">
            {/* Ambient glossy background glow orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
            >
              <div className="animate-float-slow absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/18" />
              <div className="animate-float-slow-reverse absolute top-1/3 -right-28 h-[28rem] w-[28rem] rounded-full bg-teal-300/20 blur-3xl dark:bg-cyan-500/12" />
              <div className="animate-float-slow absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-lime-300/15 blur-3xl dark:bg-emerald-600/12" />
            </div>
            <Header />
            <main className="animate-fade-up">
              <Outlet />
            </main>
            <Footer />
          </div>
        </CartPopupProvider>
      </QuickViewProvider>
    </BannerProvider>
  )
}

export default Roots