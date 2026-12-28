/** A chat link from the store's WhatsApp contact, which may be a link or a number; '' when there is none. */
export function whatsappUrl(contact: string | null | undefined): string {
  const value = contact?.trim() ?? '';
  if (/^https:\/\//i.test(value)) return value;
  const digits = value.replace(/\D/g, '').replace(/^00/, '');
  return digits.length >= 8 ? `https://wa.me/${digits}` : '';
}
