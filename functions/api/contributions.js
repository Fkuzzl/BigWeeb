import {cachedResponse, githubGraphql, hasToken, json, logApiFailure, missingUsername, username} from '../shared/github.js';

const query = `query Contributions($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel date}}}}}}`;
const levels = {NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};

export async function onRequestGet(context) {
  if (missingUsername(context.env) || !hasToken(context.env)) return json({error:'GitHub username and token are required'}, 503);
  return cachedResponse(context, '/api/contributions', 3600, async () => {
    try {
      const data = await githubGraphql(query, {login:username(context.env)}, context.env);
      const calendar = data?.user?.contributionsCollection?.contributionCalendar;
      if (!calendar) return json({error:'Contribution calendar unavailable'}, 502);
      const days = calendar.weeks.flatMap((week) => week.contributionDays.map((day) => ({date:day.date,count:day.contributionCount,level:levels[day.contributionLevel] ?? 0})));
      return json({totalContributions:calendar.totalContributions, period:'Public activity', days});
    } catch (error) {
      logApiFailure('contributions', error);
      return json({error:'GitHub contribution data unavailable'}, 502);
    }
  });
}
