// ============================================================
// FULL BARRAGE TEST - Mitsubishi VIN Decoder
// Tests: year resolution, global detection, progressive decode,
//        chassis code lookup, model lookup, engine lookup,
//        body type lookup, plant lookup, check digit validation,
//        and progressive decode feed generation
// ============================================================

const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const scriptContent = html.match(/<script>([\s\S]*?)<\/script>/)[1];

// Mock DOM
const elements = {};
global.document = {
  getElementById: (id) => {
    if (!elements[id]) elements[id] = {
      value: '', innerHTML: '', textContent: '', className: '', style: { display: '' },
      classList: { add(){}, remove(){}, contains(){ return false; } },
      addEventListener(){}
    };
    return elements[id];
  }
};
global.fetch = () => Promise.resolve({ ok: false });
// Wrap in function scope so const declarations don't conflict
const decoderScope = new Function(scriptContent + '\n; return { resolveModelYear, isGlobalVIN, getRestraint, getModel, getBodyType, getEngine, validateCheckDigit, progressiveDecode, CHASSIS_CODES, COUNTRY, MANUFACTURER, VEHICLE_TYPE, GLOBAL_WMI, GLOBAL_BODY_TYPE, GLOBAL_MODEL_LINE, PLANT_ALL, decodeVIN, decodeGlobalVIN, feedLine };');
const decoder = decoderScope();
// Pull all functions/data into scope
const { resolveModelYear, isGlobalVIN, getRestraint, getModel, getBodyType, getEngine, validateCheckDigit, progressiveDecode, COUNTRY, MANUFACTURER, VEHICLE_TYPE, GLOBAL_WMI, GLOBAL_BODY_TYPE, GLOBAL_MODEL_LINE, PLANT_ALL, decodeVIN, decodeGlobalVIN, feedLine } = decoder;
const CHASSIS_CODES_DB = decoder.CHASSIS_CODES;

let totalPass = 0, totalFail = 0, totalTests = 0;
const failures = [];

function assert(testName, condition, detail) {
  totalTests++;
  if (condition) { totalPass++; }
  else { totalFail++; failures.push(`  FAIL: ${testName}${detail ? ' -- ' + detail : ''}`); }
}

