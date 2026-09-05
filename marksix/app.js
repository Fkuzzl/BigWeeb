import {
  FULL_UNIT_HKD,
  LEGACY_STORAGE_KEY,
  SAVED_ENTRY_LIMIT,
  STORAGE_KEY,
  TOTAL_SINGLE_ENTRIES,
  classifyEntry,
  combination,
  createQuickPicks,
  createSavedEntry,
  createSimulatedDraw,
  entryCostHkd,
  entryLineCount,
  entrySignature,
  fillRandomNumbers,
  formatPick,
  isValidEntry,
  jackpotIllustration,
  normalizeStoredState,
} from './logic.js';

const copy = {
  en: {
    portfolio: 'Portfolio', eyebrow: 'Six numbers. One wildly richer daydream.', title: 'Pick a strategy. Rehearse your rich era.', intro: 'Build the entry, inspect probability’s invoice, then enjoy a yacht-sized daydream while the official draw does whatever it likes.',
    disclaimer: 'Independent information and entertainment tool. Not affiliated with HKJC and not a prediction service.', loadingOfficial: 'Loading official draw information…', officialInformation: 'Official information', officialSource: 'HKJC source ↗', nextDraw: 'Next draw', latestResult: 'Latest result', prizeDividends: 'Prize dividends',
    entryBuilder: 'Entry builder', officialOptions: 'HKJC-style options', builderTitle: 'Build the dream. See the invoice.', builderCopy: 'Choose Single, Multiple, or Banker. We count every component entry without printing a rainforest of lines.', selected: 'Selected',
    single: 'Single', multiple: 'Multiple', banker: 'Banker', singleHint: 'Pick 6', multipleHint: 'Pick 7–49', bankerHint: 'Bankers + legs', entryTypeAria: 'Choose an entry type', numberCount: 'Numbers', bankerCount: 'Bankers', legCount: 'Legs', bankers: 'Bankers', legs: 'Legs', bankerRoleAria: 'Choose whether number buttons add bankers or legs', stakeAria: 'Choose unit stake', unitStake: 'Unit stake',
    singleInstruction: 'Choose exactly six numbers.', multipleInstruction: 'Choose exactly {count} numbers. Each six-number combination becomes one component entry.', bankerInstruction: 'Choose {bankers} banker(s) and {legs} leg(s). Bankers appear in every component entry.', selectNumbers: 'Select entry numbers', selectNumber: 'Select number {number}', clear: 'Clear', quickFill: 'Quick Pick this entry', saveSelection: 'Save selection',
    liveReceipt: 'Live ticket receipt', calculatedCost: 'Calculated ticket cost', betType: 'Bet type', formula: 'Formula', componentEntries: 'Component entries', firstPrizeChance: 'First-prize chance', estimatedFund: 'Estimated 1st Division fund', incomplete: 'Complete the selection to save it.',
    daydreamLabel: 'If the daydream lands', soleWinnerNote: 'Illustration assumes one winning unit. The actual first-prize dividend depends on the number of winning units.', officialEstimateRequired: 'An official estimated fund is required; no substitute number is used.',
    singleComment: 'One line, one tiny rebellion against probability.', multipleComment: 'More numbers, more combinations, still zero prophecy.', bankerComment: 'Promote a few numbers to management; the legs do the combinatorial paperwork.', seriousMoney: 'Serious-money territory. Pause and check the amount.',
    gainLine: 'Estimated payout {gross} − {cost} ticket cost = {net} estimated gain ({percent}).', lossLine: 'Even after hitting 1st Division, this oversized entry loses {net} ({percent}). Probability has sent an invoice.', oneIn: '≈ 1 in {count}',
    batchQuickPick: 'Batch Quick Pick · Single only', quickPickAria: 'Generate batches of Single entries', oneLine: '1 line', fiveLines: '5 lines', tenLines: '10 lines', quickPickReveal: 'Quick Pick reveal', quickPickRolling: 'Rolling six numbers…', quickPickReady: 'Generated {count} Single entry/entries.', saveAll: 'Save all', copyAll: 'Copy all', save: 'Save', copy: 'Copy',
    browserStorage: 'Browser storage', savedTitle: 'Entries waiting for their draw.', savedCopy: 'New entries are tied to the next draw and stay in this browser only. Legacy entries need your confirmation before assignment.', noSaved: 'No saved entries yet.', legacyEntry: 'Legacy · unassigned', assignDraw: 'Assign to {draw}', waitingResult: 'Waiting for result', entrySaved: 'Entry saved for draw {draw}.', entryExists: 'That entry is already saved for this draw.', noNextSave: 'No upcoming draw is available, so saving is disabled. Calculation and copying still work.', storageFull: 'The 100-entry browser limit has been reached.', storageProblem: 'Browser storage is unavailable; the current page still works.', invalidStored: '{count} invalid saved record(s) were ignored.', migratedStored: '{count} legacy pick(s) were migrated and left unassigned.', copied: 'Copied to the clipboard.', copyFailed: 'Clipboard access is unavailable.', savedMany: 'Saved {count} new entry/entries.', pickLabel: 'Entry label', unnamedPick: 'Untitled entry', delete: 'Delete',
    officialHistory: 'Official history', recentTen: 'Recent ten', historyTitle: 'Recent results.', historyCopy: 'Choose a completed draw to check every saved Multiple or Banker component—without expanding millions of lines.', checkDraw: 'Check saved entries for draw {draw}', savedForDraw: '{count} saved', noEntriesForDraw: 'No saved entries are linked to this draw.', resultFor: 'Saved entries for {draw}', mainHit: 'Main number match', extraHit: 'Extra-number match', winningBreakdown: 'Winning component entries', division: 'Division', dividend: 'Dividend', winningUnits: 'Winning units', grossDividend: 'Calculated gross dividend', actualResult: 'Actual informational result', netGain: 'Net gain {amount} ({percent})', netLoss: 'Net loss {amount} ({percent})', ticketLost: 'Ticket cost lost: {amount} (−100%)', dividendsUnavailable: 'Official dividend data is incomplete, so the return cannot be totalled.', noPrize: 'No prize', officialCheck: 'Informational check only; the official ticket and HKJC result control payment.',
    entertainmentMode: 'Entertainment mode', notTicket: 'Not a ticket entry', simulatorTitle: 'Simulate a seven-ball result.', simulatorCopy: 'This draws six main numbers plus one extra number and cannot be saved as a ticket entry. It does not reproduce certified HKJC equipment or predict a result.', runDraw: 'Run draw', clearHistory: 'Clear history', noSimulation: 'Run the simulator to create a session history.', drawing: 'Drawing…', drawComplete: 'Simulated draw complete.', simulatorCleared: 'Simulator history cleared.',
    responsible: 'For adults 18 or above. Generated combinations do not improve the odds of winning. If gambling stops being enjoyable, stop and seek support.', backHome: 'Back to archive →', drawDate: 'Draw date', closes: 'Closes', turnover: 'Turnover', jackpot: 'Jackpot', estimatedFirst: 'Estimated 1st Division', extra: 'Extra', freshData: 'Official data updated {time}.', staleData: 'Showing cached official data from {time}; HKJC is temporarily unavailable.', partialData: 'Some official information is temporarily unavailable. Available data was updated {time}.', unavailableData: 'Official information is unavailable. Entry calculation and number generation still work.', noNextDraw: 'No upcoming draw is currently available.', noLatestResult: 'No completed result is currently available.', noResults: 'No recent official results are available.', ticketNumber: 'Ticket number', mainNumber: 'Main number', extraNumber: 'Extra number', roleBanker: 'Banker', roleLeg: 'Leg',
  },
  zh: {
    portfolio: '作品集', eyebrow: '六個波，一個發達夢，外加一張機會率賬單。', title: '揀玩法，預演你嘅發達人生。', intro: '揀好注項，睇清楚機會率開出嚟嘅賬單，再發一陣遊艇級美夢；正式攪珠點出，就由彩數話事。',
    disclaimer: '獨立資訊及娛樂工具，同香港賽馬會冇關係，亦唔係預測服務。', loadingOfficial: '更新緊最新攪珠資料…', officialInformation: '馬會攪珠資料', officialSource: '去馬會睇正式結果 ↗', nextDraw: '下期攪珠', latestResult: '最新攪珠結果', prizeDividends: '派彩詳情',
    entryBuilder: '注項計數機', officialOptions: '馬會常見玩法', builderTitle: '發達夢照發，銀碼要睇清。', builderCopy: '揀單式、複式或者膽拖；幾百萬個組合我哋幫你計，唔會逐行印到天荒地老。', selected: '已揀',
    single: '單式', multiple: '複式', banker: '膽拖', singleHint: '揀 6 個', multipleHint: '揀 7–49 個', bankerHint: '膽碼＋拖腳', entryTypeAria: '揀注項玩法', numberCount: '號碼數目', bankerCount: '膽碼數目', legCount: '拖腳數目', bankers: '膽碼', legs: '拖腳', bankerRoleAria: '揀號碼時設定做膽碼定拖腳', stakeAria: '揀每注金額', unitStake: '每注金額',
    singleInstruction: '揀啱六個號碼就成一注。', multipleInstruction: '揀啱 {count} 個號碼；當中每六個號碼嘅組合都會變成一注。', bankerInstruction: '揀 {bankers} 個膽碼同 {legs} 個拖腳；每注都一定會有膽碼。', selectNumbers: '揀注項號碼', selectNumber: '揀 {number} 號', clear: '清除', quickFill: '隨機補齊呢張飛', saveSelection: '儲存注項',
    liveReceipt: '即時計數單', calculatedCost: '計算注項金額', betType: '玩法', formula: '計法', componentEntries: '總注數', firstPrizeChance: '中頭獎機會', estimatedFund: '估計頭獎基金', incomplete: '揀齊號碼先可以儲存。',
    daydreamLabel: '如果個發達夢成真', soleWinnerNote: '只係假設得一注中頭獎嘅試算；實際頭獎派彩要睇中獎注數。', officialEstimateRequired: '要有馬會提供嘅估計頭獎基金先可以試算；唔會自己作個銀碼。',
    singleComment: '十蚊買一注，附送八秒豪宅幻想。', multipleComment: '號碼多咗，組合多咗，預測能力依然係零。', bankerComment: '揀幾個號碼升做阿頭，配腳負責做晒組合苦工。', seriousMoney: '已經唔係散紙級別；停一停，睇清楚個銀碼。',
    gainLine: '估計派彩 {gross} − 注項金額 {cost} = 扣埋注項金額，發達基金仲有 {net}，回報 {percent}。', lossLine: '就算中頭獎，呢張巨型注項都會蝕 {net}（{percent}）。機會率寄咗張單嚟。', oneIn: '約每 {count} 份有 1 份',
    batchQuickPick: '批量隨機注項 · 只限單式', quickPickAria: '一次過隨機產生多張單式注項', oneLine: '1 注', fiveLines: '5 注', tenLines: '10 注', quickPickReveal: '隨機出號', quickPickRolling: '六個波轉緊…', quickPickReady: '已經整好 {count} 張單式注項。', saveAll: '全部儲存', copyAll: '複製晒', save: '儲存', copy: '複製',
    browserStorage: '瀏覽器內儲存', savedTitle: '等緊開獎嘅注項。', savedCopy: '新注項會綁定下期攪珠，而且只留喺呢個瀏覽器；舊版注項要由你確認先會編去今期。', noSaved: '仲未儲存任何注項。', legacyEntry: '舊版 · 未編期數', assignDraw: '編去 {draw}', waitingResult: '等緊開獎', entrySaved: '注項已經儲存，對應第 {draw} 期。', entryExists: '同一期已經儲存咗相同注項。', noNextSave: '暫時冇下期攪珠資料，所以未能儲存；計數同複製照樣用到。', storageFull: '呢個瀏覽器最多可以儲存 100 張注項。', storageProblem: '瀏覽器儲存功能用唔到，不過計數同揀號碼照樣用到。', invalidStored: '有 {count} 項舊紀錄格式唔啱，已經略過。', migratedStored: '已搬過嚟 {count} 張舊版注項，暫時未編期數。', copied: '已經複製。', copyFailed: '剪貼簿暫時用唔到。', savedMany: '已經儲存 {count} 張新注項。', pickLabel: '注項名稱', unnamedPick: '未命名注項', delete: '刪除',
    officialHistory: '正式攪珠紀錄', recentTen: '近十期', historyTitle: '揀一期，睇下個夢有冇中。', historyCopy: '撳已完成嘅期數，就可以一次過核對複式同膽拖所有組合，唔使展開幾百萬行。', checkDraw: '核對第 {draw} 期注項', savedForDraw: '已儲 {count} 張', noEntriesForDraw: '冇注項編咗去呢一期。', resultFor: '第 {draw} 期儲存注項', mainHit: '中正選號碼', extraHit: '中特別號碼', winningBreakdown: '中獎組合注數', division: '獎項', dividend: '每注派彩', winningUnits: '中獎注數', grossDividend: '計算總派彩', actualResult: '實際資料試算', netGain: '淨賺 {amount}（{percent}）', netLoss: '淨蝕 {amount}（{percent}）', ticketLost: '注項金額全蝕：{amount}（−100%）', dividendsUnavailable: '正式派彩資料唔完整，所以未能計總回報。', noPrize: '冇中獎', officialCheck: '核對只供參考；派彩一律以實體彩票同馬會正式結果為準。',
    entertainmentMode: '純娛樂', notTicket: '唔係投注彩票', simulatorTitle: '模擬一次七球結果。', simulatorCopy: '呢度會攪出六個正選號碼加一個特別號碼，而且唔可以當注項儲存；唔代表馬會正式攪珠，亦唔會預測結果。', runDraw: '即刻攪珠', clearHistory: '清晒紀錄', noSimulation: '撳「即刻攪珠」試玩一次。', drawing: '攪緊珠…', drawComplete: '攪珠完成。', simulatorCleared: '模擬紀錄已經清晒。',
    responsible: '只限18歲或以上。加注唔等於加準，隨機號碼亦唔會預知結果。博彩應該只係娛樂；唔再好玩，就要停一停同搵人幫手。', backHome: '返去作品集 →', drawDate: '攪珠日期', closes: '截止時間', turnover: '投注額', jackpot: '多寶', estimatedFirst: '估計頭獎基金', extra: '特別', freshData: '資料更新至 {time}。', staleData: '暫時連唔到馬會，依家顯示 {time} 嘅快取資料。', partialData: '有部分資料暫時攞唔到；現有資料更新至 {time}。', unavailableData: '暫時攞唔到正式攪珠資料，不過計注同隨機出號照樣用到。', noNextDraw: '暫時未有下期攪珠資料。', noLatestResult: '暫時未有最新攪珠結果。', noResults: '暫時未有近期攪珠結果。', ticketNumber: '注項號碼', mainNumber: '正選號碼', extraNumber: '特別號碼', roleBanker: '膽碼', roleLeg: '拖腳',
  },
};

