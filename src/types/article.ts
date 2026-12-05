import type { LocalizedString } from './i18n.js';

export type ArticleParagraphBlock = {
  type: 'p' | 'h2';
  text: LocalizedString;
};

export type ArticleListBlock = {
  type: 'ul';
  items: LocalizedString[];
};

export type ArticleBlock = ArticleParagraphBlock | ArticleListBlock;

export type Article = {
  slug: string;
  category: string;
  title: LocalizedString;
  summary: LocalizedString;
  published: string;
  minutes: number;
  blocks: ArticleBlock[];
};
