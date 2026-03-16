# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Mitsubishi VIN (Vehicle Identification Number) decoder that runs as a single HTML file locally in a browser. It decodes both **North American (NHTSA)** and **Global market** Mitsubishi VINs from 1983 to 2025+, with NHTSA API integration for supplemental data.

## Files

- **`index.html`** — The complete decoder application (HTML + CSS + JS, single file). Open directly in a browser.
- **`test_vins.html`** — Browser-based test suite with 50+ VINs. Open in browser, click "Run All Tests" to validate local decoding and cross-reference against the NHTSA API. Keep this file updated when adding new chassis codes or VIN data.

## Testing

No build tools or dependencies. To run tests:
- Open `test_vins.html` in a browser and click "Run All Tests"
- For quick programmatic testing, write a temporary Node.js script that extracts the year-resolution logic and validates against known VIN/year pairs (see test pattern used during development). Delete temp scripts after use.
- When adding chassis codes, construct test VINs in the format: `{WMI}{pos4}{pos5}{chassisCode}{yearCode}{plantCode}{serial}` and verify year resolution is correct.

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

### Year Resolution (`resolveModelYear`)

VIN position 10 encodes model year but the code repeats every 30 years (A=1980 and A=2010). Disambiguation logic:
1. Digits 1-9 are unambiguous (2001-2009)
2. For **global VINs**: chassis code determines era — known modern codes (GN, GF, GK, GA, etc.) prefer 2010+ cycle; known older codes (CD9A, Z15A, PD6W, etc.) prefer pre-2010 cycle
3. For **NA VINs**: if position 7 is alphabetic, vehicle is 2010+; if numeric, pre-2010

### Key Data Structures in index.html

- `CHASSIS_CODES` — 151+ entries mapping Japanese chassis codes to `{ model, engine, drivetrain }`. This is the core lookup for global VINs.
- `MODEL_*` tables (e.g., `MODEL_2024`, `MODEL_2017`, `MODEL_2007_2013`) — NA model codes by year range
- `ENGINE_*` tables — Engine codes by year range for NA VINs
- `RESTRAINT_*` tables — Position 4 codes by era for NA VINs
- `GLOBAL_WMI`, `GLOBAL_BODY_TYPE`, `GLOBAL_MODEL_LINE` — Global VIN lookup tables
- `PLANT_ALL` — Assembly plant codes (position 11)

### NHTSA API Integration

`fetchNHTSA()` calls `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{VIN}?format=json` — free, no API key, CORS-enabled. Global VINs return error code 7 (not registered for US sale); this is handled gracefully with a purple info message instead of an error.

## Data Sources

- Official Mitsubishi NHTSA VIN Code PDFs (2017, 2018, 2024 confirmed)
- NHTSA vPIC API
- Community VIN databases and forums (Wikibooks, 3si.org, ozvr4.com, pajeroforum.com.au, completefto.com.au, lancerregister.com)
- Real VINs verified from classic.com, CarFacts AU, CarJam NZ, stat.vin

## Adding New Models/Years

1. Add chassis code to `CHASSIS_CODES` object with `{ model, engine, drivetrain }`
2. If the chassis is pre-2010 era, add it to the `olderChassis` set in `resolveModelYear` so year resolution picks the correct cycle
3. If the chassis prefix is new (not already in the modern/older prefix lists), add it to the appropriate list in `resolveModelYear`
4. For NA models, add two-character model codes to the appropriate `MODEL_*` table and engine codes to `ENGINE_*`
5. Add test VINs to `test_vins.html` in the appropriate section (NA_VINS or GLOBAL_VINS array)
6. Also update the `resolveModelYear` function copy inside `test_vins.html` to match any year-resolution logic changes

## Style

Dark theme with Mitsubishi red (`#c8102e`) accents. Color-coded VIN position visualization. Responsive layout.
