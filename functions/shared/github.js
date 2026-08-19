const API_ROOT = 'https://api.github.com';
const API_VERSION = '2026-03-10';
const DEFAULT_STALE_SECONDS = 7 * 24 * 60 * 60;

export function username(env) {
  return String(env.GITHUB_USERNAME || '').trim();
}

export function hasToken(env) {
  return Boolean(String(env.GITHUB_TOKEN || '').trim());
}

export function githubHeaders(env, extra = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': API_VERSION,
    'User-Agent': 'bigweeb-pages',
    ...extra,
  };
  if (hasToken(env)) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  return headers;
}

export async function githubFetch(path, env) {
  const response = await fetch(`${API_ROOT}${path}`, {headers: githubHeaders(env)});
  if (!response.ok) throw githubError(response);
  return response.json();
}

export async function githubGraphql(query, variables, env) {
  if (!hasToken(env)) throw new Error('GITHUB_TOKEN is not configured');
  const response = await fetch(`${API_ROOT}/graphql`, {
    method: 'POST',
    headers: githubHeaders(env, {'Content-Type':'application/json'}),
    body: JSON.stringify({query, variables}),
  });
  if (!response.ok) throw githubError(response);
  const payload = await response.json();
  if (payload.errors?.length) {
    const error = new Error('GitHub GraphQL request failed');
    error.details = payload.errors.map(({type, message}) => ({type, message}));
    throw error;
  }
  return payload.data;
}

function githubError(response) {
  const error = new Error(`GitHub request failed with status ${response.status}`);
  error.status = response.status;
  error.rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
  error.rateLimitReset = response.headers.get('x-ratelimit-reset');
  return error;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type':'application/json; charset=utf-8',
      'x-content-type-options':'nosniff',
      ...(status >= 400 ? {'cache-control':'no-store'} : {}),
      ...headers,
    },
  });
}

export function missingUsername(env) {
  return !username(env);
}

export async function ownerRepositories(env) {
  const account = username(env);
  if (!account) throw new Error('GITHUB_USERNAME is not configured');
  const repositories = await githubFetch(`/users/${encodeURIComponent(account)}/repos?type=owner&sort=updated&direction=desc&per_page=100`, env);
  return repositories.filter((repo) => repo.owner?.login?.toLowerCase() === account.toLowerCase() && !repo.fork && repo.visibility === 'public' && !repo.disabled);
}

export async function cachedResponse(context, key, freshSeconds, loader, staleSeconds = DEFAULT_STALE_SECONDS) {
  const cache = caches.default;
  const cacheKey = new Request(new URL(key, context.request.url).toString(), {method:'GET'});
  const cached = await cache.match(cacheKey);
  const cachedAt = Number(cached?.headers.get('x-data-cached-at') || 0);
  const ageSeconds = cachedAt ? (Date.now() - cachedAt) / 1000 : Number.POSITIVE_INFINITY;

  if (cached && ageSeconds <= freshSeconds) return cached;

  const response = await loader();
  if (response.ok) {
    const prepared = new Response(response.body, response);
    prepared.headers.set('cache-control', `public, max-age=${freshSeconds}, s-maxage=${staleSeconds}, stale-if-error=${staleSeconds}`);
    prepared.headers.set('x-data-cached-at', String(Date.now()));
    const cacheWrite = cache.put(cacheKey, prepared.clone());
    if (typeof context.waitUntil === 'function') context.waitUntil(cacheWrite);
    else await cacheWrite;
    return prepared;
  }

  if (cached) {
    const stale = new Response(cached.body, cached);
    stale.headers.set('cache-control', 'public, max-age=60, s-maxage=300');
    stale.headers.set('warning', '110 - "Response is stale"');
    stale.headers.set('x-data-source', 'stale-cache');
    return stale;
  }
  return response;
}

export function logApiFailure(route, error) {
  console.error(JSON.stringify({event:'github_api_failure', route, status:error?.status || null, message:error?.message || 'Unknown error'}));
}