const ids = ['api-status','next-title','next-event','next-details','latest-title','latest-balls','prize-table','number-grid','selected-count','clear-selection','random-fill','save-manual','multiple-count','banker-count','leg-count','multiple-count-control','banker-count-control','leg-count-control','banker-role-control','stake-control','entry-workspace','selection-instruction','receipt-type','receipt-formula','receipt-lines','receipt-unit','receipt-cost','receipt-chance','receipt-fund','receipt-comment','jackpot-return','single-batch','quick-pick-stage','quick-pick-balls','candidate-actions','candidate-list','save-all','copy-all','picker-status','saved-count','selected-result-label','saved-list','storage-status','official-history','history-check-panel','run-simulator','clear-simulator','simulator-balls','simulator-status','simulator-history'];
const elements = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function restoreState() {
  try { return {...normalizeStoredState(localStorage.getItem(STORAGE_KEY), localStorage.getItem(LEGACY_STORAGE_KEY)), storageUnavailable: false}; }
  catch { return {...normalizeStoredState(null), storageUnavailable: true}; }
}

const restored = restoreState();
const state = {
  language: restored.language || (navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'), api: null,
  entryType: 'single', unitStakeHkd: 10, multipleTarget: 7, bankerTarget: 2, legTarget: 5, bankerRole: 'banker',
  selections: new Set(), bankers: new Set(), legs: new Set(), candidates: [], savedEntries: restored.savedEntries,
  selectedResultId: null, simulatorHistory: [], simulatorTimer: null, simulatorRunning: false, quickPickDisplay: null, quickPickTimer: null, quickPickRunning: false,
  storageUnavailable: restored.storageUnavailable, invalidStoredCount: restored.invalidCount, migratedCount: restored.migratedCount,
};

function t(key, replacements = {}) { let value = copy[state.language][key] || copy.en[key] || key; for (const [name, replacement] of Object.entries(replacements)) value = value.replaceAll(`{${name}}`, String(replacement)); return value; }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])); }
function locale() { return state.language === 'zh' ? 'zh-HK' : 'en-HK'; }
function money(value) { return Number.isFinite(value) ? new Intl.NumberFormat(locale(), {style:'currency', currency:'HKD', maximumFractionDigits:0}).format(Math.round(value)) : '—'; }
function integer(value) { return Number.isFinite(value) ? new Intl.NumberFormat(locale(), {maximumFractionDigits:0}).format(value) : '—'; }
function percent(value) { if (!Number.isFinite(value)) return '—'; const digits = Math.abs(value) < 1 ? 6 : Math.abs(value) < 100 ? 2 : 0; return `${value >= 0 ? '+' : ''}${new Intl.NumberFormat(locale(), {maximumFractionDigits:digits}).format(value)}%`; }
function dateLabel(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? new Intl.DateTimeFormat(locale(), {dateStyle:'medium', timeZone:'Asia/Hong_Kong'}).format(new Date(`${value}T12:00:00Z`)) : '—'; }
function timeLabel(value) { return value && !Number.isNaN(Date.parse(value)) ? new Intl.DateTimeFormat(locale(), {dateStyle:'medium', timeStyle:'short', timeZone:'Asia/Hong_Kong'}).format(new Date(value)) : '—'; }
function makeId() { if (typeof crypto.randomUUID === 'function') return crypto.randomUUID(); const values = new Uint32Array(4); crypto.getRandomValues(values); return [...values].map((value) => value.toString(16).padStart(8,'0')).join('-'); }

