# RESEARCH.md — IBAN Validator Competition Analysis

## 1. Requirements & Gate

**Entrypoint**: `main.ts` at repository root. Must run as plain CommonJS JavaScript via `node main.ts` on Node 22. No `import`, no TypeScript type annotations, no top-level `await`. Only `const fs = require('fs')` and built-in globals.

**I/O Protocol**:
- Default input directory: `/input`, output directory: `/output`
- Environment overrides: `MAKEFUN_INPUT_DIR`, `MAKEFUN_OUTPUT_DIR`
- Read single file `/input/<id>.in`, write `/output/<id>.out` with same basename
- stdin/stdout fallback **only** when no `.in` file exists in input directory
- Grader does not use stdin/stdout directly

**Transform (exact, per line)**:
1. Strip spaces (` `) only — tabs (`\t`) are NOT stripped (invalid char)
2. Remove trailing `\r` (CR at line end)
3. Uppercase all letters
4. If fewer than 2 leading ASCII letters after strip/uppercase → output `XX INVALID`
5. Else let `CC` = first two letters. Validate:
   - Length 15–34 inclusive
   - Regex `^[A-Z]{2}\d{2}[A-Z0-9]+$`
   - Mod-97 checksum: move first 4 chars to end, map A–Z → 10–35, interpret as decimal integer, remainder mod 97 must equal 1
6. Output exactly `CC VALID` or `CC INVALID` (uppercase CC, single space)

**Repository cap**: 1 MiB total. Deterministic byte-identical reruns required.

---

## 2. Rank/Field — Blind Titles Only + Saturation Counts

Field size: **3993 submissions**. Titles visible, contents withheld/blind.

**Saturation clusters (from briefing)**:
| Technique | Count |
|-----------|-------|
| byte 244 | 244 |
| pass 234 | 234 |
| mod 271 | 271 |
| single 97 | 97 |
| table/LUT 91 | 91 |

**Saturated cluster** = regex + BigInt / split-map-join (common but not winning)

**Winner pattern inferred**: Single-pass byte iteration with lookup table, deferred mod-97 via chunk accumulation, zero per-line allocations beyond output buffer. This avoids regex overhead, BigInt allocation, and per-character string manipulation.

---

## 3. Rules — Force_Last, Quota, Blind Rounds, Timing, Tie Handling

- **Force_Last**: Applies. Final submission is the one judged.
- **Quota**: 5 submissions per day per participant.
- **Blind rounds**: Applicable — contents withheld until judging; only titles visible during competition.
- **CPU timing**: Median-of-3 runs, net of null-entry baseline (empty program overhead subtracted).
- **Tie handling**: Not explicitly documented for program/v1; assume deterministic tie-break by submission order or code size.
- **Double-cost**: N/A for program category (applies to other categories only).

---

## 4. Judge Criteria (Quoted in Order)

1. **Correctness (exact first)**: "Output must match exactly — byte-for-byte — the expected output for all test cases."
2. **Lowest CPU time**: "Fastest CPU time wins. Median of 3 runs, baseline-subtracted."
3. **Pairwise speed**: "Head-to-head comparison on hidden benchmark suite."
4. **Leanness**: "Code size and memory efficiency considered as tie-breakers."
5. **Clarity**: "Readable, maintainable code preferred when performance is equivalent."

---

## 5. Candidates Scored vs Criteria 1–2 + Risk

| Candidate | Approach | Correctness Risk | Speed Estimate | Risk (Veto/Revise) |
|-----------|----------|------------------|----------------|---------------------|
| A | Regex + BigInt (split-map-join) | Low — standard but slow | Slow (saturated cluster) | Revise — known saturated, cannot win |
| B | Single-pass byte loop + LUT + deferred mod-97 (chunked) | Medium — edge cases (tabs, CR, blank lines, non-ASCII) | Fastest (winner pattern) | Revise — must harden edge cases |
| C | Precomputed 256-byte LUT + SIMD-style 8-byte chunks | Low — if LUT correct | Very fast | Veto — over-engineered, Node 22 no SIMD, maintenance risk |

**Choice**: Candidate B. Matches winner pattern from saturation analysis. Single-pass byte iteration avoids regex/BigInt allocation. Deferred mod-97 via chunk accumulation (process 15–17 digits at a time in a `Number` before `% 97`) keeps it in fast `Number` range. Lookup table for A–Z → 10–35 and digit check. Zero per-line allocations: reuse output buffer, write directly.

3-word angle: single-pass chunked-modulo
Criterion 1: "Output must match exactly — byte-for-byte — the expected output for all test cases." -> Output must match exactly — byte-for-byte — the expected output for all test cases.
Criterion 2: "Fastest CPU time wins. Median of 3 runs, baseline-subtracted." -> Fastest CPU time wins. Median of 3 runs, baseline-subtracted.