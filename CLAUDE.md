# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Mitsubishi VIN (Vehicle Identification Number) decoder that runs as a single HTML file in a browser. Decodes both **North American (NHTSA)** and **Global market** Mitsubishi VINs from 1983 to 2025+, with progressive live decode, NHTSA API integration, and 145 Japanese chassis codes.

Live at: https://a4x4kiwi.github.io/Mitsubishi-VIN-Decoder/

## Files

- **`index.html`** — Complete decoder application (HTML + CSS + JS, single file). Open directly in a browser.
- **`test_vins.html`** — Browser-based test suite with 50+ VINs. Open in browser, click "Run All Tests" to validate local decoding and cross-reference against the NHTSA API.
- **`test_barrage.js`** — Node.js test suite with 607 assertions across 16 test categories. Run with `node test_barrage.js`.
- **`README.md`** — Project overview with link to GitHub Pages deployment.

## Testing

No build tools or dependencies.

```bash
# Full barrage test (607 assertions, 96 VINs, 16 categories)
node test_barrage.js

# Browser test suite (opens in browser, click "Run All Tests")
# Validates against NHTSA API live
open test_vins.html
```

When adding chassis codes, construct test VINs in the format `{WMI}{pos4}{pos5}{chassisCode}{yearCode}{plantCode}{serial}` and add them to both `test_barrage.js` (YEAR_TESTS array) and `test_vins.html` (NA_VINS or GLOBAL_VINS array).

## Architecture

### Two VIN Encoding Schemes

The decoder handles two completely different VIN position layouts, detected by `isGlobalVIN()`:

**North American (NHTSA format)** — WMI prefixes: `JA3`, `JA4`, `JA7`, `4A3`, `4A4`, `ML3`, `ML4`, `1Z7`
- Position 4: Restraint system / GVWR (year-dependent lookup tables)
- Positions 5-6: Two-character model/trim code (year-dependent)
- Position 7: Body type
- Position 8: Engine code
- Position 9: Check digit (validated via mod-11 algorithm)

**Global (International format)** — WMI prefixes: `JMB`, `JMF`, `JMA`, `JMY`, `MMB`, `MMC`, `6MM`, etc.
- Position 4: Body type (different codes than NA)
- Position 5: Model line family
- Positions 6-9: Japanese chassis code (e.g., `GN0W` = Outlander PHEV 4th gen)
- Position 9: NOT a check digit (check digits are only mandatory in North America)

### Progressive Decode (`progressiveDecode`)

Called on every input keystroke. Builds a live feed of decoded information as characters are typed. Detects NA vs Global format from character 2-3, shows year-dependent fields as "awaiting year..." until position 10 is entered, then backfills all values. Auto-triggers full decode at 17 characters.

### Year Resolution (`resolveModelYear`)

VIN position 10 encodes model year but the code repeats every 30 years (A=1980 and A=2010). Disambiguation logic:
1. Digits 1-9 are unambiguous (2001-2009)
2. For **global VINs**: chassis code determines era — known modern codes (GN, GF, GK, GA, etc.) prefer 2010+ cycle; known older codes (CD9A, Z15A, PD6W, H42A, etc.) prefer pre-2010 cycle via the `olderChassis` array
3. For **NA VINs**: if position 7 is alphabetic, vehicle is 2010+; if numeric, pre-2010

### Key Data Structures in index.html

- `CHASSIS_CODES` — 145 entries mapping Japanese chassis codes to `{ model, engine, drivetrain }`. Core lookup for global VINs.
- `MODEL_*` tables (e.g., `MODEL_2024`, `MODEL_2017`, `MODEL_2007_2013`) — NA model codes by year range
- `ENGINE_*` tables — Engine codes by year range for NA VINs
- `RESTRAINT_*` tables — Position 4 codes by era for NA VINs
- `GLOBAL_WMI`, `GLOBAL_BODY_TYPE`, `GLOBAL_MODEL_LINE` — Global VIN lookup tables
- `PLANT_ALL` — Assembly plant codes (position 11)

### NHTSA API Integration

`fetchNHTSA()` calls `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{VIN}?format=json` — free, no API key, CORS-enabled. Global VINs return error code 7 (not registered for US sale); this is handled gracefully with a purple info message instead of an error.

## Adding New Models/Years

1. Add chassis code to `CHASSIS_CODES` object with `{ model, engine, drivetrain }`
2. If the chassis is pre-2010 era, add it to the `olderChassis` array in `resolveModelYear` so year resolution picks the correct cycle
3. If the chassis prefix is new (not already in the modern/older prefix lists), add it to the appropriate list in `resolveModelYear`
4. For NA models, add two-character model codes to the appropriate `MODEL_*` table and engine codes to `ENGINE_*`
5. Add test VINs to both `test_barrage.js` (YEAR_TESTS + relevant category arrays) and `test_vins.html` (NA_VINS or GLOBAL_VINS)
6. Update the `resolveModelYear` function copy inside `test_vins.html` to match any year-resolution logic changes
7. Run `node test_barrage.js` to verify — must be 0 failures

## Style

Dark theme with Mitsubishi red (`#c8102e`) accents. Color-coded VIN position visualization. Responsive layout. Progressive decode uses animated slot boxes with cursor pulse effect.
