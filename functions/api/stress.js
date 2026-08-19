import {json} from '../shared/github.js';

const KEY = 'codex-weekly';

export async function onRequestGet(context) {
  if (!context.env.STRESS_INDEX?.get) return json({available:false}, 200, {'cache-control':'public, max-age=300, s-maxage=3600'});

  try {
    const record = await context.env.STRESS_INDEX.get(KEY, {type:'json', cacheTtl:60});
    const usedPercent = Number(record?.usedPercent);
    const updatedAt = String(record?.updatedAt || '');
    if (!Number.isFinite(usedPercent) || usedPercent < 0 || usedPercent > 100 || !Number.isFinite(Date.parse(updatedAt))) {
      return json({error:'Stress index is unavailable'}, 503);
    }

    const stressIndex = Math.round(usedPercent);
    return json({
      stressIndex,
      remainingPercent:100 - stressIndex,
      updatedAt:new Date(updatedAt).toISOString(),
    }, 200, {'cache-control':'public, max-age=300, s-maxage=3600'});
  } catch (error) {
    console.error(JSON.stringify({event:'stress_index_failure', message:error?.message || 'Unknown error'}));
    return json({error:'Stress index is unavailable'}, 503);
  }
}
