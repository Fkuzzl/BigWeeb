import {
  SAVED_PICK_LIMIT,
  STORAGE_KEY,
  createQuickPicks,
  createSavedPick,
  createSimulatedDraw,
  formatPick,
  normalizeStoredState,
} from './logic.js';

const copy = {
  en: {
    portfolio: 'Portfolio', eyebrow: 'Six numbers. One wildly richer daydream.', title: 'Pick six. Rehearse your rich era.', intro: 'Choose a line, briefly plan the yacht, then wait for the next official draw. Pure chance, zero prophecy.',
    disclaimer: 'Independent information and entertainment tool. Not affiliated with HKJC and not a prediction service.', loadingOfficial: 'Loading official draw information…',
    officialInformation: 'Official information', officialSource: 'HKJC source ↗', nextDraw: 'Next draw', latestResult: 'Latest result', prizeDividends: 'Prize dividends',
    singleEntry: 'Ticket entry', sixNumbersOnly: 'Six numbers — no extra', quickPickTitle: 'Build a six-number entry.', quickPickCopy: 'Choose six numbers manually, or use Quick Pick to create 1, 5, or 10 ticket lines you can save for the next draw.',
    selected: 'Selected', clear: 'Clear', saveSelection: 'Save selection', generate: 'Quick Pick · ticket lines', oneLine: '1 line', fiveLines: '5 lines', tenLines: '10 lines', quickPickAria: 'Quick Pick six-number ticket entries', selectSix: 'Select six numbers for one ticket entry', quickPickReveal: 'Quick Pick reveal', quickPickRolling: 'Rolling six numbers…', quickPickReady: 'Generated {count} ticket line(s).', saveAll: 'Save all', copyAll: 'Copy all', save: 'Save', copy: 'Copy',
    browserStorage: 'Browser storage', savedTitle: 'Picks for the next draw.', savedCopy: 'Save your six-number ideas here before the next official draw. They stay in this browser only.',
    officialHistory: 'Official history', recentTen: 'Recent ten', historyTitle: 'Recent results.', historyCopy: 'Completed draws are shown here for reference.', entertainmentMode: 'Entertainment mode', notTicket: 'Not a ticket entry',
    simulatorTitle: 'Simulate a seven-ball result.', simulatorCopy: 'Unlike Quick Pick, this draws six main numbers plus one extra number and cannot be saved as a ticket entry. It does not reproduce certified HKJC equipment or predict a result.',
    runDraw: 'Run draw', clearHistory: 'Clear history', responsible: 'For adults 18 or above. Generated combinations do not improve the odds of winning. If gambling stops being enjoyable, stop and seek support.', backHome: 'Back to archive →',
    drawDate: 'Draw date', closes: 'Closes', turnover: 'Turnover', jackpot: 'Jackpot', estimatedFirst: 'Estimated 1st Division', unitStake: 'Unit stake', extra: 'Extra', division: 'Division', dividend: 'Dividend', winningUnits: 'Winning units',
    freshData: 'Official data updated {time}.', staleData: 'Showing cached official data from {time}; HKJC is temporarily unavailable.', partialData: 'Some official information is temporarily unavailable. Available data was updated {time}.', unavailableData: 'Official information is unavailable. Number generation still works.',
    noNextDraw: 'No upcoming draw is currently available.', noLatestResult: 'No completed result is currently available.', noResults: 'No recent official results are available.', noSaved: 'No saved picks yet.', noSimulation: 'Run the simulator to create a session history.',
    selectNumber: 'Select number {number}', pickSaved: 'Pick saved on this browser.', pickExists: 'That line is already saved.', storageFull: 'The 100-pick browser limit has been reached.', storageProblem: 'Browser storage is unavailable; the current page still works.', invalidStored: '{count} invalid saved record(s) were ignored.', copied: 'Copied to the clipboard.', copyFailed: 'Clipboard access is unavailable.', savedMany: 'Saved {count} new pick(s).',
    pickLabel: 'Pick label', unnamedPick: 'Untitled pick', delete: 'Delete', noPrize: 'No prize', mainMatches: '{count} main number(s)', extraMatch: 'plus extra', officialCheck: 'Informational check only; the official ticket and result control payment.',
    drawing: 'Drawing…', drawComplete: 'Simulated draw complete.', simulatorCleared: 'Simulator history cleared.', ticketNumber: 'Ticket number', mainNumber: 'Main number', extraNumber: 'Extra number',
  },
  zh: {
    portfolio: '作品集', eyebrow: '六個波，一個發達夢。', title: '揀六個號碼，發個達夢先。', intro: '揀一注，諗定中咗先去邊度玩，再等正式攪珠開估。純粹靠彩數，唔係預測。',
    disclaimer: '獨立資訊及娛樂工具，同香港賽馬會冇關係，亦唔會預測攪珠結果。', loadingOfficial: '更新緊最新攪珠資料…',
    officialInformation: '馬會攪珠資料', officialSource: '去馬會睇正式結果 ↗', nextDraw: '下期攪珠', latestResult: '最新攪珠結果', prizeDividends: '派彩詳情',
    singleEntry: '投注注項', sixNumbersOnly: '六個號碼，冇特別號', quickPickTitle: '整一注六個號碼。', quickPickCopy: '你可以自己揀六個號碼，或者用「隨機注項」一次過整 1、5 或 10 注，再儲低等開獎。',
    selected: '已揀', clear: '清除', saveSelection: '儲存呢注', generate: '隨機注項 · 每注六個號碼', oneLine: '1 注', fiveLines: '5 注', tenLines: '10 注', quickPickAria: '隨機產生六個號碼嘅投注注項', selectSix: '揀六個號碼組成一注', quickPickReveal: '隨機出號', quickPickRolling: '六個波轉緊…', quickPickReady: '已經整好 {count} 注。', saveAll: '全部儲存', copyAll: '複製晒', save: '儲存', copy: '複製',
    browserStorage: '瀏覽器內儲存', savedTitle: '下期心水注項。', savedCopy: '正式攪珠前，將你嘅六個心水號碼儲喺呢度；注項只會留喺呢個瀏覽器。',
    officialHistory: '正式攪珠紀錄', recentTen: '近十期', historyTitle: '睇返近期攪珠結果。', historyCopy: '已完成嘅攪珠結果會留喺呢度畀你參考。', entertainmentMode: '純娛樂', notTicket: '唔係投注彩票',
    simulatorTitle: '模擬一次七球結果。', simulatorCopy: '同「隨機注項」唔同，呢度會攪出六個正選號碼，再加一個特別號碼，而且唔可以當注項儲存。純粹過下手癮，唔代表馬會正式攪珠，亦唔會預測結果。',
    runDraw: '即刻攪珠', clearHistory: '清晒紀錄', responsible: '只限18歲或以上。隨機號碼唔會增加中獎機會。博彩應該只係娛樂；唔再好玩，就要停一停同搵人幫手。', backHome: '返去作品集 →',
    drawDate: '攪珠日期', closes: '截止時間', turnover: '投注額', jackpot: '多寶', estimatedFirst: '估計頭獎基金', unitStake: '每注金額', extra: '特別', division: '獎項', dividend: '每注派彩', winningUnits: '中獎注數',
    freshData: '資料更新至 {time}。', staleData: '暫時連唔到馬會，依家顯示 {time} 嘅快取資料。', partialData: '有部分資料暫時攞唔到；現有資料更新至 {time}。', unavailableData: '暫時攞唔到正式攪珠資料，不過仍然可以照樣隨機出號。',
    noNextDraw: '暫時未有下期攪珠資料。', noLatestResult: '暫時未有最新攪珠結果。', noResults: '暫時未有近期攪珠結果。', noSaved: '仲未儲存任何注項。', noSimulation: '撳「即刻攪珠」試玩一次。',
    selectNumber: '揀 {number} 號', pickSaved: '呢注已經儲存喺瀏覽器。', pickExists: '呢注已經儲存咗。', storageFull: '呢個瀏覽器最多只可以儲存 100 注。', storageProblem: '瀏覽器儲存功能用唔到，不過你仍然可以繼續揀號碼。', invalidStored: '有 {count} 項舊紀錄格式唔啱，已經略過。', copied: '已經複製。', copyFailed: '剪貼簿暫時用唔到。', savedMany: '已經儲存 {count} 注。',
    pickLabel: '注項名稱', unnamedPick: '未命名注項', delete: '刪除', noPrize: '未中獎', mainMatches: '中 {count} 個正選號碼', extraMatch: '加中特別號', officialCheck: '對獎只供參考；派彩一律以實體彩票同馬會正式結果為準。',
    drawing: '攪緊珠…', drawComplete: '攪珠完成。', simulatorCleared: '模擬紀錄已經清晒。', ticketNumber: '注項號碼', mainNumber: '正選號碼', extraNumber: '特別號碼',
  },
};

