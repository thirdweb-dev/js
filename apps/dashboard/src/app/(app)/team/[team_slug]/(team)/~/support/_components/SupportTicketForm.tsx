import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { revalidatePathAction } from "@/actions/revalidate";
import type { Team } from "@/api/team/get-team";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/Spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { createSupportTicket } from "../apis/support";
import { SupportForm_SelectInput } from "./shared/SupportForm_SelectInput";

// Dynamic imports for contact forms using named exports
const ConnectSupportForm = dynamic(
  () => import("./contact-forms/connect").then((mod) => mod.ConnectSupportForm),
  {
    loading: () => <Skeleton className="h-12" />,
    ssr: false,
  },
);
const EngineSupportForm = dynamic(
  () => import("./contact-forms/engine").then((mod) => mod.EngineSupportForm),
  {
    loading: () => <Skeleton className="h-12" />,
    ssr: false,
  },
);
const AccountSupportForm = dynamic(
  () => import("./contact-forms/account").then((mod) => mod.AccountSupportForm),
  {
    loading: () => <Skeleton className="h-12" />,
    ssr: false,
  },
);
const OtherSupportForm = dynamic(
  () => import("./contact-forms/other").then((mod) => mod.OtherSupportForm),
  {
    loading: () => <Skeleton className="h-12" />,
    ssr: false,
  },
);
const TokensMarketplaceSupportForm = dynamic(
  () =>
    import("./contact-forms/tokens-marketplace").then(
      (mod) => mod.TokensMarketplaceSupportForm,
    ),
  {
    loading: () => <Skeleton className="h-12" />,
    ssr: false,
  },
);

const productOptions = [
  { component: <ConnectSupportForm />, label: "Working with User Wallets" },
  {
    component: <EngineSupportForm />,
    label: "Using API/SDK’s, errored transactions",
  },
  {
    component: <TokensMarketplaceSupportForm />,
    label: "Creating, Bridging and swapping tokens",
  },
  { component: <AccountSupportForm />, label: "Account" },
  { component: <OtherSupportForm />, label: "Other" },
];

function ProductAreaSelection(props: {
  productLabel: string;
  setProductLabel: (val: string) => void;
}) {
  const { productLabel, setProductLabel } = props;
  return (
    <div className="flex flex-col gap-6">
      <SupportForm_SelectInput
        formLabel="What do you need help with?"
        name="product"
        onValueChange={setProductLabel}
        options={productOptions.map((o) => o.label)}
        promptText="Brief description of your issue"
        required={true}
        value={productLabel}
      />
      {productOptions.find((o) => o.label === productLabel)?.component}
    </div>
  );
}

interface SupportTicketFormProps {
  team: Team;
  onSuccess: () => void;
}

export function SupportTicketForm({ team, onSuccess }: SupportTicketFormProps) {
  const [productLabel, setProductLabel] = useState("");
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!productLabel) {
      toast.error("Please select what you need help with");
      return;
    }

    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const description = formData.get("markdown") as string;

    if (!description?.trim()) {
      toast.error("Please provide a description");
      return;
    }

    setIsSubmittingForm(true);

    try {
      // Get all extra fields from the form
      const extraFields = Array.from(formData.entries()).filter(([key]) =>
        key.startsWith("extraInfo_"),
      );

      // Format the message
      let formattedMessage = `Email: ${String(team.billingEmail ?? "-")}`;
      formattedMessage += `\nName: ${String(team.name ?? "-")}`;
      formattedMessage += `\nProduct: ${String(productLabel ?? "-")}`;

      // Add all extra fields above the message
      if (extraFields.length > 0) {
        extraFields.forEach(([key, value]) => {
          if (value) {
            const fieldName = key.replace("extraInfo_", "").replace(/_/g, " ");
            formattedMessage += `\n${fieldName}: ${String(value)}`;
          }
        });
      }

      formattedMessage += `\nMessage:\n${String(description ?? "-")}`;

      const result = await createSupportTicket({
        message: formattedMessage,
        teamSlug: team.slug,
        title: `${productLabel} Issue - ${team.billingEmail} (${team.billingPlan})`,
      });

      if ("error" in result) {
        throw new Error(result.error);
      }

      // Revalidate the support page to show the newly created case
      await revalidatePathAction(`/team/${team.slug}/support`, "page");

      toast.success("Support ticket created successfully!");
      onSuccess();
    } catch (error) {
      console.error("Error creating support ticket:", error);
      toast.error("Failed to create support ticket. Please try again.");
    } finally {
      setIsSubmittingForm(false);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} ref={formRef}>
      <div className="p-4 lg:p-6">
        <ProductAreaSelection
          productLabel={productLabel}
          setProductLabel={setProductLabel}
        />
      </div>
      {/* Submit Buttons */}
      <div className="flex justify-end gap-3 p-4 lg:p-6 border-t border-dashed">
        <Button
          type="submit"
          disabled={isSubmittingForm}
          className="gap-2 disabled:opacity-100"
        >
          {isSubmittingForm ? (
            <>
              <Spinner className="size-4" />
              Creating Support Case
            </>
          ) : (
            "Create Support Case"
          )}
        </Button>
      </div>
    </form>
  );
}
