"use client";

import { ArrowRightIcon, CircleCheckIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Team } from "@/api/team/get-team";
import { Button } from "@/components/ui/button";
import { SupportTicketForm } from "./SupportTicketForm";

export function CreateSupportCase(props: { team: Team }) {
  const { team } = props;
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center border bg-card rounded-xl mt-4 px-4 py-16 text-center">
        <div className="mb-4 border rounded-full p-3 bg-background">
          <CircleCheckIcon className="size-5 text-success-text" />
        </div>
        <h2 className="text-lg font-semibold tracking-tight mb-1">
          Support case created
        </h2>
        <p className="text-muted-foreground text-sm mb-5 text-balance">
          {team.billingEmail
            ? `We'll send updates by email to ${team.billingEmail}. You can also follow your case here.`
            : "You can follow your case here."}
        </p>
        <Button asChild size="sm" className="gap-2 rounded-full">
          <Link href={`/team/${team.slug}/~/support`}>
            View all cases
            <ArrowRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col border bg-card rounded-xl mt-4">
      <div className="p-4 lg:p-6 border-b border-dashed">
        <h2 className="text-lg lg:text-2xl font-semibold tracking-tight mb-1 leading-none">
          Create a support case
        </h2>
        <p className="text-muted-foreground text-sm md:text-base text-balance">
          Describe your issue and we'll help you resolve it
        </p>
      </div>
      <SupportTicketForm onSuccess={() => setIsSubmitted(true)} team={team} />
    </div>
  );
}