const elements = Object.fromEntries([
  'api-status', 'next-title', 'next-event', 'next-details', 'latest-title', 'latest-balls', 'prize-table', 'number-grid', 'selected-count', 'clear-selection', 'save-manual', 'quick-pick-stage', 'quick-pick-balls', 'candidate-actions', 'candidate-list', 'save-all', 'copy-all', 'picker-status', 'saved-count', 'selected-result-label', 'saved-list', 'storage-status', 'official-history', 'run-simulator', 'clear-simulator', 'simulator-balls', 'simulator-status', 'simulator-history',
].map((id) => [id, document.getElementById(id)]));

function restoreState() {
  try {
    return {...normalizeStoredState(localStorage.getItem(STORAGE_KEY)), storageUnavailable: false};
  } catch {
    return {...normalizeStoredState(null), storageUnavailable: true};
  }
}

const restored = restoreState();
const state = {
  language: restored.language || (navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'),
  selected: new Set(), candidates: [], savedPicks: restored.savedPicks, api: null,
  simulatorHistory: [], simulatorTimer: null, simulatorRunning: false,
  quickPickDisplay: null, quickPickTimer: null, quickPickRunning: false,
  storageUnavailable: restored.storageUnavailable, invalidStoredCount: restored.invalidCount,
};

function t(key, replacements = {}) {
  let text = copy[state.language][key] || copy.en[key] || key;
  for (const [name, value] of Object.entries(replacements)) text = text.replace(`{${name}}`, String(value));
  return text;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (character) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[character]));
}

