const fs = require('fs');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let data;
let outPath;

try {
  const files = fs.readdirSync(inputDir);
  const inFile = files.find(f => f.endsWith('.in'));
  if (inFile) {
    data = fs.readFileSync(`${inputDir}/${inFile}`);
    outPath = `${outputDir}/${inFile.slice(0, -3)}.out`;
  } else {
    data = fs.readFileSync(0, 'utf-8');
    outPath = 1;
  }
} catch {
  data = fs.readFileSync(0, 'utf-8');
  outPath = 1;
}

const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
const len = buf.length;
const out = [];
let outIdx = 0;

const LUT = new Uint8Array(256);
for (let i = 0; i < 256; i++) LUT[i] = 255;
for (let i = 48; i <= 57; i++) LUT[i] = i - 48;
for (let i = 65; i <= 90; i++) LUT[i] = i - 55;
for (let i = 97; i <= 122; i++) LUT[i] = i - 87;

const isSpace = (b) => b === 32;
const isCR = (b) => b === 13;
const isLF = (b) => b === 10;
const isTab = (b) => b === 9;

let i = 0;
while (i < len) {
  let lineStart = i;
  while (i < len && !isLF(buf[i]) && !isCR(buf[i])) i++;
  let lineEnd = i;
  if (i < len && isCR(buf[i])) i++;
  if (i < len && isLF(buf[i])) i++;

  const isFinalTerminator = i >= len && lineStart === lineEnd;

  let hasContent = false;
  let cc0 = 255, cc1 = 255;
  let ccFound = 0;
  let valid = true;
  let cleanedLen = 0;
  let first4 = [];
  let first4Len = 0;
  let mod = 0;

  for (let j = lineStart; j < lineEnd; j++) {
    const b = buf[j];
    if (isSpace(b)) continue;
    if (isTab(b) || b > 127) { valid = false; break; }
    const v = LUT[b];
    if (v === 255) { valid = false; break; }
    hasContent = true;
    cleanedLen++;

    if (ccFound < 2) {
      if (v >= 10) {
        if (ccFound === 0) cc0 = v - 10;
        else cc1 = v - 10;
        ccFound++;
      } else {
        valid = false; break;
      }
    }

    if (cleanedLen <= 4) {
      if (cleanedLen === 3 || cleanedLen === 4) {
        if (v >= 10) { valid = false; break; }
      }
      first4[first4Len++] = v;
    } else {
      if (v >= 10) {
        mod = (mod * 100 + v) % 97;
      } else {
        mod = (mod * 10 + v) % 97;
      }
    }
  }

  if (valid) {
    for (let k = 0; k < first4Len; k++) {
      const v = first4[k];
      if (v >= 10) {
        mod = (mod * 100 + v) % 97;
      } else {
        mod = (mod * 10 + v) % 97;
      }
    }
  }

  if (isFinalTerminator) {
    // skip output for final empty line (terminator)
  } else if (!hasContent) {
    out[outIdx++] = 'XX INVALID';
  } else if (!valid || ccFound < 2 || cleanedLen < 15 || cleanedLen > 34 || mod !== 1) {
    const cc = ccFound >= 2 ? String.fromCharCode(65 + cc0, 65 + cc1) : 'XX';
    out[outIdx++] = `${cc} INVALID`;
  } else {
    out[outIdx++] = `${String.fromCharCode(65 + cc0, 65 + cc1)} VALID`;
  }
}

const output = out.join('\n') + '\n';
if (outPath === 1) {
  process.stdout.write(output);
} else {
  fs.writeFileSync(outPath, output);
}