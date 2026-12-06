/** The #anchor of one FAQ question on /faq/ (opened on arrival, see ServiceFaq). */
export function faqAnchor(id: string): string {
  return `question-${String(id).replace(/[^a-z0-9-]/gi, "")}`;
}
