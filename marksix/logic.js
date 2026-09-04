export const NUMBER_POOL = 49;
export const PICK_SIZE = 6;
export const SAVED_PICK_LIMIT = 100;
export const STORAGE_KEY = 'bigweeb:marksix:v1';

export function secureRandomInt(maxExclusive, getValues = (array) => crypto.getRandomValues(array)) {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 0x100000000) throw new RangeError('Invalid random integer range');
  const range = 0x100000000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const values = new Uint32Array(1);
  do getValues(values); while (values[0] >= limit);
  return values[0] % maxExclusive;
}

export function sampleUnique(count, randomInt = secureRandomInt) {
  if (!Number.isSafeInteger(count) || count < 1 || count > NUMBER_POOL) throw new RangeError('Invalid sample size');
  const pool = Array.from({length: NUMBER_POOL}, (_, index) => index + 1);
  for (let index = 0; index < count; index += 1) {
    const swapIndex = index + randomInt(NUMBER_POOL - index);
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }
  return pool.slice(0, count);
}

export function createQuickPick(randomInt = secureRandomInt) {
  return sampleUnique(PICK_SIZE, randomInt).sort((left, right) => left - right);
}

export function createQuickPicks(count, randomInt = secureRandomInt) {
  if (![1, 5, 10].includes(count)) throw new RangeError('Quick Pick count must be 1, 5, or 10');
  return Array.from({length: count}, () => createQuickPick(randomInt));
}

export function createSimulatedDraw(randomInt = secureRandomInt) {
  const selected = sampleUnique(PICK_SIZE + 1, randomInt);
  return {
    mainNumbers: selected.slice(0, PICK_SIZE).sort((left, right) => left - right),
    extraNumber: selected[PICK_SIZE],
  };
}

export function isValidPick(numbers) {
  return Array.isArray(numbers)
    && numbers.length === PICK_SIZE
    && numbers.every((number) => Number.isSafeInteger(number) && number >= 1 && number <= NUMBER_POOL)
    && new Set(numbers).size === PICK_SIZE;
}

export function formatPick(numbers) {
  return numbers.map((number) => String(number).padStart(2, '0')).join(' ');
}

export function classifyPick(numbers, result) {
  if (!isValidPick(numbers) || !isValidPick(result?.mainNumbers)) throw new TypeError('A valid pick and result are required');
  if (!Number.isSafeInteger(result.extraNumber) || result.extraNumber < 1 || result.extraNumber > NUMBER_POOL || result.mainNumbers.includes(result.extraNumber)) throw new TypeError('A valid extra number is required');
  const main = new Set(result.mainNumbers);
  const mainMatches = numbers.filter((number) => main.has(number)).length;
  const extraMatched = numbers.includes(result.extraNumber);
  let division = null;
  if (mainMatches === 6) division = 1;
  else if (mainMatches === 5 && extraMatched) division = 2;
  else if (mainMatches === 5) division = 3;
  else if (mainMatches === 4 && extraMatched) division = 4;
  else if (mainMatches === 4) division = 5;
  else if (mainMatches === 3 && extraMatched) division = 6;
  else if (mainMatches === 3) division = 7;
  const prize = division ? result.prizeDivisions?.find((entry) => entry.division === division) : null;
  return {division, mainMatches, extraMatched, dividendHkd: prize?.dividendHkd ?? null};
}

function cleanLabel(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 50) : '';
}

function normalizeSavedPick(value) {
  if (!value || typeof value !== 'object' || typeof value.id !== 'string' || value.id.length > 80 || !isValidPick(value.numbers)) return null;
  const createdAt = typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt)) ? value.createdAt : null;
  if (!createdAt) return null;
  return {id: value.id, numbers: [...value.numbers].sort((left, right) => left - right), label: cleanLabel(value.label), createdAt};
}

export function normalizeStoredState(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
  }
  const language = parsed?.language === 'zh' || parsed?.language === 'en' ? parsed.language : null;
  const input = parsed?.version === 1 && Array.isArray(parsed.savedPicks) ? parsed.savedPicks : [];
  const savedPicks = input.map(normalizeSavedPick).filter(Boolean).slice(0, SAVED_PICK_LIMIT);
  return {version: 1, language, savedPicks, invalidCount: input.length - savedPicks.length};
}

export function createSavedPick(numbers, {id = crypto.randomUUID(), label = '', createdAt = new Date().toISOString()} = {}) {
  if (!isValidPick(numbers)) throw new TypeError('Cannot save an invalid pick');
  return {id, numbers: [...numbers].sort((left, right) => left - right), label: cleanLabel(label), createdAt};
}
