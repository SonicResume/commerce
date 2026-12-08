import { useEffect, useState, type ReactNode } from "react";
import { Navigate, Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import { getMembership } from "../lib/billing";

export default function RequireMembership({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let generation = 0;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const current = ++generation;

      setStatus("loading");

      if (!user) {
        setStatus("login");
        return;
      }

      try {
        const membership = await getMembership();

        if (current === generation) {
          setStatus(membership.paid ? "allowed" : "free");
        }
      } catch {
        if (current === generation) {
          setStatus("error");
        }
      }
    });

    return () => {
      generation++;
      unsubscribe();
    };
  }, []);

  if (status === "login") {
    return <Navigate to="/login" replace />;
  }

  if (status === "free") {
    return <Navigate to="/pricing" replace />;
  }

  if (status === "allowed") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F5F0E6] text-green-900 gap-4">
      <p>
        {status === "error"
          ? "Unable to verify membership. Please try again."
          : "Verifying your membership..."}
      </p>
      {status === "error" && (
        <Link to="/account" className="underline">
          Return to account
        </Link>
      )}
    </div>
  );
}
