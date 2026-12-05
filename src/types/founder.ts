import type { LocalizedString } from './i18n.js';

export type FounderLink = {
  label: string;
  href: string;
};

export type FounderContent = {
  id: string;
  name: string;
  role: LocalizedString;
  nationality: string;
  email: string;
  phone: string;
  location: LocalizedString;
  initials: string;
  photoFile: string;
  bioApproved: boolean;
  links: FounderLink[];
  education: LocalizedString[];
  roles: LocalizedString[];
  bio: LocalizedString;
  why: LocalizedString;
};
