"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-primary w-full">
      <Printer className="size-4" aria-hidden /> Print this checklist
    </button>
  );
}
