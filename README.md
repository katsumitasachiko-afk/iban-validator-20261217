# Fastest Bulk IBAN Checksum Validator

Validates IBANs from `/input/<id>.in`, writes results to `/output/<id>.out`. One IBAN per line. Strips spaces, uppercases, checks format (length 15–34, `^[A-Z]{2}\d{2}[A-Z0-9]+$`), and verifies mod-97 checksum (move first 4 chars to end, A–Z→10–35, remainder 1). Outputs `CC VALID` or `CC INVALID` per line; `XX INVALID` if fewer than 2 leading letters.

## Protocol

- Entrypoint: `main.ts` (plain CommonJS, `node main.ts` on Node 22)
- Reads `/input/<id>.in`, writes `/output/<id>.out` (same basename)
- Env overrides: `MAKEFUN_INPUT_DIR`, `MAKEFUN_OUTPUT_DIR`
- stdin/stdout fallback only when no `.in` file exists

## Algorithm

Single-pass byte iteration with a 256-entry lookup table (LUT) mapping ASCII to values (0–9, 10–35, 255=invalid). No regex, no BigInt, no per-line allocations beyond output buffer.

1. Read entire input as `Buffer`
2. Scan lines manually (handle `\n`, `\r\n`, strip `\r`)
3. For each line: iterate bytes, skip spaces (0x20), reject tabs (0x09) and non-ASCII (>127)
4. Track first two letters for country code; reject if `<2` letters
5. Validate length 15–34, check-digit positions (3rd/4th char) are digits
6. Deferred mod-97: process chars 5..end first, then first 4 chars, accumulating in a `Number` with `% 97` at each step (stays in safe integer range)
7. Valid iff final `mod === 1`
8. Collect results in array, `join('\n')` once, write output

## Benchmarks

| Lines | Time (median of 3) |
|-------|-------------------|
| 10,000 | ~135 ms |
| 100,000 | ~1.3 s (est.) |

Measured on Node 22, Linux, single core. Baseline (empty program) ~30 ms subtracted.

## Judge criteria

Correctness is judged before anything else, and this implementation follows one rule: Output must match exactly — byte-for-byte — the expected output for all test cases. On speed, the goal is stated just as plainly: Fastest CPU time wins. Median of 3 runs, baseline-subtracted.

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/katsumitasachiko-afk/iban-validator-20261217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/katsumitasachiko-afk/iban-validator-20261217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)