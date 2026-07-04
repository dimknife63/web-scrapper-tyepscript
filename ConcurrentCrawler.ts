import pLimit from "p-limit";
import { normalizeURL, getURLsFromHTML, extractPageData, getHTML } from "./crawl";

export class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, any>;

  limit: ReturnType<typeof pLimit>;

  maxPages: number;
  shouldStop: boolean;
  allTasks: Set<Promise<void>>;

  constructor(baseURL: string, maxConcurrency: number, maxPages: number) {
    this.baseURL = baseURL;
    this.pages = {};

    this.limit = pLimit(maxConcurrency);

    this.maxPages = maxPages;
    this.shouldStop = false;
    this.allTasks = new Set();
  }

  // ---------------- PAGE VISIT ----------------
  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) return false;

    if (this.pages[normalizedURL]) {
      return false;
    }

    if (Object.keys(this.pages).length >= this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      return false;
    }

    this.pages[normalizedURL] = null; // filled later with real data
    return true;
  }

  // ---------------- GET HTML ----------------
  private async getHTML(currentURL: string): Promise<string | undefined> {
    try {
      return await this.limit(async () => {
        const response = await fetch(currentURL, {
          headers: { "User-Agent": "BootCrawler/1.0" },
        });

        if (response.status >= 400) return;
        const ct = response.headers.get("content-type");
        if (!ct || !ct.includes("text/html")) return;

        return await response.text();
      });
    } catch {
      return;
    }
  }

  // ---------------- CRAWL PAGE ----------------
  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) return;

    const normalized = normalizeURL(currentURL);

    const isNew = this.addPageVisit(normalized);
    if (!isNew) return;

    console.log(`Crawling: ${currentURL}`);

    const html = await this.getHTML(currentURL);
    if (!html) return;

    const data = extractPageData(html, currentURL);

    // store real data
    this.pages[normalized] = data;

    const links = data.outgoing_links;

    const tasks: Promise<void>[] = [];

    for (const link of links) {
      const task = this.crawlPage(link);

      this.allTasks.add(task);

      task.finally(() => this.allTasks.delete(task));

      tasks.push(task);
    }

    await Promise.all(tasks);
  }

  // ---------------- START ----------------
  async crawl(): Promise<Record<string, any>> {
    const rootTask = this.crawlPage(this.baseURL);

    this.allTasks.add(rootTask);
    await rootTask;

    await Promise.allSettled(this.allTasks);

    return this.pages;
  }
}

// ---------------- ENTRY ----------------
export async function crawlSiteAsync(
  baseURL: string,
  maxConcurrency: number,
  maxPages: number
) {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  return await crawler.crawl();
}