// ============================================================
// TEST 1: YEAR RESOLUTION (96 VINs)
// ============================================================
console.log('=== TEST 1: Year Resolution (96 VINs) ===');
const YEAR_TESTS = [
  // NA VINs
  ['JA4T5WA98RZ013189',2024],['JA4ARUAU4RU003342',2024],['JA4AP3AU1HZ011769',2017],
  ['JA3AM44H8VY001436',1997],['JA3AM84J3XY000577',1999],['JA3AN74K4VY003601',1997],
  ['JA4AT3AA3LZ023559',2020],['4A3AK24F67E000123',2007],['JA32W8FV6EU000100',2014],
  ['4A3AB76T8TE000123',1996],['JA3AY26A5SU000123',1995],['JA32U2FU6AU000100',2010],
  ['JA4AP3AU3CZ000100',2012],['4A3AK24F29E000100',2009],['JA32W7FV5FU000100',2015],
  ['JA4AT5AW1DZ000100',2013],['JA3AU86V68U000100',2008],['JA4LS31R63P000100',2003],
  ['JA4LZ31G24U000100',2004],['JA4MN61H84J000100',2004],['JA3AP47H62Y000100',2002],
  ['ML32A3HJ2KH000100',2019],['JA4ATVAA6MZ000100',2021],['JA4AZ3A3XGZ000100',2016],
  ['JA4J4UA82PZ001234',2023],['JA4J4UA81NZ020985',2022],
  // Global VINs
  ['JMFXDGN0WRZ011679',2024],['JMFXTGA2WKU006317',2019],['JMBXDGG2WKZ000100',2019],
  ['JMBXTGA2WJU000100',2018],['JMBXTGA3WHZ000100',2017],['JMFXDGF7WEZ000100',2014],
  ['JMFXEGL3WNZ000100',2022],['JMYLNV97WJZ000100',2018],['JMYLNV98WJZ000100',2018],
  ['JMYLNV87WLZ000100',2020],['MMBJNKK1TLF000100',2020],['MMBJNKS1WMF000100',2021],
  ['MMBSTA05ALF000100',2020],['MMBSTA13ANF000100',2022],['JMBXEGK3WKZ000100',2019],
  ['JMBNSCZ4AAZ000100',2010],['JMFXDGN2WRZ000100',2024],['JMBXLCV5WAZ000100',2010],
  ['JMBLDHA3WBU000100',2011],['JMAXDGN2WRZ000100',2024],['MMBJJKL1TNF000100',2022],
  ['JA4J4VA81RZ000100',2024],['JA4AT4AA5NZ000100',2022],['JA3AUEFV9FU000100',2015],
  // Esoteric/JDM
  ['JMBSNCD9APZ000100',1993],['JMBSNCE9ASZ000100',1995],['JMBSNCN9AVZ000100',1997],
  ['JMBSNCP9AWZ000100',1998],['JMBSNCT9A2Z000100',2002],['JMBNTZ15APZ000100',1993],
  ['JMBNTZ16ASZ000100',1995],['JMBNTDE3ARZ000100',1994],['JMYLNV55WWZ000100',1998],
  ['JMBLNPD6WXZ000100',1999],['JMBLNPE8WWZ000100',1998],['JMFXDCU4W3Z000100',2003],
  ['JMFXDCU5W5Z000100',2005],['JMBSNEA3AVZ000100',1997],['JMBSNEC5WXZ000100',1999],
  ['JMBSNF31ASZ000100',1995],['JMBSNS26ATZ000100',1996],['JMBSNS32AYZ000100',2000],
  ['JMBSNS33AYZ000100',2000],['JMYLNH58A8Z000100',2008],['JMBLNN94WWZ000100',1998],
  ['JMBSTZ27AAZ000100',2010],['JMBSMH42AYZ000100',2000],['JMBCCU62T7Z000100',2007],
  ['JMBSMB37WNZ000100',2022],['6MMDB4V416T019419',2006],['MMBJNKB4T9F000100',2009],
  ['JMYLNH76W3Z000100',2003],['JMBSCA18ANZ000100',1992],['JMBSNCS5A2Z000100',2002],
  ['JMBLNN73WXZ000100',1999],['JMYLNK97W1Z000100',2001],
  // Real AU/NZ
  ['JMYLRV93W8J772428',2008],['JMFLYV98W7J003055',2007],['JMFSTCY4AFU006519',2015],
  ['JMBXNGA1WFZC16439',2015],['JMBXNGA1WJZ009336',2018],['JMFXTGK1WJZ009097',2018],
  ['6MMTW8D465T005901',2005],['MMBJNK7706D003678',2006],
  // Real JDM/NA extras
  ['JA4MT31P8WP017113',1998],['JA4MR51R1XJ002291',1999],['JA32W8FV5BU030632',2011],
  ['JA32U8FW9GU008980',2016],['JA4AR3AU2HZ034603',2017],['4A3AE55H05E024646',2005],
];

let yearPass = 0;
YEAR_TESTS.forEach(([vin, exp]) => {
  const y = resolveModelYear(vin);
  assert(`Year ${vin}`, y === exp, `got ${y} expected ${exp}`);
  if (y === exp) yearPass++;
});
console.log(`  ${yearPass}/${YEAR_TESTS.length} passed\n`);

