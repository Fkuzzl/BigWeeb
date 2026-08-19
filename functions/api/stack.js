import {cachedResponse, githubGraphql, hasToken, json, logApiFailure, missingUsername, username} from '../shared/github.js';

const REPOSITORIES_PER_PAGE = 50;
const MAX_PAGES = 40;
const query = `query LanguageShare($login:String!,$cursor:String){
  user(login:$login){
    repositories(first:50,after:$cursor,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,orderBy:{field:UPDATED_AT,direction:DESC}){
      pageInfo{hasNextPage endCursor}
      nodes{
        isDisabled
        languages(first:100,orderBy:{field:SIZE,direction:DESC}){
          pageInfo{hasNextPage}
          edges{size node{name}}
        }
      }
    }
  }
}`;

export async function onRequestGet(context) {
  if (missingUsername(context.env) || !hasToken(context.env)) return json({languages:[], error:'GitHub username and token are required'}, 503);
  return cachedResponse(context, '/api/stack', 3600, async () => {
    try {
      const totals = new Map();
      let cursor = null;
      let repositoryCount = 0;
      let complete = true;

      for (let page=0; page<MAX_PAGES; page++) {
        const data = await githubGraphql(query, {login:username(context.env), cursor}, context.env);
        const repositories = data?.user?.repositories;
        if (!repositories) throw new Error('GitHub user was not found');
        for (const repository of repositories.nodes.filter((item) => !item.isDisabled)) {
          repositoryCount++;
          if (repository.languages.pageInfo.hasNextPage) complete = false;
          for (const edge of repository.languages.edges) totals.set(edge.node.name, (totals.get(edge.node.name) || 0) + edge.size);
        }
        if (!repositories.pageInfo.hasNextPage) break;
        cursor = repositories.pageInfo.endCursor;
        if (page === MAX_PAGES - 1) complete = false;
      }

      const totalBytes = [...totals.values()].reduce((sum,value) => sum+value,0);
      const ranked = [...totals.entries()].sort((left,right) => right[1]-left[1]);
      const top = ranked.slice(0,5);
      const other = ranked.slice(5).reduce((sum,[,bytes]) => sum+bytes,0);
      const languages = top.map(([name,bytes]) => ({name,percentage:totalBytes?(bytes/totalBytes)*100:0}));
      if (other>0) languages.push({name:'Other',percentage:(other/totalBytes)*100});
      return json({languages,totalBytes,repositoryCount,complete,repositoryPageSize:REPOSITORIES_PER_PAGE});
    } catch (error) {
      logApiFailure('stack', error);
      return json({languages:[], error:'GitHub language data unavailable'}, 502);
    }
  });
}
