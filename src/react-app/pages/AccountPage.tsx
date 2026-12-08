import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";
import { type User } from "firebase/auth";
import { auth } from "../lib/firebase";
import { getMembership, billingRequest } from "../lib/billing";

export default function AccountPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [membership, setMembership] = useState<Awaited<ReturnType<typeof getMembership>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let generation = 0;

    const unsubscribe = auth.onAuthStateChanged(async currentUser => {
      const request = ++generation;
      setUser(currentUser);
      setMembership(null);
      setLoading(true);
      setError("");

      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const data = await getMembership();
        if (active && request === generation) setMembership(data);
      } catch {
        if (active && request === generation)
          setError("Unable to load membership. Please try again.");
      } finally {
        if (active && request === generation) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  const upgrade = async () => {
    if (upgrading) return;

    setUpgrading(true);
    setError("");

    try {
      await auth.authStateReady();
      const currentUser = auth.currentUser;

      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      await currentUser.reload();

      

      await currentUser.getIdToken(true);

      const data = await billingRequest("checkout", "POST", {
        });

      if (!data.url) {
        throw new Error("Unable to open checkout.");
      }

      const checkoutUrl = new URL(data.url);

      if (checkoutUrl.origin !== "https://checkout.stripe.com") {
        throw new Error("Invalid checkout destination.");
      }

      window.location.assign(checkoutUrl.href);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open checkout. Please try again."
      );
    } finally {
      setUpgrading(false);
    }
  };

  const manageBilling = async () => {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      const data = await billingRequest("portal", "POST");
      const url = new URL(data.url);

      if (url.origin !== "https://billing.stripe.com") {
        throw new Error("Invalid billing destination.");
      }

      window.location.assign(url.href);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open billing portal."
      );
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!window.confirm("Cancel renewal at the end of your billing period?")) return;
    const uid = auth.currentUser?.uid;
    setBusy(true);
    setError("");

    try {
      await billingRequest("cancel", "POST");
      const data = await getMembership();
      if (auth.currentUser?.uid === uid) setMembership(data);
    } catch {
      setError("Unable to cancel renewal. Please contact support.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 lg:px-12">
      <div className="mx-auto max-w-7xl border border-slate-200 bg-white p-8 sm:p-12">

        <h1 className="mb-10 text-3xl font-bold tracking-tight text-slate-900">
          My Account
        </h1>

        <div className="flex items-center gap-4 border-b pb-6">
          <div className="rounded-full bg-[#e8efe6] p-4">
            <UserRound size={28} className="text-[#315e42]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-slate-500">Account name</p>
            <p className="font-semibold">
              {user?.displayName || "Commerce Member"}
            </p>
            <p className="break-all text-sm text-slate-500">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="grid gap-8 py-10 md:grid-cols-2">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-5">
            <span className="text-slate-600">Membership</span>
            <span className="font-semibold">
              {loading ? "Loading..." : !membership
                ? "Unavailable"
                : membership.paid ? "Commerce Pro" : "Commerce Free"}
            </span>
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-200 pb-5">
            <span className="text-slate-600">Account status</span>
            <span className="font-semibold text-[#315e42]">
              {user ? "Signed in" : "Checking..."}
            </span>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {membership && !membership.paid && (
          <div className="space-y-4 border border-slate-200 bg-slate-50 p-8">
            <h2 className="text-xl font-bold text-[#315e42]">
              Upgrade to Commerce Pro
            </h2>
            <p className="text-2xl font-bold">$19/month</p>
            <p className="text-sm text-slate-600">
              Unlock all premium creative and business tools.
            </p>
            <button
              type="button"
              onClick={upgrade}
              disabled={upgrading}
              className="rounded-lg bg-[#315e42] px-8 py-3 font-semibold text-white hover:bg-[#244832] disabled:opacity-50">
              {upgrading ? "Opening secure checkout..." : "Upgrade Membership"}
            </button>
          </div>
        )}

        {membership?.paid && (
          <div className="space-y-3 rounded-xl bg-[#e8efe6] p-5">
            <h2 className="font-bold text-[#315e42]">
              Commerce Pro Membership
            </h2>
            <p className="text-sm">
              {membership.cancelAtPeriodEnd
                ? "Your membership ends at the close of your billing period."
                : "Your premium membership is active."}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={manageBilling}
              className="block rounded-lg bg-[#315e42] px-6 py-3 font-semibold text-white hover:bg-[#244832] disabled:opacity-50">
              Manage Billing
            </button>

            {!membership.cancelAtPeriodEnd && (
              <button disabled={busy} onClick={cancel}
                className="text-sm text-red-700 underline">
                {busy ? "Processing..." : "Cancel renewal"}
              </button>
            )}
          </div>
        )}



      </div>
    </main>
  );
}
