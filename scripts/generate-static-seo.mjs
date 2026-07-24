import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  blogPosts,
  getAbsoluteAssetUrl,
  getBlogSeo,
  getPostSeo,
  getPostUrl,
  siteConfig,
} from "../src/lib/blogData.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const indexPath = path.join(distDir, "index.html");

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const toSitemapUrl = (url) => encodeURI(url);

const stripRouteSeo = (html) =>
  html.replace(/\n?\s*<!-- route-seo:start -->[\s\S]*?<!-- route-seo:end -->\s*/g, "\n");

const buildJsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const buildHead = ({ title, description, keywords, canonical, image, type, structuredData }) => `
    <!-- route-seo:start -->
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" />` : ""}
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta property="og:site_name" content="${escapeHtml(siteConfig.name)}" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${buildJsonLd(structuredData)}
    <!-- route-seo:end -->`;

const removeDefaultSeo = (html) =>
  html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name="description"[\s\S]*?>/gi, "")
    .replace(/<meta\s+name="keywords"[\s\S]*?>/gi, "")
    .replace(/<link\s+rel="canonical"[\s\S]*?>/gi, "")
    .replace(/<meta\s+property="og:[^"]+"[\s\S]*?>/gi, "")
    .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?>/gi, "")
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");

const renderPage = (baseHtml, seo) => {
  const cleaned = removeDefaultSeo(stripRouteSeo(baseHtml));
  return cleaned.replace("</head>", `${buildHead(seo)}\n  </head>`);
};

const renderWithStaticContent = (baseHtml, seo, staticContent) =>
  renderPage(baseHtml, seo).replace('<div id="root"></div>', `<div id="root">${staticContent}</div>`);

const renderStaticBlog = () => `
  <main dir="rtl" lang="fa" style="max-width:1100px;margin:0 auto;padding:48px 20px;font-family:Tahoma,Arial,sans-serif;line-height:1.9">
    <h1>${escapeHtml(getBlogSeo().title)}</h1>
    <p>${escapeHtml(getBlogSeo().description)}</p>
    <p><strong>شماره تماس فوری:</strong> <a href="tel:${siteConfig.phone}">${siteConfig.phone}</a></p>
    <section>
      ${blogPosts
        .map(
          (post) => `<article style="margin:28px 0">
            <h2><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2>
            <p>${escapeHtml(post.excerpt)}</p>
          </article>`
        )
        .join("")}
    </section>
  </main>`;

const renderStaticPost = (post) => `
  <main dir="rtl" lang="fa" style="max-width:900px;margin:0 auto;padding:48px 20px;font-family:Tahoma,Arial,sans-serif;line-height:1.9">
    <article>
      <h1>${escapeHtml(post.title)}</h1>
      <p>${escapeHtml(post.excerpt)}</p>
      <p><strong>شماره تماس فوری:</strong> <a href="tel:${siteConfig.phone}">${siteConfig.phone}</a></p>
      ${post.sections
        .map(
          (section) => `<section>
            <h2>${escapeHtml(section.heading)}</h2>
            ${section.body.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </section>`
        )
        .join("")}
      ${
        post.internalLinks?.length
          ? `<section>
              <h2>مطالب مرتبط</h2>
              <ul>
                ${post.internalLinks
                  .map((slug) => blogPosts.find((item) => item.slug === slug))
                  .filter(Boolean)
                  .map((item) => `<li><a href="/blog/${escapeHtml(item.slug)}">${escapeHtml(item.title)}</a></li>`)
                  .join("")}
              </ul>
            </section>`
          : ""
      }
    </article>
  </main>`;

const blogStructuredData = () => [
  {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "وبلاگ اوکلیرنس",
    url: `${siteConfig.domain}/blog`,
    description: getBlogSeo().description,
    inLanguage: "fa-IR",
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.domain,
    },
    blogPost: blogPosts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: getPostUrl(post),
      description: post.excerpt,
      image: getAbsoluteAssetUrl(post.cover),
      articleBody: post.sections.flatMap((section) => section.body).join("\n\n"),
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.domain },
      { "@type": "ListItem", position: 2, name: "وبلاگ", item: `${siteConfig.domain}/blog` },
    ],
  },
];

const postStructuredData = (post, seo) => [
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": seo.canonical,
    },
    headline: post.title,
    description: seo.description,
    image: seo.image,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "fa-IR",
    articleBody: post.sections.flatMap((section) => [section.heading, ...section.body]).join("\n\n"),
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.domain,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: getAbsoluteAssetUrl(siteConfig.logo),
      },
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.domain },
      { "@type": "ListItem", position: 2, name: "وبلاگ", item: `${siteConfig.domain}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: getPostUrl(post) },
    ],
  },
];

const writeRoute = async (route, html) => {
  const routeDir = path.join(distDir, route);
  await mkdir(routeDir, { recursive: true });
  await writeFile(path.join(routeDir, "index.html"), html, "utf8");
};

const buildSitemap = () => {
  const urls = [
    { loc: `${siteConfig.domain}/`, priority: "1.0" },
    { loc: `${siteConfig.domain}/blog`, priority: "0.9" },
    { loc: `${siteConfig.domain}/demo`, priority: "0.8" },
    { loc: `${siteConfig.domain}/contact`, priority: "0.8" },
    { loc: `${siteConfig.domain}/about`, priority: "0.7" },
    ...blogPosts.map((post) => ({ loc: getPostUrl(post), priority: "0.8" })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeHtml(toSitemapUrl(url.loc))}</loc>
    <changefreq>weekly</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
};

const baseHtml = await readFile(indexPath, "utf8");
const blogSeo = getBlogSeo();

await writeRoute(
  "blog",
  renderWithStaticContent(baseHtml, {
    ...blogSeo,
    type: "website",
    structuredData: blogStructuredData(),
  }, renderStaticBlog())
);

for (const post of blogPosts) {
  const postSeo = getPostSeo(post);
  await writeRoute(
    path.join("blog", post.slug),
    renderWithStaticContent(baseHtml, {
      ...postSeo,
      type: "article",
      structuredData: postStructuredData(post, postSeo),
    }, renderStaticPost(post))
  );
}

await writeFile(path.join(distDir, "sitemap.xml"), buildSitemap(), "utf8");
await writeFile(
  path.join(distDir, "robots.txt"),
  `User-agent: *
Allow: /

Sitemap: ${siteConfig.domain}/sitemap.xml
`,
  "utf8"
);

console.log(`Generated SEO pages for /blog and ${blogPosts.length} blog posts.`);