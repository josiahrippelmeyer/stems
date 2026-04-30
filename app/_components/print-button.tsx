"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="bg-zinc-900 text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
    >
      Print / Save PDF
    </button>
  );
}
