"use client";

// Triggers the browser print dialog so the client can save the breakdown as a PDF.
export default function PrintButton({ label = "Download PDF" }: { label?: string }) {
  return (
    <button onClick={() => window.print()} className="btn-primary px-4 py-2" type="button">
      {label}
    </button>
  );
}
