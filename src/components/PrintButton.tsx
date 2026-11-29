"use client";
import { Button } from "@/components/ui/Button";

// The browser's print dialog has a "Save as PDF" option
export default function PrintButton() {
  return (
    <Button className="print:hidden" onClick={() => window.print()}>
      Download / Print PDF
    </Button>
  );
}