function ballMarkup(numbers, extraNumber = null) {
  const main = numbers.map((number) => `<span class="ball"><img src="balls/ball${number}.svg" alt="${escapeHtml(t('mainNumber'))} ${number}"></span>`).join('');
  return Number.isSafeInteger(extraNumber) ? `${main}<span class="extra-separator" aria-hidden="true"></span><span class="extra-wrap"><span class="extra-label">${escapeHtml(t('extra'))}</span><span class="ball"><img src="balls/ball${extraNumber}.svg" alt="${escapeHtml(t('extraNumber'))} ${extraNumber}"></span></span>` : main;
}

function entryBallMarkup(entry, result = null) {
  const make = (number, role = '') => {
    const hit = result?.mainNumbers.includes(number) ? ' hit-main' : result?.extraNumber === number ? ' hit-extra' : '';
    const hitText = result?.mainNumbers.includes(number) ? t('mainHit') : result?.extraNumber === number ? t('extraHit') : '';
    const roleClass = role ? ` role-${role}` : '';
    const roleLabel = role ? `<small>${role === 'banker' ? (state.language === 'zh' ? '膽' : 'B') : (state.language === 'zh' ? '拖' : 'L')}</small>` : '';
    const hitLabel = hitText ? `<b class="hit-token" aria-hidden="true">${result.mainNumbers.includes(number) ? '✓' : '+'}</b>` : '';
    return `<span class="entry-ball${roleClass}${hit}"><img src="balls/ball${number}.svg" alt="${escapeHtml(role ? t(role === 'banker' ? 'roleBanker' : 'roleLeg') : t('ticketNumber'))} ${number}${hitText ? `, ${escapeHtml(hitText)}` : ''}">${roleLabel}${hitLabel}</span>`;
  };
  if (entry.type === 'banker') {
    const bankers = entry.bankers.map((n) => make(n,'banker')).join('');
    const legs = entry.legs.map((n) => make(n,'leg')).join('');
    return `${bankers}${bankers && legs ? '<span class="role-divider" aria-hidden="true"></span>' : ''}${legs}`;
  }
  return entry.selections.map((n) => make(n)).join('');
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({version:2, language:state.language, savedEntries:state.savedEntries})); state.storageUnavailable = false; return true; }
  catch { state.storageUnavailable = true; elements['storage-status'].textContent = t('storageProblem'); return false; }
}