function money(value) {
  return Number.isSafeInteger(value) ? new Intl.NumberFormat(state.language === 'zh' ? 'zh-HK' : 'en-HK', {style: 'currency', currency: 'HKD', maximumFractionDigits: 0}).format(value) : '—';
}

function dateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '—';
  return new Intl.DateTimeFormat(state.language === 'zh' ? 'zh-HK' : 'en-HK', {dateStyle: 'medium', timeZone: 'Asia/Hong_Kong'}).format(new Date(`${value}T12:00:00Z`));
}

function timeLabel(value) {
  if (!value || Number.isNaN(Date.parse(value))) return '—';
  return new Intl.DateTimeFormat(state.language === 'zh' ? 'zh-HK' : 'en-HK', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Hong_Kong'}).format(new Date(value));
}

function ballMarkup(numbers, extraNumber = null) {
  const main = numbers.map((number) => `<span class="ball"><img src="balls/ball${number}.svg" alt="${escapeHtml(t('mainNumber'))} ${number}"></span>`).join('');
  if (!Number.isSafeInteger(extraNumber)) return main;
  return `${main}<span class="extra-separator" aria-hidden="true"></span><span class="extra-wrap"><span class="extra-label">${escapeHtml(t('extra'))}</span><span class="ball"><img src="balls/ball${extraNumber}.svg" alt="${escapeHtml(t('extraNumber'))} ${extraNumber}"></span></span>`;
}

function ticketBallMarkup(numbers) {
  return numbers.map((number) => `<span class="ball pick-ball"><img src="balls/ball${number}.svg" alt="${escapeHtml(t('ticketNumber'))} ${number}"></span>`).join('');
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({version: 1, language: state.language, savedPicks: state.savedPicks}));
    state.storageUnavailable = false;
    return true;
  } catch {
    state.storageUnavailable = true;
    elements['storage-status'].textContent = t('storageProblem');
    return false;
  }
}

function applyLanguage() {
  document.documentElement.lang = state.language === 'zh' ? 'zh-HK' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nLabel)); });
  document.querySelectorAll('[data-language]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.language === state.language)));
  renderNumberGrid(); renderOfficial(); renderQuickPickStage(); renderCandidates(); renderSaved(); renderSimulator(); persist();
  elements['picker-status'].textContent = '';
  elements['simulator-status'].textContent = '';
  if (state.storageUnavailable) elements['storage-status'].textContent = t('storageProblem');
  else if (state.invalidStoredCount) elements['storage-status'].textContent = t('invalidStored', {count: state.invalidStoredCount});
  else elements['storage-status'].textContent = '';
}

