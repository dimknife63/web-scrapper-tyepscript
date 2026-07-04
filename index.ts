import { crawlSiteAsync } from "./ConcurrentCrawler";
import { writeJSONReport } from "./report";

async function main() {
  const args = process.argv.slice(2);

  if (args.length !== 3) {
    console.error("Usage: npm run start <url> <maxConcurrency> <maxPages>");
    process.exit(1);
  }

  const baseURL = args[0];
  const maxConcurrency = Number(args[1]);
  const maxPages = Number(args[2]);

  if (isNaN(maxConcurrency) || isNaN(maxPages)) {
    console.error("maxConcurrency and maxPages must be numbers");
    process.exit(1);
  }

  console.log(`Starting crawl: ${baseURL}`);

  const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);

  console.log("Finished crawling.");
  console.log(Object.keys(pages).length, "pages found");

  writeJSONReport(pages, "report.json");

  process.exit(0);
}

main();