function currentEntry() {
  return {type:state.entryType, unitStakeHkd:state.entryType === 'single' ? FULL_UNIT_HKD : state.unitStakeHkd, selections:[...state.selections].sort((a,b)=>a-b), bankers:[...state.bankers].sort((a,b)=>a-b), legs:[...state.legs].sort((a,b)=>a-b)};
}

function targetShape() {
  if (state.entryType === 'single') return {selections:6, bankers:0, legs:0};
  if (state.entryType === 'multiple') return {selections:state.multipleTarget, bankers:0, legs:0};
  return {selections:0, bankers:state.bankerTarget, legs:state.legTarget};
}

function projectedLineCount() {
  if (state.entryType === 'single') return 1;
  if (state.entryType === 'multiple') return combination(state.multipleTarget, 6);
  return combination(state.legTarget, 6 - state.bankerTarget);
}

function formulaLabel() {
  if (state.entryType === 'single') return '1';
  if (state.entryType === 'multiple') return `C(${state.multipleTarget}, 6)`;
  return `C(${state.legTarget}, ${6 - state.bankerTarget})`;
}

function renderReceipt() {
  const lines = projectedLineCount();
  const stake = state.entryType === 'single' ? 10 : state.unitStakeHkd;
  const cost = lines * stake;
  const coverage = lines / TOTAL_SINGLE_ENTRIES;
  const oneIn = lines ? TOTAL_SINGLE_ENTRIES / lines : null;
  elements['receipt-type'].textContent = t(state.entryType);
  elements['receipt-formula'].textContent = formulaLabel();
  elements['receipt-lines'].textContent = integer(lines);
  elements['receipt-unit'].textContent = money(stake);
  elements['receipt-cost'].textContent = money(cost);
  elements['receipt-chance'].textContent = `${integer(lines)} / ${integer(TOTAL_SINGLE_ENTRIES)} · ${coverage === 1 ? '100%' : t('oneIn', {count:new Intl.NumberFormat(locale(), {maximumFractionDigits:2}).format(oneIn)})}`;
  const estimate = state.api?.nextDraw?.estimatedFirstPrizeHkd;
  elements['receipt-fund'].textContent = money(estimate);
  const baseComment = t(`${state.entryType}Comment`);
  elements['receipt-comment'].textContent = cost > 10000 ? `${baseComment} ${t('seriousMoney')}` : baseComment;
  const projected = state.entryType === 'single'
    ? {type:'single', unitStakeHkd:10, selections:[1,2,3,4,5,6], bankers:[], legs:[]}
    : state.entryType === 'multiple'
      ? {type:'multiple', unitStakeHkd:stake, selections:Array.from({length:state.multipleTarget},(_,i)=>i+1), bankers:[], legs:[]}
      : {type:'banker', unitStakeHkd:stake, selections:[], bankers:Array.from({length:state.bankerTarget},(_,i)=>i+1), legs:Array.from({length:state.legTarget},(_,i)=>i+state.bankerTarget+1)};
  const illustration = jackpotIllustration(projected, estimate);
  if (!illustration) elements['jackpot-return'].textContent = `— ${t('officialEstimateRequired')}`;
  else if (illustration.netHkd >= 0) elements['jackpot-return'].textContent = t('gainLine', {gross:money(illustration.grossPayoutHkd), cost:money(illustration.costHkd), net:money(illustration.netHkd), percent:percent(illustration.gainPercent)});
  else elements['jackpot-return'].textContent = t('lossLine', {net:money(Math.abs(illustration.netHkd)), percent:percent(illustration.gainPercent)});
}

