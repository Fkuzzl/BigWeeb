export const NUMBER_POOL = 49;
export const PICK_SIZE = 6;
export const FULL_UNIT_HKD = 10;
export const PARTIAL_UNIT_HKD = 5;
export const SAVED_ENTRY_LIMIT = 100;
export const SAVED_PICK_LIMIT = SAVED_ENTRY_LIMIT;
export const STORAGE_KEY = 'bigweeb:marksix:v2';
export const LEGACY_STORAGE_KEY = 'bigweeb:marksix:v1';

export function combination(n, k) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(k) || n < 0 || k < 0 || k > n) return 0;
  const smaller = Math.min(k, n - k);
  let result = 1;
  for (let index = 1; index <= smaller; index += 1) result = (result * (n - smaller + index)) / index;
  return result;
}

export const TOTAL_SINGLE_ENTRIES = combination(NUMBER_POOL, PICK_SIZE);

export function secureRandomInt(maxExclusive, getValues = (array) => crypto.getRandomValues(array)) {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 0x100000000) throw new RangeError('Invalid random integer range');
  const range = 0x100000000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const values = new Uint32Array(1);
  do getValues(values); while (values[0] >= limit);
  return values[0] % maxExclusive;
}

export function sampleUnique(count, randomInt = secureRandomInt, available = null) {
  const pool = available ? [...available] : Array.from({length: NUMBER_POOL}, (_, index) => index + 1);
  if (!Number.isSafeInteger(count) || count < 0 || count > pool.length) throw new RangeError('Invalid sample size');
  for (let index = 0; index < count; index += 1) {
    const swapIndex = index + randomInt(pool.length - index);
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }
  return pool.slice(0, count);
}

export function normalizeNumbers(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((number) => Number.isSafeInteger(number) && number >= 1 && number <= NUMBER_POOL))].sort((a, b) => a - b);
}

export function fillRandomNumbers(existing, targetCount, excluded = [], randomInt = secureRandomInt) {
  const selected = normalizeNumbers(existing);
  const excludedNumbers = normalizeNumbers(excluded);
  const blocked = new Set([...selected, ...excludedNumbers]);
  if (!Number.isSafeInteger(targetCount) || targetCount < selected.length || targetCount > NUMBER_POOL - excludedNumbers.length) throw new RangeError('Invalid target count');
  const available = Array.from({length: NUMBER_POOL}, (_, index) => index + 1).filter((number) => !blocked.has(number));
  return [...selected, ...sampleUnique(targetCount - selected.length, randomInt, available)].sort((left, right) => left - right);
}

export function createQuickPick(randomInt = secureRandomInt) {
  return sampleUnique(PICK_SIZE, randomInt).sort((left, right) => left - right);
}

export function createQuickPicks(count, randomInt = secureRandomInt) {
  if (![1, 5, 10].includes(count)) throw new RangeError('Quick Pick count must be 1, 5, or 10');
  return Array.from({length: count}, () => createQuickPick(randomInt));
}

export function createRandomEntry(type, {selectionCount = 7, bankerCount = 1, legCount = 6, unitStakeHkd = FULL_UNIT_HKD} = {}, randomInt = secureRandomInt) {
  if (type === 'single') return {type, selections: createQuickPick(randomInt), bankers: [], legs: [], unitStakeHkd: FULL_UNIT_HKD};
  if (type === 'multiple') {
    if (!Number.isSafeInteger(selectionCount) || selectionCount < 7 || selectionCount > NUMBER_POOL) throw new RangeError('Multiple selections must be between 7 and 49');
    return {type, selections: sampleUnique(selectionCount, randomInt).sort((a, b) => a - b), bankers: [], legs: [], unitStakeHkd};
  }
  if (type === 'banker') {
    if (!Number.isSafeInteger(bankerCount) || bankerCount < 1 || bankerCount > 5) throw new RangeError('Banker count must be between 1 and 5');
    if (!Number.isSafeInteger(legCount) || legCount < 7 - bankerCount || legCount > NUMBER_POOL - bankerCount) throw new RangeError('Invalid leg count');
    const numbers = sampleUnique(bankerCount + legCount, randomInt);
    return {type, selections: [], bankers: numbers.slice(0, bankerCount).sort((a, b) => a - b), legs: numbers.slice(bankerCount).sort((a, b) => a - b), unitStakeHkd};
  }
  throw new TypeError('Unknown entry type');
}

export function createSimulatedDraw(randomInt = secureRandomInt) {
  const selected = sampleUnique(PICK_SIZE + 1, randomInt);
  return {mainNumbers: selected.slice(0, PICK_SIZE).sort((a, b) => a - b), extraNumber: selected[PICK_SIZE]};
}

export function isValidPick(numbers) {
  return isCanonicalNumberList(numbers) && numbers.length === PICK_SIZE;
}