function renderNumberGrid() {
  const redNumbers = new Set([1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46]);
  const blueNumbers = new Set([3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48]);
  elements['number-grid'].innerHTML = Array.from({length: 49}, (_, index) => {
    const number = index + 1;
    const pressed = state.selected.has(number);
    const disabled = state.selected.size >= 6 && !pressed;
    const color = redNumbers.has(number) ? 'red' : blueNumbers.has(number) ? 'blue' : 'green';
    return `<button type="button" class="number-choice number-choice-${color}" data-number="${number}" aria-label="${escapeHtml(t('selectNumber', {number}))}" aria-pressed="${pressed}" ${disabled ? 'disabled' : ''}>${String(number).padStart(2, '0')}</button>`;
  }).join('');
  elements['selected-count'].textContent = state.selected.size;
  elements['save-manual'].disabled = state.selected.size !== 6;
}

function detailsMarkup(rows) {
  return rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');
}

function renderOfficial() {
  const data = state.api;
  const next = data?.nextDraw;
  const latest = data?.latestResult;
  elements['next-title'].textContent = next?.number || t('noNextDraw');
  elements['next-event'].textContent = next ? next.eventName?.[state.language] || next.eventName?.en || (state.language === 'zh' ? '六合彩' : 'Mark Six') : '';
  elements['next-details'].innerHTML = next ? detailsMarkup([
    [t('drawDate'), dateLabel(next.drawDate)], [t('closes'), timeLabel(next.closeAt)], [t('turnover'), money(next.turnoverHkd)],
    [t('jackpot'), money(next.jackpotHkd)], [t('estimatedFirst'), money(next.estimatedFirstPrizeHkd)], [t('unitStake'), money(next.unitStakeHkd)],
  ]) : '';
  elements['latest-title'].textContent = latest ? `${latest.number} · ${dateLabel(latest.drawDate)}` : t('noLatestResult');
  elements['latest-balls'].innerHTML = latest ? ballMarkup(latest.mainNumbers, latest.extraNumber) : '';
  elements['prize-table'].innerHTML = latest?.prizeDivisions?.length ? `<table class="prize-table"><thead><tr><th>${escapeHtml(t('division'))}</th><th>${escapeHtml(t('winningUnits'))}</th><th>${escapeHtml(t('dividend'))}</th></tr></thead><tbody>${latest.prizeDivisions.map((prize) => `<tr><td>${prize.division}</td><td>${prize.winningUnits ?? '—'}</td><td>${escapeHtml(money(prize.dividendHkd))}</td></tr>`).join('')}</tbody></table>` : `<p class="inline-status">—</p>`;
  renderHistory(); renderSaved();
}

function setApiNotice() {
  const element = elements['api-status'];
  element.setAttribute('aria-busy', 'false');
  if (!state.api) { element.dataset.state = 'error'; element.textContent = t('unavailableData'); return; }
  const key = state.api.freshness === 'stale' ? 'staleData' : state.api.completeness === 'partial' ? 'partialData' : 'freshData';
  element.dataset.state = state.api.freshness === 'stale' ? 'stale' : state.api.completeness === 'partial' ? 'partial' : 'fresh';
  element.textContent = t(key, {time: timeLabel(state.api.fetchedAt)});
}

async function loadOfficial() {
  elements['api-status'].setAttribute('aria-busy', 'true');
  try {
    const response = await fetch('/api/marksix', {headers: {Accept: 'application/json'}, cache: 'no-store'});
    const payload = await response.json();
    if (!response.ok || !payload.available) throw new Error('Unavailable');
    state.api = payload;
    renderOfficial();
  } catch {
    if (!state.api) renderOfficial();
  }
  setApiNotice();
}

function renderCandidates() {
  elements['candidate-actions'].hidden = state.candidates.length === 0 || state.quickPickRunning;
  elements['candidate-list'].innerHTML = state.candidates.map((numbers, index) => `<div class="pick-row"><span class="pick-index">${String(index + 1).padStart(2, '0')}</span><span class="result-balls ticket-balls">${ticketBallMarkup(numbers)}</span><span class="row-actions"><button type="button" class="small-button" data-candidate-action="save" data-index="${index}">${escapeHtml(t('save'))}</button><button type="button" class="small-button" data-candidate-action="copy" data-index="${index}">${escapeHtml(t('copy'))}</button></span></div>`).join('');
}