function renderNumberGrid() {
  const red = new Set([1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46]);
  const blue = new Set([3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48]);
  const target = targetShape();
  elements['number-grid'].innerHTML = Array.from({length:49},(_,index)=>{
    const number=index+1; const inSelection=state.selections.has(number); const inBankers=state.bankers.has(number); const inLegs=state.legs.has(number);
    const selected=inSelection||inBankers||inLegs; const role=inBankers?'banker':inLegs?'leg':'';
    const full = state.entryType === 'single' ? state.selections.size >= 6 : state.entryType === 'multiple' ? state.selections.size >= target.selections : state.bankerRole === 'banker' ? state.bankers.size >= target.bankers : state.legs.size >= target.legs;
    const disabled=!selected && full; const color=red.has(number)?'red':blue.has(number)?'blue':'green';
    const badge=role?`<small>${role==='banker'?(state.language==='zh'?'膽':'B'):(state.language==='zh'?'拖':'L')}</small>`:'';
    return `<button type="button" class="number-choice number-choice-${color}${role?` choice-${role}`:''}" data-number="${number}" aria-label="${escapeHtml(t('selectNumber',{number}))}" aria-pressed="${selected}" ${disabled?'disabled':''}><span>${String(number).padStart(2,'0')}</span>${badge}</button>`;
  }).join('');
  elements['selected-count'].textContent = state.entryType === 'banker' ? (state.language === 'zh' ? `${state.bankers.size}膽 + ${state.legs.size}拖` : `${state.bankers.size}B + ${state.legs.size}L`) : `${state.selections.size} / ${target.selections}`;
  elements['save-manual'].disabled = !isValidEntry(currentEntry()) || !state.api?.nextDraw;
  elements['save-manual'].title = state.api?.nextDraw ? '' : t('noNextSave');
}

function renderBuilder() {
  document.querySelectorAll('[data-entry-type]').forEach((button)=>{ const active=button.dataset.entryType===state.entryType; button.setAttribute('aria-selected',String(active)); button.tabIndex=active?0:-1; });
  elements['entry-workspace'].setAttribute('aria-labelledby',`tab-${state.entryType}`);
  const multiple=state.entryType==='multiple'; const banker=state.entryType==='banker';
  elements['multiple-count-control'].hidden=!multiple; elements['banker-count-control'].hidden=!banker; elements['leg-count-control'].hidden=!banker; elements['banker-role-control'].hidden=!banker; elements['stake-control'].hidden=state.entryType==='single'; elements['single-batch'].hidden=state.entryType!=='single';
  elements['multiple-count'].value=state.multipleTarget; elements['banker-count'].value=state.bankerTarget; elements['leg-count'].value=state.legTarget; elements['leg-count'].min=7-state.bankerTarget; elements['leg-count'].max=49-state.bankerTarget;
  document.querySelectorAll('[data-unit-stake]').forEach((button)=>button.setAttribute('aria-pressed',String(Number(button.dataset.unitStake)===state.unitStakeHkd)));
  document.querySelectorAll('[data-banker-role]').forEach((button)=>button.setAttribute('aria-pressed',String(button.dataset.bankerRole===state.bankerRole)));
  elements['selection-instruction'].textContent=state.entryType==='single'?t('singleInstruction'):state.entryType==='multiple'?t('multipleInstruction',{count:state.multipleTarget}):t('bankerInstruction',{bankers:state.bankerTarget,legs:state.legTarget});
  renderNumberGrid(); renderReceipt();
}

