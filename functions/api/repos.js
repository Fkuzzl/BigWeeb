import {cachedResponse, json, logApiFailure, missingUsername, ownerRepositories} from '../shared/github.js';

const imageFor = (name) => `/assets/projects/${encodeURIComponent(name)}.webp`;

export async function onRequestGet(context) {
  if (missingUsername(context.env)) return json({repositories:[], error:'GITHUB_USERNAME is not configured'}, 503);
  return cachedResponse(context, '/api/repos', 900, async () => {
    try {
      const repositories = (await ownerRepositories(context.env)).slice(0,3).map((repo) => ({
        name:repo.name,
        description:repo.description || '',
        htmlUrl:repo.html_url,
        language:repo.language,
        updatedAt:repo.updated_at,
        image:imageFor(repo.name),
      }));
      return json({repositories});
    } catch (error) {
      logApiFailure('repos', error);
      return json({repositories:[], error:'GitHub repositories unavailable'}, 502);
    }
  });
}