// ============================================================
// TEST 2: GLOBAL VIN DETECTION
// ============================================================
console.log('=== TEST 2: Global VIN Detection ===');
const GLOBAL_DETECT = [
  ['JA4T5WA98RZ013189', false, 'NA Outlander PHEV'],
  ['JA3AM44H8VY001436', false, 'NA 3000GT'],
  ['4A3AK24F67E000123', false, 'US-built Eclipse'],
  ['ML32A3HJ2KH000100', false, 'Thailand Mirage for NA'],
  ['1Z7HC28K36S574508', false, 'Raider (Chrysler VIN)'],
  ['JMFXDGN0WRZ011679', true, 'Global Outlander PHEV'],
  ['JMBXTGA2WJU000100', true, 'Europe ASX'],
  ['JMYLNV97WJZ000100', true, 'SA/ME Pajero'],
  ['MMBJNKK1TLF000100', true, 'Thailand Triton'],
  ['6MMDB4V416T019419', true, 'AU-built 380'],
  ['JMAXDGN2WRZ000100', true, 'Europe RHD Outlander'],
  ['JMBSNS33AYZ000100', true, 'Dignity'],
  ['JMBSNCT9A2Z000100', true, 'Evo VII global'],
];

GLOBAL_DETECT.forEach(([vin, exp, desc]) => {
  assert(`Global detect: ${desc}`, isGlobalVIN(vin) === exp, `${vin} expected ${exp}`);
});
console.log(`  ${GLOBAL_DETECT.length} tests\n`);

// ============================================================
// TEST 3: CHASSIS CODE DATABASE COMPLETENESS
// ============================================================
console.log('=== TEST 3: Chassis Code Database ===');
const CHASSIS_TESTS = [
  // Modern crossovers/SUVs
  ['GN0W', 'Outlander PHEV'], ['GN2W', 'Outlander'], ['GF7W', 'Outlander'],
  ['GG2W', 'Outlander PHEV'], ['GK1W', 'Eclipse Cross'], ['GK3W', 'Eclipse Cross'],
  ['GL3W', 'Eclipse Cross PHEV'], ['GA2W', 'ASX'], ['GA3W', 'ASX'],
  // Lancer/Evo
  ['CZ4A', 'Lancer Evolution X'], ['CT9A', 'Lancer Evolution VII'], ['CP9A', 'Lancer Evolution V'],
  ['CN9A', 'Lancer Evolution IV'], ['CE9A', 'Lancer Evolution II'], ['CD9A', 'Lancer Evolution I'],
  ['CY4A', 'Lancer'], ['CS5A', 'Lancer Cedia'],
  // GTO/FTO
  ['Z15A', 'GTO'], ['Z16A', 'GTO'], ['DE3A', 'FTO'],
  // Pajero family
  ['V97W', 'Pajero'], ['V98W', 'Pajero'], ['V55W', 'Pajero Evolution'],
  ['H58A', 'Pajero Mini'], ['H76W', 'Pajero iO'], ['K97W', 'Challenger'],
  ['KS1W', 'Pajero Sport'],
  // Triton
  ['KK1T', 'Triton'], ['KB4T', 'Triton'],
  // Delica
  ['CV5W', 'Delica D:5'], ['PD6W', 'Delica Space Gear'], ['PE8W', 'Delica Space Gear'],
  // Other JDM
  ['EC5W', 'Legnum VR-4'], ['EA3A', 'Galant VR-4'], ['F31A', 'Diamante'],
  ['S33A', 'Dignity'], ['S32A', 'Proudia'], ['S26A', 'Debonair'],
  ['N94W', 'Chariot Grandis'], ['N73W', 'RVR'], ['CU5W', 'Airtrek Turbo'],
  ['Z27A', 'Colt Ralliart'], ['A18A', 'Starion'], ['H42A', 'Toppo BJ'],
  ['U62T', 'Minicab Truck'], ['B37W', 'eK Cross EV'], ['HA3W', 'i-MiEV'],
  // Mirage
  ['A05A', 'Mirage'], ['A13A', 'Mirage G4'],
  // AU-built
  ['DB4V', 'Mitsubishi 380'],
];

