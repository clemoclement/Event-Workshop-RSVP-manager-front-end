import { Outlet } from "react-router-dom";
import Footer from "./Footer.jsx";
import Navbar from "./Navbar.jsx";
 

const glow = {
  backgroundColor: "#faf7f5",
  backgroundImage:
    "radial-gradient(ellipse 60% 40% at 0% 0%, #fde6ee 0%, transparent 70%), radial-gradient(ellipse 60% 45% at 100% 100%, #e6e6fb 0%, transparent 70%)",
  backgroundRepeat: "no-repeat",
};

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col text-slate-900" style={glow}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-slate-900 focus:px-4 focus:py-2 focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}