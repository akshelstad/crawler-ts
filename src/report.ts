import * as fs from "node:fs";
import * as path from "node:path";
import { ExtractedPageData } from "./crawl";

export function writeCSVReport(
  pageData: Record<string, ExtractedPageData>,
  filename: string = "report.csv",
): void {
  const headers = ["page_url", "h1", "first_paragraph", "outgoing_link_urls", "image_urls"];

  const rows: string[] = [];
  rows.push(headers.join(","));

  for (const page of Object.values(pageData)) {
    const { url, h1, firstParagraph, outgoingLinks, imageURLs } = page;

    const row = [
      csvEscape(url),
      csvEscape(h1),
      csvEscape(firstParagraph),
      csvEscape(outgoingLinks.join(";")),
      csvEscape(imageURLs.join(";")),
    ];

    rows.push(row.join(","));
  }

  const csvString = rows.join("\n");

  const fullPath = path.resolve(filename);
  fs.writeFileSync(fullPath, csvString, "utf8");

  console.log(`✅ CSV report written to ${fullPath}`);
}

function csvEscape(field: string) {
  const str = field ?? "";
  const needsQuoting = /[",\n]/.test(str);
  const escaped = str.replace(/"/g, '""');
  return needsQuoting ? `"${escaped}"` : escaped;
}