function renderQuickPickStage(current = state.quickPickDisplay) {
  elements['quick-pick-stage'].hidden = !current;
  elements['quick-pick-balls'].innerHTML = current ? ticketBallMarkup(current) : '';
  document.querySelectorAll('[data-count]').forEach((button) => { button.disabled = state.quickPickRunning; });
}

function runQuickPick(count) {
  if (state.quickPickRunning) return;
  state.quickPickRunning = true;
  state.candidates = [];
  state.quickPickDisplay = createQuickPicks(1)[0];
  renderCandidates(); renderQuickPickStage();
  elements['picker-status'].textContent = t('quickPickRolling');
  const finish = () => {
    if (state.quickPickTimer) window.clearInterval(state.quickPickTimer);
    state.candidates = createQuickPicks(count);
    state.quickPickDisplay = state.candidates[0];
    state.quickPickRunning = false;
    state.quickPickTimer = null;
    renderQuickPickStage(); renderCandidates();
    elements['picker-status'].textContent = t('quickPickReady', {count});
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
  state.quickPickTimer = window.setInterval(() => { state.quickPickDisplay = createQuickPicks(1)[0]; renderQuickPickStage(); }, 72);
  window.setTimeout(finish, 1150);
}

function makeId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const values = new Uint32Array(4); crypto.getRandomValues(values); return [...values].map((value) => value.toString(16).padStart(8, '0')).join('-');
}

function saveNumbers(numbers, silent = false) {
  const key = formatPick(numbers);
  if (state.savedPicks.some((pick) => formatPick(pick.numbers) === key)) { if (!silent) elements['picker-status'].textContent = t('pickExists'); return false; }
  if (state.savedPicks.length >= SAVED_PICK_LIMIT) { if (!silent) elements['picker-status'].textContent = t('storageFull'); return false; }
  state.savedPicks.unshift(createSavedPick(numbers, {id: makeId()}));
  persist(); renderSaved();
  if (!silent) elements['picker-status'].textContent = t('pickSaved');
  return true;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); elements['picker-status'].textContent = t('copied'); }
  catch { elements['picker-status'].textContent = t('copyFailed'); }
}

function renderSaved() {
  const next = state.api?.nextDraw || null;
  elements['saved-count'].textContent = `${state.savedPicks.length} / ${SAVED_PICK_LIMIT}`;
  elements['selected-result-label'].textContent = next ? `${t('nextDraw')} · ${next.number}` : t('noNextDraw');
  if (!state.savedPicks.length) { elements['saved-list'].innerHTML = `<div class="empty-panel">${escapeHtml(t('noSaved'))}</div>`; return; }
  elements['saved-list'].innerHTML = state.savedPicks.map((pick, index) => `<article class="saved-row" data-pick-id="${escapeHtml(pick.id)}"><div class="saved-main"><input class="saved-label" data-label-id="${escapeHtml(pick.id)}" aria-label="${escapeHtml(t('pickLabel'))}" maxlength="50" value="${escapeHtml(pick.label)}" placeholder="${escapeHtml(t('unnamedPick'))}"><span class="result-balls ticket-balls">${ticketBallMarkup(pick.numbers)}</span></div><span class="row-actions"><button type="button" class="small-button" data-saved-action="copy" data-index="${index}">${escapeHtml(t('copy'))}</button><button type="button" class="small-button" data-saved-action="delete" data-index="${index}">${escapeHtml(t('delete'))}</button></span></article>`).join('');
}

function renderHistory() {
  const results = state.api?.recentResults || [];
  elements['official-history'].innerHTML = results.length ? results.map((result) => `<article class="history-row"><span class="history-heading"><strong>${escapeHtml(result.number)}</strong><span>${escapeHtml(dateLabel(result.drawDate))}</span></span><span class="result-balls">${ballMarkup(result.mainNumbers, result.extraNumber)}</span></article>`).join('') : `<div class="empty-panel">${escapeHtml(t('noResults'))}</div>`;
}

