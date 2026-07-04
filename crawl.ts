import { JSDOM } from "jsdom";

// ---------------- normalizeURL ----------------
export function normalizeURL(url: string): string {
  const urlObj = new URL(url);
  let normalized = urlObj.hostname + urlObj.pathname;

  if (normalized.endsWith("/") && normalized !== "/") {
    normalized = normalized.slice(0, -1);
  }

  return normalized;
}

// ---------------- headings ----------------
export function getHeadingFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const h1 = doc.querySelector("h1");
  if (h1?.textContent) return h1.textContent;

  const h2 = doc.querySelector("h2");
  if (h2?.textContent) return h2.textContent;

  return "";
}

// ---------------- paragraph ----------------
export function getFirstParagraphFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const main = doc.querySelector("main");

  if (main) {
    const p = main.querySelector("p");
    if (p?.textContent) return p.textContent;
  }

  const p = doc.querySelector("p");
  if (p?.textContent) return p.textContent;

  return "";
}

// ---------------- links ----------------
export function getURLsFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const links: string[] = [];
  const anchors = doc.querySelectorAll("a");

  for (const a of anchors) {
    const href = a.getAttribute("href");
    if (!href) continue;

    try {
      const url = new URL(href, baseURL);
      links.push(url.toString());
    } catch {}
  }

  return links;
}

// ---------------- images ----------------
export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const images: string[] = [];
  const imgs = doc.querySelectorAll("img");

  for (const img of imgs) {
    const src = img.getAttribute("src");
    if (!src) continue;

    try {
      const url = new URL(src, baseURL);
      images.push(url.toString());
    } catch {}
  }

  return images;
}

// ---------------- EXTRACT PAGE DATA ----------------
export function extractPageData(html: string, pageURL: string) {
  return {
    url: pageURL,
    heading: getHeadingFromHTML(html),
    first_paragraph: getFirstParagraphFromHTML(html),
    outgoing_links: getURLsFromHTML(html, pageURL),
    image_urls: getImagesFromHTML(html, pageURL),
  };
}

// ---------------- FETCH HTML ----------------
export async function getHTML(url: string): Promise<string | undefined> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "BootCrawler/1.0",
      },
    });

    if (response.status >= 400) {
      console.error(`Error ${response.status}: ${url}`);
      return;
    }

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("text/html")) {
      console.error(`Non-HTML: ${url}`);
      return;
    }

    return await response.text();
  } catch (err) {
    console.error(`Fetch error: ${url}`, err);
    return;
  }
}