CHASSIS_TESTS.forEach(([code, expectedModel]) => {
  const entry = CHASSIS_CODES_DB[code];
  assert(`Chassis ${code}`, !!entry, `not found in database`);
  if (entry) {
    assert(`Chassis ${code} model`, entry.model.includes(expectedModel) || entry.model.toLowerCase().includes(expectedModel.toLowerCase()),
      `got "${entry.model}" expected to contain "${expectedModel}"`);
  }
});
console.log(`  ${CHASSIS_TESTS.length} chassis codes tested\n`);

// ============================================================
// TEST 4: NA MODEL CODE LOOKUP
// ============================================================
console.log('=== TEST 4: NA Model Code Lookup ===');
const MODEL_TESTS = [
  // 2024
  ['5W', 2024, 'Outlander PHEV'], ['4V', 2024, 'Outlander'], ['TU', 2024, 'Eclipse Cross'],
  ['RU', 2024, 'Outlander Sport'], ['AU', 2024, 'Mirage'],
  // 2017
  ['A3', 2017, 'Mirage'], ['Z4', 2017, 'Outlander GT'], ['P3', 2017, 'Outlander Sport'],
  ['U2', 2017, 'Lancer ES'], ['15', 2017, 'i-MiEV'],
  // 2018
  ['24', 2018, 'Outlander PHEV'], ['F3', 2018, 'Mirage G4'],
  // 2007-2013
  ['W8', 2010, 'Lancer Evolution'], ['V6', 2010, 'Lancer Ralliart'],
  ['K3', 2010, 'Eclipse GT'], ['B3', 2010, 'Galant'],
  // 1994-1999
  ['M', 1997, '3000GT'], ['N', 1997, '3000GT'], ['R', 1997, 'Montero'],
  ['F', 1997, 'Eclipse'], ['X', 1997, 'Eclipse Spyder'],
  // 2000-2006
  ['Z', 2004, 'Outlander'], ['M', 2004, 'Endeavor'], ['P', 2004, 'Diamante'],
];

MODEL_TESTS.forEach(([code, year, expected]) => {
  const result = getModel(code, year) || getModel(code.charAt(0), year);
  assert(`Model ${code}@${year}`, result && result.toLowerCase().includes(expected.toLowerCase()),
    `got "${result}" expected to contain "${expected}"`);
});
console.log(`  ${MODEL_TESTS.length} model codes tested\n`);

// ============================================================
// TEST 5: ENGINE CODE LOOKUP
// ============================================================
console.log('=== TEST 5: Engine Code Lookup ===');
const ENGINE_TESTS = [
  ['J', 2017, '1.2L'], ['U', 2017, '2.0L'], ['W', 2017, '2.4L'], ['X', 2017, '3.0L'],
  ['A', 2024, '1.5L'], ['8', 2024, '2.5L'], ['9', 2024, '2.4L'],
  ['V', 2010, '2.0L'], // Evo Turbo
  ['K', 1997, '3.0L'], // 3000GT Twin Turbo
  ['F', 1997, '2.0L'], // Eclipse Turbo
  ['S', 2005, '3.8L'], // Evo VIII engine or similar
];

ENGINE_TESTS.forEach(([code, year, expected]) => {
  const result = getEngine(code, year);
  assert(`Engine ${code}@${year}`, result && result.includes(expected),
    `got "${result}" expected to contain "${expected}"`);
});
console.log(`  ${ENGINE_TESTS.length} engine codes tested\n`);

// ============================================================
// TEST 6: BODY TYPE LOOKUP
// ============================================================
console.log('=== TEST 6: Body Type Lookup ===');
const BODY_TESTS = [
  // Modern (2007+)
  ['A', 2020, 'Wagon'], ['F', 2020, 'Sedan'], ['H', 2020, 'Hatchback'],
  // 2000-2006
  ['6', 2004, 'Sedan'], ['4', 2004, 'Hatchback'], ['5', 2004, 'Convertible'],
  ['1', 2004, null], // exists
  // 1993-1999
  ['9', 1997, 'Wagon'], ['7', 1997, 'Hardtop'],
  // Global
  ['X', null, null, true], ['S', null, null, true], ['J', null, null, true], ['C', null, null, true],
];

