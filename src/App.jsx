import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Services from "./pages/Services.jsx";
import Blog from "./pages/Blog.jsx";
import Team from "./pages/Team.jsx";
import Contact from "./pages/Contact.jsx";
import Markets from "./pages/Markets.jsx";
import Invoicing from "./pages/Invoicing.jsx";
import NotFound from "./pages/NotFound.jsx";

// Set VITE_INVOICE_ONLY=true at build time for a dedicated invoice-only deployment.
const invoiceOnly = import.meta.env.VITE_INVOICE_ONLY === "true";

export default function App() {
  if (invoiceOnly) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="*" element={<Invoicing />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Standalone tool: rendered outside Layout so the public share link has no site nav/footer. */}
        <Route path="/services/invoicing" element={<Invoicing />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/insights" element={<Blog />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
