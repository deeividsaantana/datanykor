import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/**
 * DataNykor Privacy Gate:
 * Ensures zero unauthorized network calls exist inside local data-processing layers.
 * Any match fails CI and `npm run verify`.
 */
const PROTECTED_DIRS = [
  "src/core",
  "src/quality",
  "src/workers",
  "src/exports",
];

const FORBIDDEN_PATTERNS = [
  { name: "fetch()", regex: /\bfetch\s*\(/ },
  { name: "XMLHttpRequest", regex: /\bXMLHttpRequest\b/ },
  { name: "navigator.sendBeacon", regex: /\bsendBeacon\s*\(/ },
  { name: "WebSocket", regex: /\bWebSocket\b/ },
  { name: "EventSource", regex: /\bEventSource\b/ },
  { name: "axios", regex: /\baxios\b/ },
  { name: "external HTTP(S) URL", regex: /https?:\/\/[^\s"'`]+/i },
];

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs"]);

function collectFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

const violations = [];

for (const relativeDir of PROTECTED_DIRS) {
  const absoluteDir = path.resolve(process.cwd(), relativeDir);
  const files = collectFiles(absoluteDir);

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line, index) => {
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.regex.test(line)) {
          violations.push({
            file: path.relative(process.cwd(), filePath),
            line: index + 1,
            rule: pattern.name,
            snippet: line.trim(),
          });
        }
      }
    });
  }
}

if (violations.length > 0) {
  console.error("Privacy Gate FAILED: unauthorized network usage detected in data-processing modules:");
  for (const violation of violations) {
    console.error(`  - ${violation.file}:${violation.line} [${violation.rule}] -> ${violation.snippet}`);
  }
  process.exit(1);
}

console.log("Privacy Gate PASSED: zero network calls detected in src/core, src/quality, src/workers, and src/exports.");
