import type { LocalizedString } from './i18n.js';

export type AboutValue = {
  title: LocalizedString;
  body: LocalizedString;
};

export type AboutContent = {
  eyebrow: LocalizedString;
  title: LocalizedString;
  lede: LocalizedString;
  metaDescription: LocalizedString;
  whoTitle: LocalizedString;
  who: LocalizedString[];
  storyTitle: LocalizedString;
  story: LocalizedString[];
  founderTitle: LocalizedString;
  missionTitle: LocalizedString;
  mission: LocalizedString;
  visionTitle: LocalizedString;
  vision: LocalizedString;
  valuesTitle: LocalizedString;
  values: AboutValue[];
  differenceTitle: LocalizedString;
  difference: AboutValue[];
  outlookTitle: LocalizedString;
  outlook: LocalizedString;
};
