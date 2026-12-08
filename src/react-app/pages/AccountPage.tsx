import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, ShieldAlert, LogOut, Sparkles } from "lucide-react";
import { auth } from "../lib/firebase";
import { signOut, type User as FirebaseUser } from "firebase/auth";
import { billingRequest, getMembership } from "../lib/billing";

export default function AccountPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [membership, setMembership] = useState<{
    plan: string;
    paid: boolean;
    subscriptionStatus: string;
    cancelAtPeriodEnd?: boolean;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let generation = 0;

    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      const requestId = ++generation;

      setUser(currentUser);
      setMembership(null);
      setError("");
      setLoading(true);

      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const data = await getMembership();

        if (active && requestId === generation) {
          setMembership(data);
        }
      } catch (err) {
        if (active && requestId === generation) {
          setError(err instanceof Error ? err.message : "Unable to load membership.");
        }
      } finally {
        if (active && requestId === generation) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  const cancelMembership = async () => {
    if (!window.confirm("Cancel renewal at the end of your billing period?")) return;

    const uid = auth.currentUser?.uid;
    setBusy(true);
    setError("");

    try {
      await billingRequest("cancel", "POST");
      const data = await getMembership();

      if (auth.currentUser?.uid === uid) {
        setMembership(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancellation failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading membership...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl p-8 space-y-8">

        <div className="flex justify-between items-center border-b pb-5">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm font-bold text-emerald-600"
          >
            Dashboard
          </button>

          <h1 className="font-black">NOAH Commerce Account</h1>
        </div>

        <div className="flex items-center gap-4 bg-slate-100 p-5 rounded-2xl">
          <User className="text-emerald-600" />
          <div>
            <p className="text-xs text-gray-400">EMAIL</p>
            <p className="font-bold">{user?.email}</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl">
            {error}
          </div>
        )}

        <div className="bg-slate-900 text-white rounded-3xl p-6 space-y-5">
          <div className="flex gap-2 items-center">
            <Sparkles className="text-yellow-400" />
            <h2 className="font-black">
              {membership
                ? `${membership.plan.toUpperCase()} MEMBERSHIP`
                : "MEMBERSHIP UNAVAILABLE"}
            </h2>
          </div>

          <p className="text-sm text-slate-300">
            Status: {membership?.subscriptionStatus || "Unavailable"}
          </p>

          <p className="text-sm text-slate-300">
            Managed securely through NOAH centralized billing.
          </p>

          {membership?.cancelAtPeriodEnd && (
            <p className="text-yellow-300 text-sm">
              Your membership will end at the close of your current billing period.
            </p>
          )}

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl font-bold"
          >
            Open Dashboard
          </button>

          {membership && !membership.paid && (
            <button
              onClick={() => navigate("/pricing")}
              className="w-full bg-white text-black py-3 rounded-xl font-bold"
            >
              View Membership Plans
            </button>
          )}

          {membership?.paid && !membership.cancelAtPeriodEnd && (
            <button
              disabled={busy}
              onClick={cancelMembership}
              className="w-full border border-red-400 text-red-300 py-3 rounded-xl"
            >
              {busy ? "Processing..." : "Cancel Membership Renewal"}
            </button>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="w-full border p-4 rounded-xl flex justify-center gap-2"
        >
          <LogOut size={16} />
          Logout
        </button>

        <div className="text-xs text-center text-gray-400 flex justify-center gap-2">
          <ShieldAlert size={14} />
          Firebase secured account access
        </div>

      </div>
    </div>
  );
}
