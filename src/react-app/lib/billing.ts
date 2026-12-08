import { auth } from "./firebase";

const BASE_URL = (
  import.meta.env.VITE_BILLING_URL ||
  "https://billing-service-qorj.onrender.com"
).replace(/\/+$/, "");

export async function billingRequest(
  action: string,
  method = "GET",
  body?: object
) {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in.");
  }

  const token = await user.getIdToken();

  const response = await fetch(
    `${BASE_URL}/apps/noah-commerce/${action}`,
    {
      method,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Billing service unavailable."
    );
  }

  return data;
}

export async function getMembership() {
  const data = await billingRequest("subscription");

  const paid = ["active", "trialing"].includes(
    data.subscriptionStatus
  );

  return {
    ...data,
    paid,
    plan: paid ? data.plan : "free",
  };
}
