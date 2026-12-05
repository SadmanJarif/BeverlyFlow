import { TOOL_ARTICLES_PART_1 } from "./part1";
import { TOOL_ARTICLES_PART_2 } from "./part2";
import { TOOL_ARTICLES_PART_3 } from "./part3";
import type { ToolArticle } from "./types";

export { buildToolArticleJsonLd, renderToolArticleSsrHtml, type ToolArticle } from "./types";

export const ALL_TOOL_ARTICLES: readonly ToolArticle[] = [
  ...TOOL_ARTICLES_PART_1,
  ...TOOL_ARTICLES_PART_2,
  ...TOOL_ARTICLES_PART_3,
];

const BY_SLUG = new Map<string, ToolArticle>(ALL_TOOL_ARTICLES.map((a) => [a.slug, a]));
const BY_PATH = new Map<string, ToolArticle>(ALL_TOOL_ARTICLES.map((a) => [a.path, a]));

export function getToolArticleBySlug(slug: string): ToolArticle | undefined {
  return BY_SLUG.get(slug);
}

export function getToolArticleByPath(path: string): ToolArticle | undefined {
  return BY_PATH.get(path);
}
