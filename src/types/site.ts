import type { LocalizedString } from './i18n.js';

export type { LocalizedString };

export type SocialLink = {
  label: string;
  href: string;
};

export type SiteContent = {
  name: string;
  email: string;
  phone: string;
  emailIsPlaceholder: boolean;
  location: LocalizedString;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
  postalCode: string;
  legalEntity: string;
  countryOfIncorporation: string;
  social: SocialLink[];
};
