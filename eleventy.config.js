import fs from "node:fs";
import path from "node:path";
import slugify from "@sindresorhus/slugify";
import site from "./src/_data/site.js";
import tagEssays from "./src/_data/tag-essays.js";
import { categoryRedirects, tagRedirects } from "./lib/tag-routing.js";
import { coerceDate, formatDisplayDate, isAwaitingPublish, isFreshNews, toIso, toRfc822 } from "./lib/dates.js";
import { freshNewsPosts, renderNewsSitemap } from "./lib/news-sitemap.js";
import { absoluteUrl, pathPrefixFromSiteUrl, prefixRootUrls } from "./lib/site-url.js";
import { buildCrumbs, renderBreadcrumbNav, renderJsonLd } from "./lib/structured-data.js";
import { figureCaption, imageFilesReady, insertBodyImages } from "./lib/article-images.js";
import {
  hubsForTags,
  insertAfterParagraph,
  isLookupDesk,
  isNewsDesk,
  pickBackground,
  pickFollowUps,
  pickRelated,
} from "./lib/engagement.js";
import { metaDescription } from "./lib/meta-description.js";
import { presentDashboard, validateDashboard } from "./lib/dashboard.js";
import { formatValidationErrors, validatePostsDir } from "./lib/validate-posts.js";
import dashboard from "./src/_data/dashboard.js";

const pathPrefix = pathPrefixFromSiteUrl(site.url);
const includeDrafts = process.env.ELEVENTY_ENV === "development";


function publishMs(post) {
  // Prefer publishAt, then frontmatter date, then Eleventy's page date.
  // Date-only values stay midnight UTC so same-day posts are not treated as future.
  const raw = post?.data?.publishAt || post?.data?.date || post?.date;
  const when = coerceDate(raw);
  return when ? when.getTime() : 0;
}

function byNewestPublish(a, b) {
  const delta = publishMs(b) - publishMs(a);
  if (delta) return delta;
  return String(b.page?.inputPath || b.inputPath || "").localeCompare(
    String(a.page?.inputPath || a.inputPath || ""),
  );
}


function isListedPost(post) {
  if (post?.data?.sample === true || post?.data?.draft === true) return false;
  if (!includeDrafts && isAwaitingPublish(post?.data?.publishAt)) return false;
  return true;
}

function tagSlug(value) {
  return slugify(String(value), { decamelize: false });
}

function articleUrl(post) {
  const input = post?.inputPath || post?.page?.inputPath || "";
  return `/articles/${path.basename(input, ".md")}/`;
}

function tagsOnListedPosts(api) {
  const map = new Map();
  for (const post of api.getFilteredByGlob("src/content/posts/**/*.md")) {
    if (!isListedPost(post)) continue;
    for (const tag of post.data.tags || []) {
      if (typeof tag !== "string" || !tag.trim() || tag === "post") continue;
      const key = tag.trim();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(post);
    }
  }
  return map;
}

function essayWords(tag) {
  const paragraphs = tagEssays[tag]?.paragraphs;
  if (!Array.isArray(paragraphs)) return 0;
  return paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
}