function isCanonicalNumberList(numbers) {
  return Array.isArray(numbers) && normalizeNumbers(numbers).length === numbers.length;
}

export function isValidEntry(entry) {
  if (!entry || !['single', 'multiple', 'banker'].includes(entry.type)) return false;
  if (![FULL_UNIT_HKD, PARTIAL_UNIT_HKD].includes(entry.unitStakeHkd)) return false;
  const selections = normalizeNumbers(entry.selections);
  const bankers = normalizeNumbers(entry.bankers);
  const legs = normalizeNumbers(entry.legs);
  if (!isCanonicalNumberList(entry.selections) || !isCanonicalNumberList(entry.bankers) || !isCanonicalNumberList(entry.legs)) return false;
  if (entry.type === 'single') return entry.unitStakeHkd === FULL_UNIT_HKD && selections.length === PICK_SIZE && bankers.length === 0 && legs.length === 0;
  if (entry.type === 'multiple') return selections.length >= 7 && selections.length <= NUMBER_POOL && bankers.length === 0 && legs.length === 0;
  return bankers.length >= 1 && bankers.length <= 5 && legs.length >= 7 - bankers.length && legs.length <= NUMBER_POOL - bankers.length && !bankers.some((number) => legs.includes(number)) && selections.length === 0;
}

export function entryLineCount(entry) {
  if (!isValidEntry(entry)) return 0;
  if (entry.type === 'single') return 1;
  if (entry.type === 'multiple') return combination(entry.selections.length, PICK_SIZE);
  return combination(entry.legs.length, PICK_SIZE - entry.bankers.length);
}

export function entryCostHkd(entry) {
  return entryLineCount(entry) * (entry?.unitStakeHkd || 0);
}

export function firstPrizeCoverage(entry) {
  const lines = entryLineCount(entry);
  return {lines, total: TOTAL_SINGLE_ENTRIES, probability: lines / TOTAL_SINGLE_ENTRIES, oneIn: lines ? TOTAL_SINGLE_ENTRIES / lines : null};
}

export function jackpotIllustration(entry, estimatedFirstPrizeHkd) {
  const costHkd = entryCostHkd(entry);
  if (!costHkd || !Number.isSafeInteger(estimatedFirstPrizeHkd) || estimatedFirstPrizeHkd < 0) return null;
  const grossPayoutHkd = estimatedFirstPrizeHkd * (entry.unitStakeHkd / FULL_UNIT_HKD);
  const netHkd = grossPayoutHkd - costHkd;
  return {grossPayoutHkd, costHkd, netHkd, gainPercent: (netHkd / costHkd) * 100};
}

export function formatPick(numbers) {
  return normalizeNumbers(numbers).map((number) => String(number).padStart(2, '0')).join(' ');
}

export function entrySignature(entry) {
  if (!isValidEntry(entry)) return '';
  return [entry.type, entry.unitStakeHkd, formatPick(entry.selections), formatPick(entry.bankers), formatPick(entry.legs), entry.drawId || 'unassigned'].join('|');
}

const prizeTargets = [
  {division: 1, main: 6, extra: 0}, {division: 2, main: 5, extra: 1}, {division: 3, main: 5, extra: 0},
  {division: 4, main: 4, extra: 1}, {division: 5, main: 4, extra: 0}, {division: 6, main: 3, extra: 1}, {division: 7, main: 3, extra: 0},
];

function outcomeCounts(numbers, result) {
  const main = new Set(result.mainNumbers);
  return {main: numbers.filter((number) => main.has(number)).length, extra: numbers.includes(result.extraNumber) ? 1 : 0, other: numbers.filter((number) => !main.has(number) && number !== result.extraNumber).length};
}

function waysForTarget(pool, picks, target) {
  const other = picks - target.main - target.extra;
  return combination(pool.main, target.main) * combination(pool.extra, target.extra) * combination(pool.other, other);
}

