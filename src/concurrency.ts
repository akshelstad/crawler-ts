import pLimit, { LimitFunction } from "p-limit";
import { normalizeURL, getURLsFromHTML, ExtractedPageData, extractPageData } from "./crawl";

export class ConcurrentCrawler {
  private baseURL: string;
  private pages: Record<string, ExtractedPageData>;
  private limit: <T>(fn: () => Promise<T>) => Promise<T>;

  private maxPages: number;
  private shouldStop = false;
  private allTasks = new Set<Promise<void>>();
  private abortController = new AbortController();

  private visited = new Set<string>();

  constructor(baseURL: string, maxConcurrency: number = 5, maxPages: number = 100) {
    this.baseURL = baseURL;
    this.pages = {};
    this.limit = pLimit(maxConcurrency);
    this.maxPages = Math.max(1, maxPages);
  }

  private addTask(fn: () => Promise<void>) {
    const tracked = this.limit(fn).finally(() => {
      this.allTasks.delete(tracked);
    });
    this.allTasks.add(tracked);
  }

  private async waitForAllTasks() {
    while (this.allTasks.size > 0) {
      const snapshot = Array.from(this.allTasks);
      await Promise.allSettled(snapshot);
    }
  }

  async crawl(): Promise<Record<string, ExtractedPageData>> {
    this.addTask(() => this.crawlPage(this.baseURL));
    await this.waitForAllTasks();
    return this.pages;
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) return false;
    if (this.visited.has(normalizedURL)) return false;

    if (this.visited.size >= this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      this.abortController.abort();
      return false;
    }
    this.visited.add(normalizedURL);
    return true;
  }

  private async getHTML(currentURL: string) {
    let res: Response;
    try {
      res = await fetch(currentURL, {
        headers: { "User-Agent": "BootCrawler/1.0" },
        signal: this.abortController.signal,
      });
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        console.log(`Fetch aborted for ${currentURL}`);
        return "";
      }
      throw new Error(`network error: ${(err as Error).message}`);
    }

    if (res.status > 399) {
      throw new Error(`HTTP error: ${res.status} - ${res.statusText}`);
    }

    const contentType = res.headers.get("Content-Type");
    if (!contentType || !contentType.includes("text/html")) {
      throw new Error(`got non-HTML response: ${contentType}`);
    }

    return res.text();
  }

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) return;

    const currentURLObj = new URL(currentURL);
    const baseURLObj = new URL(this.baseURL);
    if (currentURLObj.hostname !== baseURLObj.hostname) return;

    const normalizedURL = normalizeURL(currentURL);
    if (!this.addPageVisit(normalizedURL)) return;

    console.log(`crawling ${currentURL}`);

    let html = "";
    try {
      html = await this.getHTML(currentURL);
    } catch (err) {
      console.log(`${(err as Error).message}`);
      return;
    }

    if (this.shouldStop) return;

    const data = extractPageData(html, currentURL);
    this.pages[normalizedURL] = data;

    const nextUrls = getURLsFromHTML(html, this.baseURL);

    for (const nextUrl of nextUrls) {
      if (this.shouldStop) break;
      this.addTask(() => this.crawlPage(nextUrl));
    }
  }
}

export async function crawlSiteAsync(
  baseURL: string,
  maxConcurrency: number = 5,
  maxPages: number,
): Promise<Record<string, ExtractedPageData>> {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  return await crawler.crawl();
}