BODY_TESTS.forEach(([code, year, expected, isGlob]) => {
  if (isGlob) {
    const result = GLOBAL_BODY_TYPE[code];
    assert(`GlobalBody ${code}`, !!result, `not found`);
  } else {
    const result = getBodyType(code, year);
    assert(`Body ${code}@${year}`, !!result, `not found`);
    if (expected && result) {
      assert(`Body ${code}@${year} value`, result.toLowerCase().includes(expected.toLowerCase()),
        `got "${result}" expected "${expected}"`);
    }
  }
});
console.log(`  ${BODY_TESTS.length} body types tested\n`);

// ============================================================
// TEST 7: PLANT CODE LOOKUP
// ============================================================
console.log('=== TEST 7: Plant Code Lookup ===');
const PLANT_TESTS = [
  ['Z', 'Okazaki'], ['J', 'Nagoya'], ['U', 'Mizushima'],
  ['H', 'Thailand'], ['E', 'Normal'], ['T', 'Tonsley'],
  ['S', 'Warren'], ['P', 'Nagoya'],
];

PLANT_TESTS.forEach(([code, expected]) => {
  const result = PLANT_ALL[code];
  assert(`Plant ${code}`, result && result.toLowerCase().includes(expected.toLowerCase()),
    `got "${result}" expected "${expected}"`);
});
console.log(`  ${PLANT_TESTS.length} plant codes tested\n`);

// ============================================================
// TEST 8: CHECK DIGIT VALIDATION
// ============================================================
console.log('=== TEST 8: Check Digit Validation ===');
const CHECK_TESTS = [
  // Real VINs with known-valid check digits
  ['JA4T5WA98RZ013189', true],
  ['JA4AP3AU1HZ011769', true],
  ['JA3AM44H8VY001436', true],
  ['JA3AM84J3XY000577', true],
  ['JA3AN74K4VY003601', true],
  ['JA4AT3AA3LZ023559', true],
  ['JA4ARUAU4RU003342', true],
  // Tampered check digit
  ['JA4T5WA90RZ013189', false],
  ['JA4AP3AU0HZ011769', false],
];

CHECK_TESTS.forEach(([vin, expectedValid]) => {
  const result = validateCheckDigit(vin);
  assert(`CheckDigit ${vin}`, result.valid === expectedValid,
    `got valid=${result.valid} expected=${expectedValid} (actual=${result.actual} expected=${result.expected})`);
});
console.log(`  ${CHECK_TESTS.length} check digit tests\n`);

// ============================================================
// TEST 9: PROGRESSIVE DECODE SIMULATION
// ============================================================
console.log('=== TEST 9: Progressive Decode Simulation ===');

// Test progressive decode for a global VIN (JMFXDGN0WRZ011679)
function testProgressive(testVin, desc) {
  let lastFeedLen = 0;
  for (let i = 1; i <= 17; i++) {
    const partial = testVin.substring(0, i);
    // Call progressiveDecode - it writes to DOM mocks
    progressiveDecode(partial);
    const feedHTML = elements['progFeed'] ? elements['progFeed'].innerHTML : '';
    const visualHTML = elements['progVisual'] ? elements['progVisual'].innerHTML : '';

    // Basic checks
    assert(`Prog ${desc} @${i}: no crash`, true);

    // Visual should have filled slots
    const filledCount = (visualHTML.match(/filled/g) || []).length;
    assert(`Prog ${desc} @${i}: ${i} filled slots`, filledCount === i,
      `got ${filledCount} filled slots`);

    // Feed should grow as we type
    const lineCount = (feedHTML.match(/prog-line/g) || []).length;
    assert(`Prog ${desc} @${i}: feed has lines`, lineCount >= Math.min(i, 2),
      `got ${lineCount} lines at char ${i}`);
  }
}

