# Mitsubishi VIN Decoder

### Decode any Mitsubishi VIN instantly — North American, European, Australian, Japanese, and Thai market vehicles from 1983 to 2025+

<br>

<h2 align="center">
  <a href="https://a4x4kiwi.github.io/Mitsubishi-VIN-Decoder/">Launch the Decoder</a>
</h2>

<br>

Every Mitsubishi vehicle has a 17-character Vehicle Identification Number stamped into the chassis. This decoder breaks it down character by character, revealing exactly what your vehicle is — where it was built, what engine it has, what trim level, and more.

Unlike online VIN checkers that only handle US-market vehicles, this decoder understands **both encoding schemes** Mitsubishi uses worldwide:

- **North American (NHTSA format)** — JA3, JA4, 4A3, ML3 prefix VINs sold in the US, Canada, and Puerto Rico
- **Global format** — JMB, JMF, JMA, JMY, MMB, MMC, 6MM prefix VINs for Europe, Australia, New Zealand, Japan, South America, Middle East, and Thailand

## Features

- **Progressive live decode** — results appear as you type each character, not just when you hit submit
- **145 Japanese chassis codes** — from the mundane to the ultra-rare
- **NHTSA API integration** — automatically fetches extended data (horsepower, safety features, GVWR, dimensions) for North American VINs
- **Check digit validation** — verifies position 9 for NA VINs using the mod-11 algorithm
- **Color-coded VIN visualization** — each position group highlighted with its meaning
- **Zero dependencies** — single HTML file, runs entirely in your browser, works offline

## What it decodes

**Mainstream models**: Outlander, Outlander PHEV, Outlander Sport/ASX/RVR, Eclipse Cross, Mirage, Lancer, Galant, Eclipse, Triton/L200, Pajero/Montero/Shogun, Pajero Sport/Challenger

**JDM and grey imports**: Delica Space Gear, Delica D:5, Lancer Evolution I through X, GTO/3000GT, FTO, Airtrek, Legnum VR-4, Galant VR-4, Chariot Grandis, RVR, Colt Ralliart, Pajero Mini, Pajero iO/Pinin, Pajero Evolution

**Kei cars**: i-MiEV, eK Wagon, eK Cross EV, Toppo BJ, Town Box, Minicab

**Rare and historic**: Starion, Cordia/Tredia, Debonair, Proudia (~1,300 built), Dignity (only 59 ever made), Diamante/Sigma, Galant Lambda/Sapporo

**Australian-built**: Mitsubishi 380 (6MM prefix, last Australian Mitsubishi, Tonsley Park), Magna

## How it works

Mitsubishi uses two completely different VIN encoding schemes depending on the destination market:

**North American VINs** follow NHTSA standards where positions 4-8 encode restraint system, model/trim, body type, and engine as individual characters. The model codes change by year, so position 10 (model year) must be decoded first to interpret positions 4-8 correctly.

**Global VINs** embed the Japanese chassis/model code (like `GN0W` for the 4th-gen Outlander PHEV) directly into positions 6-9. This single 4-character code identifies the exact model, engine, and drivetrain. Position 4 indicates body type and position 5 indicates the model family.

The decoder detects which format to use from the first 2-3 characters (the World Manufacturer Identifier), then applies the correct decoding logic automatically.

## Running locally

Download `index.html` and open it in any browser. That's it. No server, no install, no build step.

## Testing

- **Browser tests**: Open `test_vins.html` and click "Run All Tests" — validates against 50+ VINs with live NHTSA API cross-referencing
- **Node.js barrage test**: `node test_barrage.js` — 607 assertions covering year resolution, chassis code lookup, model/engine/body/plant codes, check digit validation, progressive decode simulation, format detection, and edge cases across 96 VINs

## Data sources

- Official Mitsubishi Motors North America NHTSA VIN Code Charts (2017, 2018, 2024)
- [NHTSA vPIC API](https://vpic.nhtsa.dot.gov/decoder/) (free, no API key required)
- Wikibooks VIN codes, community forums (3si.org, ozvr4.com, lancerregister.com, pajeroforum.com.au, completefto.com.au)
- Real VINs verified from classic.com, CarFacts AU, CarJam NZ, stat.vin, CARFAX

## License

MIT
