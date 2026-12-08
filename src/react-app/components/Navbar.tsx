// src/react-app/components/Navbar.tsx
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { signOut, type User } from "firebase/auth";
import { auth } from "../lib/firebase";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return auth.onAuthStateChanged(currentUser => {
      setUser(currentUser);
      setReady(true);
    });
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  };

  return (
    <nav style={{
      display: "flex",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "16px",
      width: "100%",
      boxSizing: "border-box",
      alignItems: "center",
      padding: "16px 20px",
      maxWidth: "1100px",
      margin: "0 auto",
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>

      {/* LEFT BRAND LOGO */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0, whiteSpace: "nowrap" }}>
        <img src="/logo.png" style={{ width: "30px", height: "30px", objectFit: "contain" }} alt="Logo" />
        <Link to="/" style={{ fontWeight: "800", textDecoration: "none", color: "#0c4a6e", letterSpacing: "-0.02em" }}>
         NOAH Commerce
        </Link>
      </div>

      {/* CENTER LINK NAVIGATION POOL */}
      <div style={{ display: "flex", gap: "18px", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <Link to="/" style={link}>Home</Link>
        <Link to="/creative-studio" style={link}>Creative Studio</Link>
        <Link to="/blog" style={link}>Blog</Link>
        <Link to="/pricing" style={link}>Pricing</Link>
        <Link to="/contact" style={link}>Contact</Link>
      </div>

      {/* RIGHT ACTION BUTTON TRIGGER */}
      <div style={{ display: "flex", gap: "15px", flexShrink: 0 }}>
        {ready && (user ? (
          <div style={{display:"flex", gap:"14px", alignItems:"center", flexWrap:"wrap"}}>
            <Link to="/dashboard" style={link}>Dashboard</Link>
            <Link to="/account" style={link}>My Account</Link>
            <button onClick={logout} style={button}>Sign Out</button>
          </div>
        ) : (
          <Link to="/login" style={{...button, textDecoration:"none"}}>
            Start Free / Sign In
          </Link>
        ))}
      </div>

    </nav>
  );
}

const link = {
  whiteSpace: "nowrap" as const,
  textDecoration: "none",
  color: "#475569",
  fontSize: "14px",
  fontWeight: "600",
};

const button = {
  whiteSpace: "nowrap" as const,
  padding: "10px 20px",
  background: "linear-gradient(135deg, #0284c7 0%, #db2777 100%)",
  color: "white",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: "700",
  textTransform: "uppercase" as const,
  letterSpacing: "0.03em",
};