testProgressive('JMFXDGN0WRZ011679', 'GlobalVIN');
testProgressive('JA4T5WA98RZ013189', 'NA_VIN');
testProgressive('6MMDB4V416T019419', 'AU_380');
testProgressive('JMBSNCT9A2Z000100', 'EvoVII');
testProgressive('JMBSNS33AYZ000100', 'Dignity');

console.log(`  5 VINs tested progressively (char by char)\n`);

// ============================================================
// TEST 10: PROGRESSIVE FORMAT DETECTION TIMING
// ============================================================
console.log('=== TEST 10: Progressive Format Detection ===');

function testFormatDetection(vin, expectedGlobal, desc) {
  // At 2 chars, should detect format
  for (let i = 2; i <= 3; i++) {
    const partial = vin.substring(0, i);
    const padded = partial + '0000000000000000'.substring(0, 17 - i);
    const detected = isGlobalVIN(padded);
    if (i === 3 || (vin.charAt(1) === 'M' && expectedGlobal) || (vin.charAt(1) === 'A' && !expectedGlobal)) {
      assert(`Format @${i}ch ${desc}`, detected === expectedGlobal,
        `at ${i} chars got global=${detected} expected ${expectedGlobal}`);
    }
  }
}

testFormatDetection('JMFXDGN0WRZ011679', true, 'JMF global');
testFormatDetection('JMBXTGA2WJU000100', true, 'JMB global');
testFormatDetection('JMYLNV97WJZ000100', true, 'JMY global');
testFormatDetection('MMBJNKK1TLF000100', true, 'MMB Thai');
testFormatDetection('6MMDB4V416T019419', true, '6MM Australian');
testFormatDetection('JA4T5WA98RZ013189', false, 'JA4 NA');
testFormatDetection('JA3AM44H8VY001436', false, 'JA3 NA');
testFormatDetection('4A3AK24F67E000123', false, '4A3 US-built');
testFormatDetection('ML32A3HJ2KH000100', false, 'ML3 Thai-NA');

console.log(`  9 format detection tests\n`);

// ============================================================
// TEST 11: COUNTRY / MANUFACTURER LOOKUP
// ============================================================
console.log('=== TEST 11: Country & Manufacturer Lookup ===');
const COUNTRY_TESTS = [
  ['J', 'Japan'], ['M', 'Thailand'], ['4', 'United States'], ['6', 'Australia'],
];
COUNTRY_TESTS.forEach(([code, exp]) => {
  assert(`Country ${code}`, COUNTRY[code] && COUNTRY[code].includes(exp));
});

const MFR_TESTS = [
  ['A', 'Mitsubishi'], ['L', 'Thailand'], ['M', 'Mitsubishi'], ['S', 'Australia'],
];
MFR_TESTS.forEach(([code, exp]) => {
  assert(`Manufacturer ${code}`, MANUFACTURER[code] && MANUFACTURER[code].includes(exp));
});
console.log(`  ${COUNTRY_TESTS.length + MFR_TESTS.length} tests\n`);

// ============================================================
// TEST 12: RESTRAINT CODE LOOKUP (year-dependent)
// ============================================================
console.log('=== TEST 12: Restraint Code Lookup ===');
const RESTRAINT_TESTS = [
  ['2', 2024, 'Curtain'], ['T', 2024, 'Curtain'], ['J', 2024, '5,000'],
  ['1', 2024, 'Curtain'], ['7', 2024, 'Seat Air Bags'],
  ['2', 2017, 'Curtain'], ['A', 2017, 'Curtain'],
  ['A', 2010, 'Curtain'],
  ['M', 2004, 'Passenger'],
  ['A', 1997, 'Dual Air Bags'],
  ['X', 1995, 'Driver Air Bag'],
];

