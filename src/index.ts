import { crawlSiteAsync } from "./concurrency";
import { writeCSVReport } from "./report";

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log("not enough arguments provided");
    console.log("usage: cli <baseURL> <maxConcurrency> <maxPages>");
    process.exit(1);
  }

  const baseURL = args[0];
  const maxConcurrency = parseInt(args[1]);
  const maxPages = parseInt(args[2]);

  if (!Number.isFinite(maxConcurrency) || maxConcurrency <= 0) {
    console.log("invalid maxConcurrency");
    process.exit(1);
  }

  if (!Number.isFinite(maxPages) || maxPages <= 0) {
    console.log("invalid maxPages");
    process.exit(1);
  }

  console.log(
    `Starting crawl of: ${baseURL} (maxConcurrency=${maxConcurrency}, maxPages=${maxPages})...`,
  );

  const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);

  writeCSVReport(pages, "report.csv");

  process.exit(0);
}

main();