function pageContext(bound) {
  const data = bound?.ctx ?? bound ?? {};
  return { ...data, page: bound?.page || data.page };
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets", {
    filter: (filePath) => !/[\\/]fixture-[^\\/]+\.(webp|avif)$/.test(filePath),
  });
  eleventyConfig.addPassthroughCopy({ CNAME: "CNAME" });
  eleventyConfig.addWatchTarget("src/assets");

  eleventyConfig.addFilter("displayDate", formatDisplayDate);
  eleventyConfig.addFilter("isoDate", toIso);
  eleventyConfig.addFilter("rfc822", toRfc822);
  eleventyConfig.addFilter("isFreshNews", (value) => isFreshNews(value));
  eleventyConfig.addFilter("freshNewsPosts", (posts) => freshNewsPosts(posts));
  eleventyConfig.addShortcode("newsSitemap", function (posts) {
    return renderNewsSitemap({ posts, site });
  });
  eleventyConfig.addFilter("absoluteUrl", (pageUrl) => absoluteUrl(site.url, pageUrl || "/"));
  eleventyConfig.addFilter("limit", (items, count) => (items || []).slice(0, count));
  eleventyConfig.addFilter("whereCategory", (posts, name) =>
    (posts || []).filter((post) => post.data.category === name),
  );
  eleventyConfig.addFilter("relatedStories", (posts, category, currentUrl, limit = 5) =>
    (posts || [])
      .filter((post) => post.data.category === category)
      .filter((post) => isListedPost(post))
      .filter((post) => post.url && post.url !== currentUrl)
      .sort(byNewestPublish)
      .slice(0, Number(limit) || 5),
  );
  eleventyConfig.addFilter("nextReads", (posts, category, currentUrl, tags, limit = 4) =>
    pickRelated(posts, {
      category,
      url: currentUrl,
      tags,
      limit,
      isListed: isListedPost,
    }),
  );
  eleventyConfig.addFilter("followUps", (posts, currentUrl, tags, publishedAt, limit = 3, exclude) =>
    pickFollowUps(posts, {
      url: currentUrl,
      tags,
      publishedAt: publishMs({ data: { date: publishedAt }, date: publishedAt }),
      limit,
      exclude,
      isListed: isListedPost,
    }),
  );
  eleventyConfig.addFilter("backgroundReads", (posts, currentUrl, tags, category, limit = 3, exclude) =>
    pickBackground(posts, {
      url: currentUrl,
      tags,
      category,
      limit,
      exclude,
      isListed: isListedPost,
    }),
  );
  eleventyConfig.addFilter("hubsForTags", (hubs, tags) => hubsForTags(hubs, tags));
  eleventyConfig.addFilter("isNewsDesk", (category) => isNewsDesk(category));
  eleventyConfig.addFilter("isLookupDesk", (category) => isLookupDesk(category));
  eleventyConfig.addFilter("insertAfterParagraph", (html, block) => insertAfterParagraph(html, block));
  eleventyConfig.addFilter("whereTag", (posts, tag) =>
    (posts || []).filter((post) => (post.data.tags || []).includes(tag)),
  );
  eleventyConfig.addFilter("whereAnyTag", (posts, tags) => {
    const wanted = new Set(tags || []);
    const seen = new Set();
    return (posts || []).filter((post) => {
      const id = post.url || post.inputPath;
      if (seen.has(id)) return false;
      const hit = (post.data.tags || []).some((tag) => wanted.has(tag));
      if (!hit) return false;
      seen.add(id);
      return true;
    });
  });
  eleventyConfig.addFilter("categorySlug", (name) => {
    const desk = site.categories.find((category) => category.name === name);
    return desk?.slug || "";
  });
  eleventyConfig.addFilter("insertBodyImages", (html, images) =>
    insertBodyImages(html, images, pathPrefix),
  );
  eleventyConfig.addFilter("imageFilesReady", imageFilesReady);
  eleventyConfig.addFilter("figureCaption", figureCaption);
  eleventyConfig.addFilter("safeHttpUrl", (value) => {
    const url = String(value ?? "").trim();
    return /^https?:\/\/\S+$/i.test(url) ? url : "";
  });
  eleventyConfig.addFilter("isPlaceholderEmail", (email) => {
    const value = String(email ?? "").toLowerCase();
    return value.endsWith("@example.com") || value.endsWith("@example.org");
  });
  eleventyConfig.addFilter("pageTitle", function (title) {
    const pageUrl = this.page?.url || "/";
    if (pageUrl === pathPrefix) return `${site.name} | ${site.tagline}`;
    return `${title || site.name} | ${site.name}`;
  });
  eleventyConfig.addFilter("metaDescription", (summary) => metaDescription(summary, site.description));
  eleventyConfig.addFilter("presentDashboard", (data) => presentDashboard(data));
  eleventyConfig.addFilter("newsroomPosts", (posts) =>
    (posts || [])
      .filter((post) => isListedPost(post))
      .sort(byNewestPublish),
  );
  eleventyConfig.addFilter("byUpdated", (posts) =>
    [...(posts || [])].sort((a, b) => {
      const stamp = (post) => toIso(post.data.updatedAt || post.date);
      const delta = stamp(b).localeCompare(stamp(a));
      if (delta) return delta;
      const dated = new Date(b.date) - new Date(a.date);
      if (dated) return dated;
      return String(b.page?.inputPath || "").localeCompare(String(a.page?.inputPath || ""));
    }),
  );

  eleventyConfig.addShortcode("structuredData", function () {
    return renderJsonLd(pageContext(this), site);
  });
  eleventyConfig.addShortcode("breadcrumbNav", function () {
    return renderBreadcrumbNav(buildCrumbs(pageContext(this), site));
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => includeDrafts || (post.data.draft !== true && !isAwaitingPublish(post.data.publishAt)))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publishedPosts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => isListedPost(post))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publicTagList", (api) => {
    const tags = new Set();
    for (const post of api.getFilteredByGlob("src/content/posts/**/*.md")) {
      if (!isListedPost(post)) continue;
      for (const tag of post.data.tags || []) {
        if (typeof tag === "string" && tag.trim() && tag !== "post") tags.add(tag.trim());
      }
    }
    return [...tags].sort((a, b) => a.localeCompare(b, "en"));
  });
  eleventyConfig.addCollection("keptTags", (api) => {
    const missing = [];
    const kept = [];
    for (const [tag, posts] of tagsOnListedPosts(api)) {
      if (posts.length < 2 || tagRedirects[tag]) continue;
      const words = essayWords(tag);
      if (words < 80) missing.push(`${tag} (${words} words)`);
      else kept.push(tag);
    }
    if (missing.length) {
      throw new Error(`Tag pages need a unique essay of at least 80 words:\n${missing.join("\n")}`);
    }
    return kept.sort((a, b) => a.localeCompare(b, "en"));
  });
  eleventyConfig.addCollection("redirects", (api) => {
    const rows = categoryRedirects.map(([slug, to]) => ({ from: `/category/${slug}/`, to }));
    for (const [tag, posts] of tagsOnListedPosts(api)) {
      if (tagRedirects[tag]) {
        rows.push({ from: `/tags/${tagSlug(tag)}/`, to: tagRedirects[tag] });
      } else if (posts.length === 1) {
        rows.push({ from: `/tags/${tagSlug(tag)}/`, to: articleUrl(posts[0]) });
      }
    }
    return rows;
  });

  eleventyConfig.addTransform("prefix-root-urls", (content, outputPath) => {
    if (!outputPath || !outputPath.endsWith(".html")) return content;
    return prefixRootUrls(content, pathPrefix);
  });

  eleventyConfig.on("eleventy.before", () => {
    const expectedHost = new URL(site.url).hostname;
    const cname = fs.readFileSync("CNAME", "utf8").trim();
    if (cname !== expectedHost) {
      throw new Error(`CNAME must contain ${expectedHost} so it matches site.url. Found: ${cname}`);
    }
    const dir = process.env.POSTS_DIR || "src/content/posts";
    const result = validatePostsDir(dir);
    if (!result.ok) {
      throw new Error(`Published articles failed the sources check:\n${formatValidationErrors(result)}`);
    }
    for (const warning of result.warnings) console.warn(`Source check warning: ${warning}`);
    const dashboardCheck = validateDashboard(dashboard);
    if (!dashboardCheck.ok) {
      throw new Error(
        `Dashboard figures failed the source check:\n${dashboardCheck.errors.map((error) => `- ${error}`).join("\n")}`,
      );
    }
  });

  return {
    pathPrefix,
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    templateFormats: ["md", "njk", "html", "11ty.js"],
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
  };
}
