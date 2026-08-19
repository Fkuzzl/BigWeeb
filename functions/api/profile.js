import {cachedResponse, githubFetch, json, logApiFailure, missingUsername, username} from '../shared/github.js';

export async function onRequestGet(context) {
  if (missingUsername(context.env)) return json({error:'GITHUB_USERNAME is not configured'}, 503);
  return cachedResponse(context, '/api/profile', 3600, async () => {
    try {
      const account = username(context.env);
      const profile = await githubFetch(`/users/${encodeURIComponent(account)}`, context.env);
      return json({login:profile.login, avatarUrl:profile.avatar_url, bio:profile.bio || '', profileUrl:profile.html_url});
    } catch (error) {
      logApiFailure('profile', error);
      return json({error:'GitHub profile unavailable'}, 502);
    }
  });
}