function detailsMarkup(rows) { return rows.map(([label,value])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join(''); }
function renderOfficial() {
  const next=state.api?.nextDraw; const latest=state.api?.latestResult;
  elements['next-title'].textContent=next?.number||t('noNextDraw'); elements['next-event'].textContent=next?(next.eventName?.[state.language]||next.eventName?.en||(state.language==='zh'?'六合彩':'Mark Six')):'';
  elements['next-details'].innerHTML=next?detailsMarkup([[t('drawDate'),dateLabel(next.drawDate)],[t('closes'),timeLabel(next.closeAt)],[t('turnover'),money(next.turnoverHkd)],[t('jackpot'),money(next.jackpotHkd)],[t('estimatedFirst'),money(next.estimatedFirstPrizeHkd)],[t('unitStake'),money(next.unitStakeHkd)]]):'';
  elements['latest-title'].textContent=latest?`${latest.number} · ${dateLabel(latest.drawDate)}`:t('noLatestResult'); elements['latest-balls'].innerHTML=latest?ballMarkup(latest.mainNumbers,latest.extraNumber):'';
  elements['prize-table'].innerHTML=latest?.prizeDivisions?.length?`<table class="prize-table"><thead><tr><th>${escapeHtml(t('division'))}</th><th>${escapeHtml(t('winningUnits'))}</th><th>${escapeHtml(t('dividend'))}</th></tr></thead><tbody>${latest.prizeDivisions.map((prize)=>`<tr><td>${prize.division}</td><td>${prize.winningUnits??'—'}</td><td>${escapeHtml(money(prize.dividendHkd))}</td></tr>`).join('')}</tbody></table>`:'<p class="inline-status">—</p>';
  renderBuilder(); renderSaved(); renderHistory();
}

function setApiNotice() { const node=elements['api-status']; node.setAttribute('aria-busy','false'); if(!state.api){node.dataset.state='error';node.textContent=t('unavailableData');return;} const key=state.api.freshness==='stale'?'staleData':state.api.completeness==='partial'?'partialData':'freshData'; node.dataset.state=state.api.freshness==='stale'?'stale':state.api.completeness==='partial'?'partial':'fresh'; node.textContent=t(key,{time:timeLabel(state.api.fetchedAt)}); }
async function loadOfficial(){ elements['api-status'].setAttribute('aria-busy','true'); try{const response=await fetch('/api/marksix',{headers:{Accept:'application/json'},cache:'no-store'});const payload=await response.json();if(!response.ok||!payload.available)throw new Error('Unavailable');state.api=payload;renderOfficial();}catch{renderOfficial();}setApiNotice(); }

function renderCandidates(){ elements['candidate-actions'].hidden=!state.candidates.length||state.quickPickRunning; elements['candidate-list'].innerHTML=state.candidates.map((numbers,index)=>`<div class="pick-row"><span class="pick-index">${String(index+1).padStart(2,'0')}</span><span class="result-balls ticket-balls">${entryBallMarkup({type:'single',selections:numbers})}</span><span class="row-actions"><button type="button" class="small-button" data-candidate-action="save" data-index="${index}">${escapeHtml(t('save'))}</button><button type="button" class="small-button" data-candidate-action="copy" data-index="${index}">${escapeHtml(t('copy'))}</button></span></div>`).join(''); }
function renderQuickPickStage(current=state.quickPickDisplay){ elements['quick-pick-stage'].hidden=!current; elements['quick-pick-balls'].innerHTML=current?entryBallMarkup({type:'single',selections:current}):''; document.querySelectorAll('[data-count]').forEach((button)=>{button.disabled=state.quickPickRunning;}); }
function runQuickPick(count){ if(state.quickPickRunning)return; state.quickPickRunning=true;state.candidates=[];state.quickPickDisplay=createQuickPicks(1)[0];renderCandidates();renderQuickPickStage();elements['picker-status'].textContent=t('quickPickRolling'); const finish=()=>{if(state.quickPickTimer)clearInterval(state.quickPickTimer);state.candidates=createQuickPicks(count);state.quickPickDisplay=state.candidates[0];state.quickPickRunning=false;state.quickPickTimer=null;renderQuickPickStage();renderCandidates();elements['picker-status'].textContent=t('quickPickReady',{count});}; if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;} state.quickPickTimer=setInterval(()=>{state.quickPickDisplay=createQuickPicks(1)[0];renderQuickPickStage();},72);setTimeout(finish,1000); }

function saveEntry(entry, silent=false){ const next=state.api?.nextDraw;if(!next){if(!silent)elements['picker-status'].textContent=t('noNextSave');return false;} const record=createSavedEntry(entry,{id:makeId(),drawId:next.id,drawNumber:next.number,drawDate:next.drawDate}); const signature=entrySignature(record); if(state.savedEntries.some((saved)=>entrySignature(saved)===signature)){if(!silent)elements['picker-status'].textContent=t('entryExists');return false;} if(state.savedEntries.length>=SAVED_ENTRY_LIMIT){if(!silent)elements['picker-status'].textContent=t('storageFull');return false;} state.savedEntries.unshift(record);persist();renderSaved();renderHistory();if(!silent)elements['picker-status'].textContent=t('entrySaved',{draw:next.number});return true; }
function copyEntry(entry){ const roles=entry.type==='banker'?`B: ${formatPick(entry.bankers)} | L: ${formatPick(entry.legs)}`:formatPick(entry.selections); return `${t(entry.type)} · ${roles} · ${money(entry.unitStakeHkd)} · ${integer(entryLineCount(entry))} ${t('componentEntries')} · ${money(entryCostHkd(entry))}`; }
async function copyText(value){try{await navigator.clipboard.writeText(value);elements['picker-status'].textContent=t('copied');}catch{elements['picker-status'].textContent=t('copyFailed');}}

function savedMeta(entry){ const draw=entry.drawNumber||t('legacyEntry'); return `${t(entry.type)} · ${draw} · ${integer(entryLineCount(entry))} ${t('componentEntries')} · ${money(entryCostHkd(entry))}`; }
function renderSaved(){ const next=state.api?.nextDraw; elements['saved-count'].textContent=`${state.savedEntries.length} / ${SAVED_ENTRY_LIMIT}`;elements['selected-result-label'].textContent=next?`${t('nextDraw')} · ${next.number}`:t('noNextDraw'); if(!state.savedEntries.length){elements['saved-list'].innerHTML=`<div class="empty-panel">${escapeHtml(t('noSaved'))}</div>`;return;} elements['saved-list'].innerHTML=state.savedEntries.map((entry)=>{
    const assign=!entry.drawId&&next; const awaiting=entry.drawId&&!state.api?.recentResults?.some((result)=>result.id===entry.drawId)&&entry.drawId!==next?.id;
    return `<article class="saved-row" data-entry-id="${escapeHtml(entry.id)}"><div class="saved-main"><input class="saved-label" data-label-id="${escapeHtml(entry.id)}" aria-label="${escapeHtml(t('pickLabel'))}" maxlength="50" value="${escapeHtml(entry.label)}" placeholder="${escapeHtml(t('unnamedPick'))}"><div class="entry-balls">${entryBallMarkup(entry)}</div><small class="saved-meta">${escapeHtml(savedMeta(entry))}${awaiting?` · ${escapeHtml(t('waitingResult'))}`:''}</small></div><span class="row-actions">${assign?`<button type="button" class="small-button assign-button" data-saved-action="assign" data-id="${escapeHtml(entry.id)}">${escapeHtml(t('assignDraw',{draw:next.number}))}</button>`:''}<button type="button" class="small-button" data-saved-action="copy" data-id="${escapeHtml(entry.id)}">${escapeHtml(t('copy'))}</button><button type="button" class="small-button danger-button" data-saved-action="delete" data-id="${escapeHtml(entry.id)}">${escapeHtml(t('delete'))}</button></span></article>`;
  }).join(''); }

