"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadFormDialog } from "./lead-form-dialog";

export function NovoLeadButton({
  variant = "primary",
  className,
}: {
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant={variant} className={className} onClick={() => setOpen(true)}>
        <Plus size={18} />
        Novo lead
      </Button>
      <LeadFormDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
