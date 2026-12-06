import fs from "node:fs";
import path from "node:path";

const jsonPath = path.resolve("content/blog-batch-2/posts.json");
const outPath = path.resolve("src/shared/blog-posts-v2.ts");

const raw = fs.readFileSync(jsonPath, "utf8");
const posts = JSON.parse(raw);

const ts = `// Auto-generated from content/blog-batch-2/posts.json via scripts/blog-json-to-ts.mjs
import type { BlogPostV2 } from "./blog";

export const BLOG_POSTS_V2: BlogPostV2[] = ${JSON.stringify(posts, null, 2)};
`;

fs.writeFileSync(outPath, ts, "utf8");
console.log(`Generated ${outPath} with ${posts.length} posts.`);
