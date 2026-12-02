export function buildWhatsAppLink(phone: string | null, message: string): string {
  const encoded = encodeURIComponent(message);
  if (!phone) return `https://wa.me/?text=${encoded}`;

  const digits = phone.replace(/\D/g, "");
  const withCountryCode = digits.length === 10 ? `52${digits}` : digits;
  return `https://wa.me/${withCountryCode}?text=${encoded}`;
}
