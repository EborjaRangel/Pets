"use client";

export function PrintButton() {
  return (
    <button className="btn-primary mt-6 no-print" type="button" onClick={() => window.print()}>
      Imprimir carnet
    </button>
  );
}
