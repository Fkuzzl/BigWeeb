const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, {year:'numeric', month:'short', day:'numeric'}).format(new Date(value)) : 'Recently updated';
const formatDateTime = (value) => value ? new Intl.DateTimeFormat(undefined, {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}).format(new Date(value)) : 'recently';

function renderQuote(data) {
  const quote = $('#quote-text');
  quote.closest('blockquote').setAttribute('aria-busy', 'false');
  if (!data?.available || !data.quote || !data.author) {
    quote.textContent = "Today's wisdom has taken the day off.";
    return;
  }
  quote.textContent = data.quote;
  $('#quote-author').textContent = data.author;
  $('#quote-credit').hidden = false;
  const date = $('#quote-date');
  if (data.date) {
    date.dateTime = data.date;
    date.textContent = new Intl.DateTimeFormat(undefined, {weekday:'long', month:'long', day:'numeric', timeZone:'UTC'}).format(new Date(`${data.date}T00:00:00Z`));
  }
  const source = $('#quote-source');
  source.href = data.sourceUrl;
  source.hidden = false;
}

function renderProfile(profile) {
  if (!profile) { $('#profile-state').textContent = 'Profile unavailable'; return; }
  $('#profile-state').textContent = 'Public profile';
  $('#profile-login').textContent = `@${profile.login}`;
  $('#profile-bio').textContent = profile.bio || 'Public projects, experiments, and evidence that tabs were opened.';
  $('#profile-link').href = profile.profileUrl;
  $('#profile-link').hidden = false;
  const avatar = $('#profile-avatar'); avatar.src = profile.avatarUrl; avatar.alt = `Avatar for @${profile.login}`; avatar.hidden = false; $('#avatar-fallback').hidden = true;
}

function renderContributions(data) {
  const grid = $('#contribution-grid'); grid.replaceChildren();
  if (!data?.days?.length) { $('#contribution-message').textContent = 'GitHub activity is unavailable right now. The curtain appears stuck.'; return; }
  $('#contribution-total').textContent = `${data.totalContributions ?? 0}`;
  $('#contribution-period').textContent = data.period || 'Public activity';
  data.days.slice(-371).forEach((day) => { const cell = document.createElement('span'); cell.className = 'contribution-day'; cell.dataset.level = String(day.level ?? 0); cell.title = `${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`; cell.setAttribute('aria-label', cell.title); grid.append(cell); });
  $('#contribution-message').textContent = 'Darker squares indicate more public activity.';
}

function renderStress(data) {
  const value = Number(data?.stressIndex);
  if (!Number.isFinite(value) || value < 0 || value > 100) return;
  const rounded = Math.round(value);
  const remaining = Math.max(0, Math.round(Number(data.remainingPercent)));
  const description = rounded < 25 ? 'Quiet' : rounded < 50 ? 'Comfortable' : rounded < 75 ? 'Busy' : 'Under pressure';
  const meter = $('#stress-meter');
  meter.value = rounded;
  meter.hidden = false;
  meter.setAttribute('aria-valuetext', `${rounded} out of 100, ${description}`);
  $('#stress-value').textContent = `${rounded}`;
  $('#stress-message').innerHTML = `<strong>${escapeHtml(description)}.</strong> ${remaining}% of the weekly allowance remains.`;
  const updatedTime = Date.parse(data.updatedAt);
  const isStale = Number.isFinite(updatedTime) && Date.now() - updatedTime > 2.5 * 60 * 60 * 1000;
  $('#stress-freshness').textContent = data.updatedAt
    ? `${isStale ? 'Stale · last sync' : 'Updated'} ${formatDateTime(data.updatedAt)}`
    : 'Recently updated';
}

function renderStack(data) {
  const list = $('#stack-list'); list.replaceChildren();
  if (!data?.languages?.length) { list.innerHTML = '<p class="empty-state">Language data is unavailable right now. The counting machine has opinions.</p>'; return; }
  data.languages.forEach((language) => {
    const row = document.createElement('div');
    const name = document.createElement('span');
    const bar = document.createElement('progress');
    const percentage = document.createElement('span');
    row.className = 'stack-row';
    name.className = 'stack-name';
    name.textContent = language.name;
    bar.className = 'stack-track';
    bar.max = 100;
    bar.value = Math.max(0, Math.min(Number(language.percentage) || 0, 100));
    bar.setAttribute('aria-label', `${language.name}: ${language.percentage.toFixed(1)} percent`);
    percentage.className = 'stack-percentage';
    percentage.textContent = `${language.percentage.toFixed(1)}%`;
    row.append(name, bar, percentage);
    list.append(row);
  });
}

function renderProjects(projects) {
  const grid = $('#project-grid'); grid.replaceChildren();
  if (!projects?.length) { grid.innerHTML = '<p class="empty-state">GitHub is offstage. Connect a public username to bring the latest projects back.</p>'; return; }
  projects.forEach((project) => {
    const article = document.createElement('article');
    article.className = 'project';
    const mark = (project.name || '?').slice(0, 1).toUpperCase();
    article.innerHTML = `<div class="project-cover" data-mark="${escapeHtml(mark)}"></div><div class="project-meta"><span>${escapeHtml(project.language || 'Project')}</span><span>${escapeHtml(formatDate(project.updatedAt))}</span></div><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.description || 'Public work in progress. Probably with opinions.')}</p><a class="project-link" href="${escapeHtml(project.htmlUrl)}" target="_blank" rel="noreferrer">Open repository →</a>`;
    if (project.image) {
      const cover = article.querySelector('.project-cover');
      const image = document.createElement('img');
      image.src = project.image;
      image.alt = `Illustrated cover for ${project.name}`;
      image.addEventListener('load', () => cover.classList.add('has-image'));
      image.addEventListener('error', () => image.remove());
      cover.prepend(image);
    }
    grid.append(article);
  });
}

async function getJson(path) { const response = await fetch(path, {headers: {'Accept':'application/json'}}); if (!response.ok) throw new Error(`${path} returned ${response.status}`); return response.json(); }
async function loadSiteData() {
  const [quote, profile, contributions, stress, stack, repos] = await Promise.allSettled([getJson('/api/quote'), getJson('/api/profile'), getJson('/api/contributions'), getJson('/api/stress'), getJson('/api/stack'), getJson('/api/repos')]);
  renderQuote(quote.status === 'fulfilled' ? quote.value : null);
  if (profile.status === 'fulfilled') renderProfile(profile.value); else { $('#profile-state').textContent = 'Add GitHub configuration'; $('#profile-bio').textContent = 'Set the public username in the Cloudflare Pages environment to load profile details.'; }
  if (contributions.status === 'fulfilled') renderContributions(contributions.value); else renderContributions(null);
  if (stress.status === 'fulfilled') renderStress(stress.value);
  if (stack.status === 'fulfilled') renderStack(stack.value); else renderStack(null);
  if (repos.status === 'fulfilled') renderProjects(repos.value.repositories); else renderProjects(null);
}
loadSiteData();