export function classifyEntry(entry, result) {
  if (!isValidEntry(entry) || !isValidPick(result?.mainNumbers) || !Number.isSafeInteger(result.extraNumber) || result.extraNumber < 1 || result.extraNumber > NUMBER_POOL || result.mainNumbers.includes(result.extraNumber)) throw new TypeError('A valid entry and result are required');
  let counts;
  if (entry.type === 'banker') {
    const bankerPool = outcomeCounts(entry.bankers, result);
    const legPool = outcomeCounts(entry.legs, result);
    const legPicks = PICK_SIZE - entry.bankers.length;
    counts = prizeTargets.map((target) => {
      const requiredMain = target.main - bankerPool.main;
      const requiredExtra = target.extra - bankerPool.extra;
      const requiredOther = legPicks - requiredMain - requiredExtra;
      const count = requiredMain < 0 || requiredExtra < 0 || requiredOther < 0 ? 0 : combination(legPool.main, requiredMain) * combination(legPool.extra, requiredExtra) * combination(legPool.other, requiredOther);
      return {division: target.division, count};
    });
  } else {
    const pool = outcomeCounts(entry.selections, result);
    counts = prizeTargets.map((target) => ({division: target.division, count: waysForTarget(pool, PICK_SIZE, target)}));
  }
  const stakeFraction = entry.unitStakeHkd / FULL_UNIT_HKD;
  const divisions = counts.map(({division, count}) => {
    const dividendHkd = result.prizeDivisions?.find((prize) => prize.division === division)?.dividendHkd ?? null;
    return {division, count, dividendHkd, grossHkd: count === 0 ? 0 : dividendHkd === null ? null : count * dividendHkd * stakeFraction};
  });
  const known = divisions.every((division) => division.grossHkd !== null);
  const grossDividendHkd = known ? divisions.reduce((total, division) => total + division.grossHkd, 0) : null;
  const costHkd = entryCostHkd(entry);
  const netHkd = grossDividendHkd === null ? null : grossDividendHkd - costHkd;
  return {divisions, grossDividendHkd, costHkd, netHkd, gainPercent: netHkd === null || !costHkd ? null : (netHkd / costHkd) * 100};
}

export function classifyPick(numbers, result) {
  const entry = {type: 'single', selections: normalizeNumbers(numbers), bankers: [], legs: [], unitStakeHkd: FULL_UNIT_HKD};
  const settled = classifyEntry(entry, result);
  const winning = settled.divisions.find((division) => division.count > 0);
  const main = new Set(result.mainNumbers);
  return {division: winning?.division || null, mainMatches: numbers.filter((number) => main.has(number)).length, extraMatched: numbers.includes(result.extraNumber), dividendHkd: winning?.dividendHkd ?? null};
}

function cleanLabel(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 50) : '';
}

function cleanText(value, maximum = 80) {
  return typeof value === 'string' && value.length <= maximum ? value : null;
}

export function createSavedEntry(entry, {id = crypto.randomUUID(), label = '', createdAt = new Date().toISOString(), drawId = null, drawNumber = null, drawDate = null} = {}) {
  if (!isValidEntry(entry)) throw new TypeError('Cannot save an invalid entry');
  return {id, type: entry.type, unitStakeHkd: entry.unitStakeHkd, selections: normalizeNumbers(entry.selections), bankers: normalizeNumbers(entry.bankers), legs: normalizeNumbers(entry.legs), label: cleanLabel(label), createdAt, drawId, drawNumber, drawDate};
}

export function createSavedPick(numbers, options = {}) {
  return createSavedEntry({type: 'single', selections: numbers, bankers: [], legs: [], unitStakeHkd: FULL_UNIT_HKD}, options);
}

function normalizeSavedEntry(value) {
  if (!value || typeof value !== 'object' || typeof value.id !== 'string' || value.id.length > 80) return null;
  const createdAt = typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt)) ? value.createdAt : null;
  const entry = {type: value.type, unitStakeHkd: value.unitStakeHkd, selections: Array.isArray(value.selections) ? value.selections : [], bankers: Array.isArray(value.bankers) ? value.bankers : [], legs: Array.isArray(value.legs) ? value.legs : []};
  if (!createdAt || !isValidEntry(entry)) return null;
  return createSavedEntry(entry, {id: value.id, label: value.label, createdAt, drawId: cleanText(value.drawId), drawNumber: cleanText(value.drawNumber), drawDate: cleanText(value.drawDate)});
}

function parseJson(raw) {
  if (typeof raw !== 'string') return raw;
  try { return JSON.parse(raw); } catch { return null; }
}

function migrateLegacy(value) {
  const numbers = normalizeNumbers(value?.numbers);
  if (!value || typeof value.id !== 'string' || !isValidPick(numbers) || typeof value.createdAt !== 'string' || Number.isNaN(Date.parse(value.createdAt))) return null;
  return createSavedPick(numbers, {id: value.id, label: value.label, createdAt: value.createdAt});
}

export function normalizeStoredState(raw, legacyRaw = null) {
  const parsed = parseJson(raw);
  const legacy = parsed?.version === 1 ? parsed : parseJson(legacyRaw);
  const language = parsed?.language === 'zh' || parsed?.language === 'en' ? parsed.language : legacy?.language === 'zh' || legacy?.language === 'en' ? legacy.language : null;
  let input = [];
  let migratedCount = 0;
  if (parsed?.version === 2 && Array.isArray(parsed.savedEntries)) input = parsed.savedEntries.map(normalizeSavedEntry);
  else if (legacy?.version === 1 && Array.isArray(legacy.savedPicks)) {
    input = legacy.savedPicks.map(migrateLegacy);
    migratedCount = input.filter(Boolean).length;
  }
  const savedEntries = input.filter(Boolean).slice(0, SAVED_ENTRY_LIMIT);
  return {version: 2, language, savedEntries, invalidCount: input.length - savedEntries.length, migratedCount};
}