function settlementMarkup(entry,result){ let settlement; try{settlement=classifyEntry(entry,result);}catch{return '';} const winners=settlement.divisions.filter((division)=>division.count>0); let resultLine=t('noPrize'); if(settlement.grossDividendHkd===null)resultLine=t('dividendsUnavailable'); else if(settlement.netHkd>=0)resultLine=t('netGain',{amount:money(settlement.netHkd),percent:percent(settlement.gainPercent)}); else if(settlement.grossDividendHkd===0)resultLine=t('ticketLost',{amount:money(settlement.costHkd)}); else resultLine=t('netLoss',{amount:money(Math.abs(settlement.netHkd)),percent:percent(settlement.gainPercent)});
  return `<article class="settlement-card"><div class="settlement-heading"><div><strong>${escapeHtml(entry.label||t('unnamedPick'))}</strong><small>${escapeHtml(savedMeta(entry))}</small></div><span class="type-badge">${escapeHtml(t(entry.type))}</span></div><div class="entry-balls result-entry-balls">${entryBallMarkup(entry,result)}</div><div class="settlement-result"><span>${escapeHtml(t('actualResult'))}</span><strong>${escapeHtml(resultLine)}</strong>${settlement.grossDividendHkd!==null?`<small>${escapeHtml(t('grossDividend'))}: ${escapeHtml(money(settlement.grossDividendHkd))}</small>`:''}</div>${winners.length?`<table class="settlement-table"><thead><tr><th>${escapeHtml(t('division'))}</th><th>${escapeHtml(t('winningBreakdown'))}</th><th>${escapeHtml(t('dividend'))}</th></tr></thead><tbody>${winners.map((division)=>`<tr><td>${division.division}</td><td>${integer(division.count)}</td><td>${escapeHtml(money(division.dividendHkd))}</td></tr>`).join('')}</tbody></table>`:''}<p class="official-check">${escapeHtml(t('officialCheck'))}</p></article>`;
}

function renderHistoryCheck(){ const result=state.api?.recentResults?.find((item)=>item.id===state.selectedResultId); if(!result){elements['history-check-panel'].hidden=true;elements['history-check-panel'].innerHTML='';return;} const entries=state.savedEntries.filter((entry)=>entry.drawId===result.id); elements['history-check-panel'].hidden=false; elements['history-check-panel'].innerHTML=`<div class="history-check-heading"><div><p class="panel-kicker">${escapeHtml(t('resultFor',{draw:result.number}))}</p><h3>${escapeHtml(result.number)} · ${escapeHtml(dateLabel(result.drawDate))}</h3></div><div class="result-balls">${ballMarkup(result.mainNumbers,result.extraNumber)}</div></div>${entries.length?entries.map((entry)=>settlementMarkup(entry,result)).join(''):`<div class="empty-panel">${escapeHtml(t('noEntriesForDraw'))}</div>`}`; }
function renderHistory(){ const results=state.api?.recentResults||[]; if(!results.length){elements['official-history'].innerHTML=`<div class="empty-panel">${escapeHtml(t('noResults'))}</div>`;renderHistoryCheck();return;} elements['official-history'].innerHTML=results.map((result)=>{const count=state.savedEntries.filter((entry)=>entry.drawId===result.id).length;const active=result.id===state.selectedResultId;return `<button type="button" class="history-row" data-result-id="${escapeHtml(result.id)}" aria-expanded="${active}" aria-label="${escapeHtml(t('checkDraw',{draw:result.number}))}"><span class="history-heading"><strong>${escapeHtml(result.number)}</strong><span>${escapeHtml(dateLabel(result.drawDate))}${count?` · ${escapeHtml(t('savedForDraw',{count}))}`:''}</span></span><span class="result-balls">${ballMarkup(result.mainNumbers,result.extraNumber)}</span></button>`;}).join('');renderHistoryCheck(); }

function renderSimulator(){ const current=state.simulatorHistory[0];elements['simulator-balls'].innerHTML=current?ballMarkup(current.mainNumbers,current.extraNumber):'';elements['simulator-history'].innerHTML=state.simulatorHistory.length?state.simulatorHistory.map((draw,index)=>`<div class="sim-history-row"><span>${String(state.simulatorHistory.length-index).padStart(2,'0')}</span><span class="result-balls">${ballMarkup(draw.mainNumbers,draw.extraNumber)}</span></div>`).join(''):`<p class="empty-panel">${escapeHtml(t('noSimulation'))}</p>`;elements['run-simulator'].disabled=state.simulatorRunning; }
function runSimulator(){if(state.simulatorRunning)return;state.simulatorRunning=true;elements['simulator-status'].textContent=t('drawing');state.simulatorHistory.unshift(createSimulatedDraw());state.simulatorHistory=state.simulatorHistory.slice(0,20);renderSimulator();const finish=()=>{if(state.simulatorTimer)clearInterval(state.simulatorTimer);state.simulatorRunning=false;state.simulatorTimer=null;renderSimulator();elements['simulator-status'].textContent=t('drawComplete');};if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}state.simulatorTimer=setInterval(()=>{state.simulatorHistory[0]=createSimulatedDraw();renderSimulator();},80);setTimeout(finish,1200);}

function applyLanguage(){document.documentElement.lang=state.language==='zh'?'zh-HK':'en';document.querySelectorAll('[data-i18n]').forEach((node)=>{node.textContent=t(node.dataset.i18n);});document.querySelectorAll('[data-i18n-label]').forEach((node)=>node.setAttribute('aria-label',t(node.dataset.i18nLabel)));document.querySelectorAll('[data-language]').forEach((button)=>button.setAttribute('aria-pressed',String(button.dataset.language===state.language)));renderOfficial();renderCandidates();renderQuickPickStage();renderSimulator();persist();elements['picker-status'].textContent='';elements['simulator-status'].textContent='';elements['storage-status'].textContent=state.storageUnavailable?t('storageProblem'):state.invalidStoredCount?t('invalidStored',{count:state.invalidStoredCount}):state.migratedCount?t('migratedStored',{count:state.migratedCount}):'';}

