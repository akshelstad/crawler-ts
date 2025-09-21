import { JSDOM } from "jsdom";
import { generateAbsURL } from "./utils/urls";

export type ExtractedPageData = {
  url: string;
  h1: string;
  firstParagraph: string;
  outgoingLinks: string[];
  imageURLs: string[];
};

export function normalizeURL(url: string) {
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url);
  const u = new URL(hasScheme ? url : `http://${url}`);

  if (
    (u.protocol === "http:" && u.port === "80") ||
    (u.protocol === "https:" && u.port === "443")
  ) {
    u.port = "";
  }

  const host = u.hostname.toLowerCase() + (u.port ? `:${u.port}` : "");
  let path = u.pathname;

  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);

  return host + path;
}

export function getH1FromHTML(html: string) {
  try {
    const doc = new JSDOM(html).window.document;
    const h1 = doc.querySelector("h1");
    return (h1?.textContent ?? "").trim();
  } catch {
    return "";
  }
}

export function getFirstParagraphFromHTML(html: string) {
  try {
    const doc = new JSDOM(html).window.document;
    const main = doc.querySelector("main");
    const p = main?.querySelector("p") ?? doc.querySelector("p");
    return (p?.textContent ?? "").trim();
  } catch {
    return "";
  }
}

export function getURLsFromHTML(html: string, baseURL: string) {
  const urls: string[] = [];
  try {
    const doc = new JSDOM(html).window.document;
    const anchors = doc.querySelectorAll("a");
    anchors.forEach((anchor) => {
      const rawUrl = anchor.getAttribute("href");
      if (!rawUrl) return;
      const absUrl = generateAbsURL(baseURL, rawUrl);
      urls.push(absUrl);
    });
  } catch (err) {
    console.error("failed to parse HTML:", err);
  }
  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string) {
  const urls: string[] = [];
  try {
    const doc = new JSDOM(html).window.document;
    const imgs = doc.querySelectorAll("img");
    imgs.forEach((img) => {
      const src = img.getAttribute("src");
      if (!src) return;
      const fullUrl = generateAbsURL(baseURL, src);
      urls.push(fullUrl);
    });
  } catch (err) {
    console.error("failed to parse HTML:", err);
  }
  return urls;
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
  return {
    url: pageURL,
    h1: getH1FromHTML(html),
    firstParagraph: getFirstParagraphFromHTML(html),
    outgoingLinks: getURLsFromHTML(html, pageURL),
    imageURLs: getImagesFromHTML(html, pageURL),
  };
}