function renderSimulator(current = state.simulatorHistory[0]?.draw || null) {
  elements['simulator-balls'].innerHTML = current ? ballMarkup(current.mainNumbers, current.extraNumber) : '';
  elements['clear-simulator'].disabled = state.simulatorHistory.length === 0 || state.simulatorRunning;
  elements['run-simulator'].disabled = state.simulatorRunning;
  elements['simulator-history'].innerHTML = state.simulatorHistory.length ? state.simulatorHistory.map((entry, index) => `<div class="sim-history-row"><span class="pick-index">#${state.simulatorHistory.length - index}</span><div class="result-balls">${ballMarkup(entry.draw.mainNumbers, entry.draw.extraNumber)}</div></div>`).join('') : `<div class="empty-panel">${escapeHtml(t('noSimulation'))}</div>`;
}

function runSimulator() {
  if (state.simulatorRunning) return;
  state.simulatorRunning = true; renderSimulator(); elements['simulator-status'].textContent = t('drawing');
  const finish = () => {
    if (state.simulatorTimer) window.clearInterval(state.simulatorTimer);
    const draw = createSimulatedDraw();
    state.simulatorHistory.unshift({draw}); state.simulatorHistory = state.simulatorHistory.slice(0, 20);
    state.simulatorRunning = false; state.simulatorTimer = null; renderSimulator(); elements['simulator-status'].textContent = t('drawComplete');
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
  state.simulatorTimer = window.setInterval(() => renderSimulator(createSimulatedDraw()), 72);
  window.setTimeout(finish, 1600);
}

document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => { state.language = button.dataset.language; applyLanguage(); setApiNotice(); }));
elements['number-grid'].addEventListener('click', (event) => {
  const button = event.target.closest('[data-number]'); if (!button) return;
  const number = Number(button.dataset.number);
  if (state.selected.has(number)) state.selected.delete(number); else if (state.selected.size < 6) state.selected.add(number);
  elements['picker-status'].textContent = ''; renderNumberGrid();
});
elements['clear-selection'].addEventListener('click', () => { state.selected.clear(); renderNumberGrid(); });
elements['save-manual'].addEventListener('click', () => { if (saveNumbers([...state.selected])) { state.selected.clear(); renderNumberGrid(); } });
document.querySelectorAll('[data-count]').forEach((button) => button.addEventListener('click', () => runQuickPick(Number(button.dataset.count))));
elements['candidate-list'].addEventListener('click', (event) => {
  const button = event.target.closest('[data-candidate-action]'); if (!button) return;
  const numbers = state.candidates[Number(button.dataset.index)];
  if (button.dataset.candidateAction === 'save') saveNumbers(numbers); else void copyText(formatPick(numbers));
});
elements['save-all'].addEventListener('click', () => { let count = 0; for (const numbers of state.candidates) if (saveNumbers(numbers, true)) count += 1; elements['picker-status'].textContent = t('savedMany', {count}); });
elements['copy-all'].addEventListener('click', () => void copyText(state.candidates.map(formatPick).join('\n')));
elements['saved-list'].addEventListener('click', (event) => {
  const button = event.target.closest('[data-saved-action]'); if (!button) return;
  const index = Number(button.dataset.index); const pick = state.savedPicks[index]; if (!pick) return;
  if (button.dataset.savedAction === 'delete') { state.savedPicks.splice(index, 1); persist(); renderSaved(); }
  else void copyText(formatPick(pick.numbers));
});
elements['saved-list'].addEventListener('change', (event) => {
  const input = event.target.closest('[data-label-id]'); if (!input) return;
  const pick = state.savedPicks.find((entry) => entry.id === input.dataset.labelId); if (!pick) return;
  pick.label = input.value.replace(/\s+/g, ' ').trim().slice(0, 50); persist(); renderSaved();
});
elements['run-simulator'].addEventListener('click', runSimulator);
elements['clear-simulator'].addEventListener('click', () => { state.simulatorHistory = []; renderSimulator(); elements['simulator-status'].textContent = t('simulatorCleared'); });
window.addEventListener('beforeunload', () => {
  if (state.simulatorTimer) window.clearInterval(state.simulatorTimer);
  if (state.quickPickTimer) window.clearInterval(state.quickPickTimer);
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void loadOfficial(); });

applyLanguage();
void loadOfficial();
window.setInterval(() => void loadOfficial(), 5 * 60 * 1000);
