/**
 * Company details independent of language. Empty values are hidden on the
 * site until they are filled in.
 */
export const site = {
  name: 'Axis Services',
  url: 'https://www.axis-services.com',
  /** TODO: contact email — also the address the contact form will send to */
  email: '',
  /** TODO: phone number(s), displayed as written, e.g. ['+33 6 12 34 56 78'] */
  phones: [] as string[],
  /** white wordmark, used on the dark navbar/footer background throughout the site */
  logo: '/images/axis-logo-light.png',
};

/**
 * TODO: the company's legal details, shown on the legal notice (required in
 * France by the LCEN, art. 6). Empty values appear as "[à compléter]".
 */
export const legal = {
  companyName: 'Axis Services',
  /** e.g. 'SAS', 'SARL', 'EI' */
  legalForm: '',
  /** e.g. '1 000 €' — leave empty for a sole trader */
  capital: '',
  /** registered office */
  address: '',
  /** e.g. 'RCS Paris 123 456 789' */
  registration: '',
  /** intra-community VAT number */
  vat: '',
  /** "directeur de la publication": the person legally responsible for the site's content */
  publicationDirector: '',
  host: { name: '', address: '', phone: '' },
};

export type SocialNetwork = 'linkedin' | 'x' | 'instagram';

/**
 * TODO: the company's profile URLs. The footer always shows the three icons,
 * each one a link once its URL is set; elsewhere empty entries are hidden.
 */
export const socialProfiles: { network: SocialNetwork; label: string; href: string }[] = [
  { network: 'linkedin', label: 'LinkedIn', href: '' },
  { network: 'x', label: 'X (Twitter)', href: '' },
  { network: 'instagram', label: 'Instagram', href: '' },
];

export const socials = socialProfiles.filter((s) => s.href);

/**
 * One photo per testimonial (`content/{lang}.ts` `testimonials[]`, by index): the
 * client's kind of workplace, not a person — the testimonials are anonymous.
 */
export const testimonialImages = [
  '/images/axis/case1-avatar.jpg',
  '/images/axis/case2-avatar.jpg',
  '/images/axis/case3-mid.jpg',
];

/**
 * One photo per FAQ entry (`content/{lang}.ts` `faqs[]`, by index), shown
 * beside the open question on the home page: a team at work, results being
 * measured, a custom tool in use, a solid setup handed over, the kind of
 * business we work with, a first meeting.
 */
export const faqImages = [
  '/images/axis/milestone-methode.jpg',
  '/images/axis/pillar-mesurable.jpg',
  '/images/axis/exp-apps-metiers.jpg',
  '/images/axis/pillar-scalable.jpg',
  '/images/axis/ind-industrie.jpg',
  '/images/axis/ind-conseil.jpg',
];
