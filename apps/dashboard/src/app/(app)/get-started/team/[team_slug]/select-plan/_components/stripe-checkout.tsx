"use client";

import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  // biome-ignore lint/style/noNonNullAssertion: TODO: fix this later
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
);

export function GrowthPlanCheckout(props: {
  teamSlug: string;
  fetchClientSecret: (teamSlug: string) => Promise<string>;
}) {
  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider
        stripe={stripePromise}
        options={{
          fetchClientSecret: () => props.fetchClientSecret(props.teamSlug),
        }}
      >
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