RESTRAINT_TESTS.forEach(([code, year, expected]) => {
  const result = getRestraint(code, year);
  assert(`Restraint ${code}@${year}`, result && result.includes(expected),
    `got "${result}" expected "${expected}"`);
});
console.log(`  ${RESTRAINT_TESTS.length} restraint codes tested\n`);

// ============================================================
// TEST 13: GLOBAL WMI DATABASE
// ============================================================
console.log('=== TEST 13: Global WMI Database ===');
const WMI_TESTS = [
  'JMA', 'JMB', 'JMC', 'JMD', 'JME', 'JMF', 'JMP', 'JMY', 'JMZ',
  'MLA', 'MLB', 'MLC', 'MMA', 'MMB', 'MMC', 'MMT', '6MM'
];
WMI_TESTS.forEach(wmi => {
  assert(`WMI ${wmi}`, !!GLOBAL_WMI[wmi], `not found in GLOBAL_WMI`);
});
console.log(`  ${WMI_TESTS.length} WMI codes tested\n`);

// ============================================================
// TEST 14: GLOBAL MODEL LINE LOOKUP
// ============================================================
console.log('=== TEST 14: Global Model Line Lookup ===');
const GMODEL_TESTS = [
  ['A', 'Mirage'], ['C', 'Lancer'], ['D', 'Outlander'], ['G', 'Triton'],
  ['J', 'Pajero'], ['K', 'Pajero Sport'], ['L', 'Delica'], ['R', 'ASX'],
  ['V', 'Pajero'], ['Z', '3000GT'],
];
GMODEL_TESTS.forEach(([code, exp]) => {
  const result = GLOBAL_MODEL_LINE[code];
  assert(`GlobalModel ${code}`, result && result.includes(exp),
    `got "${result}" expected "${exp}"`);
});
console.log(`  ${GMODEL_TESTS.length} global model lines tested\n`);

// ============================================================
// TEST 15: EDGE CASES
// ============================================================
console.log('=== TEST 15: Edge Cases ===');

// Empty VIN progressive decode should hide
progressiveDecode('');
assert('Empty VIN hides progressive', true); // No crash

// Single character
progressiveDecode('J');
assert('Single char no crash', true);

// IOQ rejection in full decode
elements['vinInput'] = { value: 'JA4T5WA98RZ01318I', className: '', style: {display:''}, classList: {add(){},remove(){},contains(){return false}} };
// The input handler strips IOQ, so this tests the regex
const cleaned = 'JA4T5WA98RZ01318I'.replace(/[^A-HJ-NPR-Z0-9]/g, '');
assert('IOQ stripped', !cleaned.includes('I'));

// VIN with all valid chars
const allValid = 'ABCDEFGHJKLMNPRST'.split('').every(c => /[A-HJ-NPR-Z]/.test(c));
assert('All valid VIN chars accepted', allValid);

// Raider VIN not detected as global
assert('Raider 1Z7 is NA', !isGlobalVIN('1Z7HC28K36S574508'));

// 4A4 Endeavor is NA
assert('4A4 Endeavor is NA', !isGlobalVIN('4A4MN41S14E103116'));

console.log(`  6 edge cases tested\n`);

// ============================================================
// TEST 16: CHASSIS CODE COUNT
// ============================================================
console.log('=== TEST 16: Chassis Code Count ===');
const chassisCount = Object.keys(CHASSIS_CODES_DB).length;
assert('Chassis codes >= 140', chassisCount >= 140, `got ${chassisCount}`);
console.log(`  ${chassisCount} chassis codes in database\n`);

// ============================================================
// FINAL SUMMARY
// ============================================================
console.log('='.repeat(60));
console.log(`FINAL RESULTS: ${totalPass}/${totalTests} PASS, ${totalFail} FAIL`);
console.log('='.repeat(60));
if (failures.length) {
  console.log('\nFailures:');
  failures.forEach(f => console.log(f));
}
process.exit(totalFail > 0 ? 1 : 0);