document.addEventListener('click',(event)=>{
  const language=event.target.closest('[data-language]');if(language){state.language=language.dataset.language;applyLanguage();return;}
  const tab=event.target.closest('[data-entry-type]');if(tab){state.entryType=tab.dataset.entryType;state.selections.clear();state.bankers.clear();state.legs.clear();state.candidates=[];renderBuilder();renderCandidates();return;}
  const stake=event.target.closest('[data-unit-stake]');if(stake){state.unitStakeHkd=Number(stake.dataset.unitStake);renderBuilder();return;}
  const role=event.target.closest('[data-banker-role]');if(role){state.bankerRole=role.dataset.bankerRole;renderBuilder();return;}
  const numberButton=event.target.closest('[data-number]');if(numberButton){const number=Number(numberButton.dataset.number);if(state.entryType==='banker'){if(state.bankers.delete(number)||state.legs.delete(number)){}else if(state.bankerRole==='banker'&&state.bankers.size<state.bankerTarget)state.bankers.add(number);else if(state.bankerRole==='leg'&&state.legs.size<state.legTarget)state.legs.add(number);}else if(!state.selections.delete(number))state.selections.add(number);renderBuilder();return;}
  const batch=event.target.closest('[data-count]');if(batch){runQuickPick(Number(batch.dataset.count));return;}
  const candidate=event.target.closest('[data-candidate-action]');if(candidate){const numbers=state.candidates[Number(candidate.dataset.index)];const entry={type:'single',unitStakeHkd:10,selections:numbers,bankers:[],legs:[]};candidate.dataset.candidateAction==='save'?saveEntry(entry):copyText(copyEntry(entry));return;}
  const saved=event.target.closest('[data-saved-action]');if(saved){const index=state.savedEntries.findIndex((entry)=>entry.id===saved.dataset.id);if(index<0)return;const entry=state.savedEntries[index];if(saved.dataset.savedAction==='delete')state.savedEntries.splice(index,1);else if(saved.dataset.savedAction==='assign'&&state.api?.nextDraw){const assigned={...entry,drawId:state.api.nextDraw.id,drawNumber:state.api.nextDraw.number,drawDate:state.api.nextDraw.drawDate};if(state.savedEntries.some((item,otherIndex)=>otherIndex!==index&&entrySignature(item)===entrySignature(assigned))){elements['storage-status'].textContent=t('entryExists');return;}Object.assign(entry,assigned);}else if(saved.dataset.savedAction==='copy'){copyText(copyEntry(entry));return;}persist();renderSaved();renderHistory();return;}
  const history=event.target.closest('[data-result-id]');if(history){state.selectedResultId=state.selectedResultId===history.dataset.resultId?null:history.dataset.resultId;renderHistory();if(state.selectedResultId)elements['history-check-panel'].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
});

document.addEventListener('change',(event)=>{if(event.target.matches('[data-label-id]')){const entry=state.savedEntries.find((item)=>item.id===event.target.dataset.labelId);if(entry){entry.label=event.target.value.replace(/\s+/g,' ').trim().slice(0,50);persist();renderSaved();}}});
function clampInput(node,minimum,maximum){const value=Math.min(maximum,Math.max(minimum,Number.parseInt(node.value,10)||minimum));node.value=value;return value;}
elements['multiple-count'].addEventListener('input',()=>{state.multipleTarget=clampInput(elements['multiple-count'],7,49);state.selections=new Set([...state.selections].slice(0,state.multipleTarget));renderBuilder();});
elements['banker-count'].addEventListener('input',()=>{state.bankerTarget=clampInput(elements['banker-count'],1,5);state.legTarget=Math.max(7-state.bankerTarget,Math.min(49-state.bankerTarget,state.legTarget));state.bankers=new Set([...state.bankers].slice(0,state.bankerTarget));state.legs=new Set([...state.legs].slice(0,state.legTarget));renderBuilder();});
elements['leg-count'].addEventListener('input',()=>{state.legTarget=clampInput(elements['leg-count'],7-state.bankerTarget,49-state.bankerTarget);state.legs=new Set([...state.legs].slice(0,state.legTarget));renderBuilder();});
elements['clear-selection'].addEventListener('click',()=>{state.selections.clear();state.bankers.clear();state.legs.clear();renderBuilder();});
elements['random-fill'].addEventListener('click',()=>{if(state.entryType==='single')state.selections=new Set(fillRandomNumbers([...state.selections],6));else if(state.entryType==='multiple')state.selections=new Set(fillRandomNumbers([...state.selections],state.multipleTarget));else{const bankers=fillRandomNumbers([...state.bankers],state.bankerTarget,[...state.legs]);const legs=fillRandomNumbers([...state.legs],state.legTarget,bankers);state.bankers=new Set(bankers);state.legs=new Set(legs);}renderBuilder();});
elements['save-manual'].addEventListener('click',()=>saveEntry(currentEntry()));
elements['save-all'].addEventListener('click',()=>{let count=0;for(const numbers of state.candidates)if(saveEntry({type:'single',unitStakeHkd:10,selections:numbers,bankers:[],legs:[]},true))count+=1;elements['picker-status'].textContent=count?t('savedMany',{count}):t('entryExists');});
elements['copy-all'].addEventListener('click',()=>copyText(state.candidates.map((numbers)=>formatPick(numbers)).join('\n')));
elements['run-simulator'].addEventListener('click',runSimulator);elements['clear-simulator'].addEventListener('click',()=>{state.simulatorHistory=[];renderSimulator();elements['simulator-status'].textContent=t('simulatorCleared');});

applyLanguage();loadOfficial();
