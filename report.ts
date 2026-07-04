import fs from "fs";
import path from "path";

export function writeJSONReport(pageData: Record<string, any>, filename = "report.json") {
  const sorted = Object.values(pageData).sort((a, b) =>
    a.url.localeCompare(b.url)
  );

  const json = JSON.stringify(sorted, null, 2);

  const filePath = path.resolve(process.cwd(), filename);
  fs.writeFileSync(filePath, json);
}