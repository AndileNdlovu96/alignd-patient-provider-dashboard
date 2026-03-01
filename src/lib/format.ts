export function formatAddress(a: {
  line1: string;
  line2?: string | null;
  suburb?: string | null;
  city: string;
  province: string;
  postalCode: string;
}) {
  const parts = [a.line1, a.line2 ?? "", a.suburb ?? "", `${a.city}, ${a.province}`, a.postalCode]
    .map((p) => (p ?? "").trim())
    .filter(Boolean);

  return parts.join(", ");
}