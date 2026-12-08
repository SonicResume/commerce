import { useState } from "react";
import { auth } from "../lib/firebase";

const plans = [
  {
    name: "Free",
    planKey: "free",
    price: 0,
    desc: "Explore NOAH Commerce.",
    stripePriceId: null,
    features: [
      "Free account",
      "Platform preview",
    ],
  },
  {
    name: "Commerce Pro",
    planKey: "pro",
    price: 19,
    desc: "Create. Promote. Sell.",
    stripePriceId: "price_1TbF9BPE4wCsfg732ScUJfmc",
    features: [
      "Full Commerce tool access",
      "CreativeStudio",
      "Product and marketing content",
      "Document translation",
      "PDF and Word exports",
    ],
  },
];

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);

 async function checkout(plan: any) {
  if (plan.planKey === "free") {
    window.location.href = "/login";
    return;
  }

  setLoading(plan.planKey);

  try {
    await auth.authStateReady();

    const user = auth.currentUser;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    await user.reload();

    if (!user.emailVerified) {
      throw new Error("Please verify your email before upgrading.");
    }

    const token = await user.getIdToken(true);

    const BILLING_URL = (
      import.meta.env.VITE_BILLING_URL ||
      "https://billing-service-qorj.onrender.com"
    ).replace(/\/+$/, "");

    const res = await fetch(
      `${BILLING_URL}/apps/noah-commerce/checkout`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          price_id: plan.stripePriceId,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || data.error || "Checkout failed");
    }

    if (!data.url) {
      throw new Error("No checkout URL returned");
    }

    window.location.href = data.url;

  } catch (err) {
    console.error(err);
    alert(err instanceof Error ? err.message : "Checkout failed.");
  } finally {
    setLoading(null);
  }
}

  return (
    <main className="min-h-screen bg-[#F5F0E6] text-black">

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-green-300/30 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-[500px] w-[500px] rounded-full bg-green-300/20 blur-3xl" />
      </div>

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">

        <div className="text-center mb-20">

          <div className="inline-flex px-4 py-2 rounded-full border border-green-400/40 bg-green-100 text-green-700 text-sm mb-6">
            NOAH Commerce Memberships
          </div>

          <h1 className="text-6xl font-black tracking-tight">
            Upgrade Your
            <span className="block bg-gradient-to-r from-green-600 via-green-600 to-green-600 bg-clip-text text-transparent">
              AI Commerce Engine
            </span>
          </h1>

          <p className="mt-8 text-xl text-gray-600 max-w-3xl mx-auto">
            Create, optimize and translate product descriptions, marketing content and business documents with AI-powered commerce tools.
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">

          {plans.map((plan) => {

            const featured = plan.planKey === "pro";

            return (
              <div
                key={plan.planKey}
                className={`relative rounded-3xl border overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl
                ${
                  featured
                    ? "border-green-500 bg-[#FFFCF5] shadow-[0_0_60px_rgba(22,101,52,.25)]"
                    : "border-[#D8CBB4] bg-[#FFFCF5]"
                }`}
              >

                {featured && (
                  <div className="bg-gradient-to-r from-green-600 to-green-400 text-white text-center py-3 font-bold">
                    FULL MEMBERSHIP
                  </div>
                )}

                <div className="p-8">

                  <h2 className="text-3xl font-bold">
                    {plan.name}
                  </h2>

                  <p className="text-gray-600 mt-3">
                    {plan.desc}
                  </p>

                  <div className="mt-8">
                    <span className="text-6xl font-black">
                      ${plan.price}
                    </span>

                    <span className="text-gray-500 text-lg">
                      /month
                    </span>
                  </div>

                  <button
                    onClick={() => checkout(plan)}
                    disabled={loading !== null}
                    className="mt-8 w-full rounded-xl py-4 font-bold text-lg bg-green-600 text-white hover:bg-green-700 transition"
                  >
                    {loading === plan.planKey
                      ? "Processing..."
                      : plan.planKey === "free"
                      ? "Start Free"
                      : "Upgrade Now"}
                  </button>

                  <div className="mt-10 space-y-4">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-3">
                        <div className="text-green-600">
                          ✓
                        </div>

                        <span className="text-gray-700">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>

              </div>
            );
          })}

        </div>

        <div className="mt-20 text-center text-gray-500 text-sm">
          Secure payments powered by Stripe • Cancel anytime • No hidden fees
        </div>

      </section>

    </main>
  );
}