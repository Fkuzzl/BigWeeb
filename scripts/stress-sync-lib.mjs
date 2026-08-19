const WEEK_MINUTES = 7 * 24 * 60;

function validWindow(window) {
  return window
    && Number(window.windowDurationMins) === WEEK_MINUTES
    && Number.isFinite(Number(window.usedPercent))
    && Number(window.usedPercent) >= 0
    && Number(window.usedPercent) <= 100;
}

export function findWeeklyUsage(result) {
  const candidates = [];
  const add = (window, priority) => {
    if (validWindow(window)) candidates.push({window, priority});
  };

  add(result?.rateLimits?.secondary, 0);
  add(result?.rateLimits?.primary, 1);

  for (const limit of Object.values(result?.rateLimitsByLimitId || {})) {
    add(limit?.secondary, 2);
    add(limit?.primary, 3);
  }

  candidates.sort((left, right) => left.priority - right.priority);
  if (!candidates.length) {
    throw new Error('Codex did not return a weekly rate-limit window.');
  }

  return Number(candidates[0].window.usedPercent);
}

export function publicStressRecord(usedPercent, now = new Date()) {
  const value = Number(usedPercent);
  if (!Number.isFinite(value) || value < 0 || value > 100 || !Number.isFinite(now.getTime())) {
    throw new Error('Cannot create a public stress record from invalid data.');
  }

  return {
    usedPercent: Math.round(value * 10) / 10,
    updatedAt: now.toISOString(),
  };
}
