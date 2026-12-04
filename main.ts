// News-image entry for 4 December 2026: the image in this folder is the entry.
// This program places a copy of it at /output/entry.png, where the grader
// reads it. Run it locally with a stand-in output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const srcPath = new URL("./entry.png", import.meta.url);
const dstPath = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(srcPath, dstPath);

// The gate only accepts a whole PNG of at most 1 MiB and 1024x1024, so check
// both here and stop loudly instead of handing the grader a bad file.
const bytes = statSync(dstPath).size;
if (bytes > 1048576) {
  console.error(`entry.png is ${bytes} bytes, over the 1048576-byte cap`);
  process.exit(1);
}

// A PNG's width and height sit in its IHDR chunk: 8 signature bytes, then a
// 4-byte length and the 4-byte "IHDR" type, then width and height, big-endian.
// Check the signature too, so a misnamed file cannot slip through as a PNG.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const head = readFileSync(dstPath).subarray(0, 24);
if (head.length < 24 || !PNG_SIGNATURE.every((b, i) => head[i] === b)) {
  console.error("entry.png does not start with the PNG signature");
  process.exit(1);
}
if (head.readUInt32BE(12) !== 0x49484452) {
  console.error("entry.png is not a PNG file");
  process.exit(1);
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  console.error(`entry.png is ${width}x${height}, must be exactly 1024x1024`);
  process.exit(1);
}
console.log(`entry.png OK: ${width}x${height}, ${bytes} bytes`);
