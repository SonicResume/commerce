import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMembership } from "../lib/billing";

export default function SuccessPage() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    async function verify() {
      for (let attempt = 0; attempt < 10; attempt++) {
        if (cancelled) return;

        try {
          const membership = await getMembership();

          if (cancelled) return;

          if (membership.paid) {
            setStatus("active");
            return;
          }
        } catch {
          // Allow time for billing synchronization.
        }

        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      if (!cancelled) setStatus("pending");
    }

    verify();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#F5F0E6] flex items-center justify-center p-6">
      <div className="bg-[#FFFCF5] border border-green-200 rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">

        <h1 className="text-3xl font-bold text-green-800 mb-5">
          {status === "active"
            ? "Membership Active"
            : status === "checking"
            ? "Confirming Membership"
            : "Membership Confirmation Pending"}
        </h1>

        <p className="text-gray-600 mb-8">
          {status === "active"
            ? "Your NOAH Commerce membership is active."
            : status === "checking"
            ? "Please wait while we confirm your membership."
            : "Your membership could not yet be confirmed. Check your account before attempting another payment."}
        </p>

        {status !== "checking" && (
          <Link
            to={status === "active" ? "/dashboard" : "/account"}
            className="inline-block bg-green-800 hover:bg-green-900 text-white rounded-xl px-8 py-4 font-semibold"
          >
            {status === "active"
              ? "Open NOAH Commerce"
              : "Check My Account"}
          </Link>
        )}

      </div>
    </main>
  );
}
