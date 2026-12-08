import PortalLayout from "./pages/PortalLayout";
import RequireSignIn from "./components/RequireSignIn";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./pages/Layout";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Contact from "./pages/Contact";
import Pricing from "./pages/Pricing";
import SuccessPage from "./pages/Success";
import AccountPage from "./pages/AccountPage";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import BlogPostPage from "./blog/[slug]/page";
import CreativeStudio from "./pages/CreativeStudio";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<LandingPage />} />

          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Login />} />

          
          <Route path="creative-studio" element={<CreativeStudio />} />

          <Route path="blog" element={<BlogPostPage />} />
          <Route path="blog/:slug" element={<BlogPostPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="success" element={<SuccessPage />} />
          
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
        </Route>
      
        <Route element={<RequireSignIn><PortalLayout /></RequireSignIn>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/support" element={<Contact />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
