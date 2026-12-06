'use strict';

const app = document.getElementById('app');
const siteTitle = 'Air Dry Clay Ideas';
const avatar = './assets/blog-avatar.png';
const storageKey = 'air-dry-clay-ideas-saved';
const categories = ['All projects', ...new Set(posts.map(post => post.category))];
let category = categories[0];
let search = '';
const pages = {
  about: ['About the blog', '<p>Air Dry Clay Ideas is a collection of decorative projects you can make at home with a few everyday tools. The project images illustrate the designs. Use the photos to choose shapes, colors, and details, then make the pieces your own.</p>'],
  contact: ['Contact', '<p>The blog owner can add a contact address here.</p>'],
  privacy: ['Privacy', '<p>The Saved feature stores project IDs in this browser. You can remove saved projects at any time. The page requests its display fonts from Google Fonts when an internet connection is available.</p>'],
  terms: ['Terms', '<p>These guides are for decorative crafts. Follow the directions supplied with your clay, paints, finishes, and tools. The photos are project illustrations.</p>']
};

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function picture(post, attributes = '') {
  return '<img src="' + escapeHTML(post.image) + '" alt="' + escapeHTML(post.alt) + '" width="' +
    post.width + '" height="' + post.height + '" ' + attributes + '>';
}

function card(post) {
  return `
    <article class="card">
      <a href="#${post.id}" aria-labelledby="title-${post.id}">
        <div class="card-image">${picture(post, 'loading="lazy"')}</div>
        <div class="card-copy">
          <small>${escapeHTML(post.category)} · ${escapeHTML(post.level)}</small>
          <h3 id="title-${post.id}">${escapeHTML(post.title)}</h3>
          <p>${escapeHTML(post.summary)}</p>
          <span class="read-link">Read the guide <span aria-hidden="true">↗</span></span>
        </div>
      </a>
    </article>`;
}

function renderCards() {
  const query = search.trim().toLowerCase();
  const matches = posts.filter(post =>
    (category === categories[0] || post.category === category) &&
    [post.title, post.category, post.summary, ...post.tags].join(' ').toLowerCase().includes(query));
  document.getElementById('project-grid').innerHTML = matches.length
    ? matches.map(card).join('')
    : '<p>No projects match. Try a different search or category.</p>';
  document.getElementById('result-count').textContent = matches.length + (matches.length === 1 ? ' project' : ' projects');
  app.querySelectorAll('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });
}

function renderHome() {
  const featured = posts[0];
  app.innerHTML = `
    <section class="hero wrap" aria-labelledby="hero-title">
      <div class="hero-copy">
        <h1 id="hero-title">Air Dry<br>Clay <em>Ideas</em></h1>
        <p>Shape something lovely with a little clay. Six projects for your home, your desk, and the people you make things for.</p>
        <a class="button" href="#projects">Explore the projects <span aria-hidden="true">↘</span></a>
      </div>
      <a class="hero-image" href="#${featured.id}" aria-label="Read the Botanical Ring Dish guide">
        ${picture(featured, 'fetchpriority="high"')}
        <span>${escapeHTML(featured.title)} ↗</span>
      </a>
    </section>
    <section class="project-section" id="projects" aria-labelledby="library-title">
      <div class="wrap">
        <div class="section-head">
          <div>
            <h2 id="library-title" tabindex="-1">The project library</h2>
            <p>Pick a project and follow the guide at your own pace.</p>
          </div>
        </div>
        <div class="tools">
          <div class="filters" role="group" aria-label="Filter by project category">
            ${categories.map(item => '<button class="pill" type="button" data-filter="' + escapeHTML(item) + '">' + escapeHTML(item) + '</button>').join('')}
          </div>
          <label><span class="sr-only">Search projects</span><input class="search" type="search" id="search" placeholder="Search projects" value="${escapeHTML(search)}"></label>
        </div>
        <p id="result-count" class="results" aria-live="polite"></p>
        <div class="grid" id="project-grid"></div>
      </div>
    </section>
    <section class="wrap studio" aria-labelledby="studio-title">
      <div><h2 id="studio-title">First time working with clay?</h2>
        <p>Start with the ring dish. You’ll practice rolling an even slab, pressing in a leaf, and shaping a soft rim.</p>
      </div>
      <a class="button" href="#${featured.id}">Make the ring dish <span aria-hidden="true">↗</span></a>
    </section>`;
  renderCards();
  app.querySelector('.filters').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (button) {
      category = button.dataset.filter;
      renderCards();
    }
  });
  document.getElementById('search').addEventListener('input', event => {
    search = event.target.value;
    renderCards();
  });
}

function savedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function renderSaved() {
  const ids = savedIds();
  const saved = posts.filter(post => ids.includes(post.id));
  app.innerHTML = `
    <section class="wrap saved-page">
      <div class="section-head"><div><h2>Saved projects</h2><p>Projects you’ve saved in this browser.</p></div></div>
      <div class="grid">${saved.length ? saved.map(card).join('') : '<p>Save a project from its guide to see it here.</p>'}</div>
      <a class="back" href="#projects">← Browse projects</a>
    </section>`;
}

function renderPost(post) {
  const saved = savedIds().includes(post.id);
  app.innerHTML = `
    <div class="wrap">
      <a class="back" href="#projects">← All projects</a>
      <article class="article">
        <header class="article-header">
          <p class="eyebrow">${escapeHTML(post.category)} · ${escapeHTML(post.level)}</p>
          <h1>${escapeHTML(post.title)}</h1>
          <p class="byline"><img src="${avatar}" alt="" width="32" height="32">${siteTitle} · ${escapeHTML(post.date)} · ${post.readTime} min read</p>
        </header>
        ${picture(post, 'class="article-cover"')}
        <div class="article-actions">
          <button type="button" id="save-project" aria-pressed="${saved}">${saved ? 'Saved · Remove' : 'Save this project'}</button>
          <button type="button" id="copy-link">Copy link</button>
          <button type="button" id="print-project">Print guide</button>
        </div>
        <p class="notice" id="notice" role="status"></p>
        <div class="article-body">${post.content}</div>
        <a class="button" href="#projects">Browse more projects</a>
      </article>
    </div>`;
  const notice = document.getElementById('notice');
  document.getElementById('save-project').addEventListener('click', event => {
    const button = event.currentTarget;
    const ids = savedIds();
    const wasSaved = ids.includes(post.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify(wasSaved ? ids.filter(id => id !== post.id) : [...ids, post.id]));
      button.textContent = wasSaved ? 'Save this project' : 'Saved · Remove';
      button.setAttribute('aria-pressed', String(!wasSaved));
      notice.textContent = wasSaved ? 'Project removed from Saved.' : 'Project saved in this browser.';
    } catch {
      notice.textContent = 'Browser storage is unavailable. You can bookmark the guide.';
    }
  });
  document.getElementById('copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      notice.textContent = 'Project link copied.';
    } catch {
      notice.textContent = 'Copy the project address from your browser’s address bar.';
    }
  });
  document.getElementById('print-project').addEventListener('click', () => window.print());
}

function route(focusContent = false) {
  const key = location.hash.slice(1);
  const post = posts.find(item => item.id === key);
  let title = '';
  if (!key || key === 'projects') {
    if (!document.getElementById('projects')) renderHome();
  } else if (post) {
    title = post.title;
    renderPost(post);
  } else if (key === 'saved') {
    title = 'Saved projects';
    renderSaved();
  } else {
    const page = Object.hasOwn(pages, key) ? pages[key] : ['Page not found', '<p>Explore the <a href="#projects">project library</a>.</p>'];
    [title] = page;
    app.innerHTML = '<div class="wrap"><a class="back" href="#">← Home</a><article class="simple-page"><h1>' + page[0] + '</h1>' + page[1] + '</article></div>';
  }
  document.title = title ? title + ' | ' + siteTitle : siteTitle;
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === (post ? 'projects' : key)) {
      link.setAttribute('aria-current', key === 'projects' ? 'location' : 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  if (key === 'projects') {
    if (focusContent) document.getElementById('library-title').focus({preventScroll: true});
    document.getElementById('projects').scrollIntoView();
  } else {
    if (focusContent) app.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  app.focus();
  app.scrollIntoView();
});
window.addEventListener('hashchange', () => route(true));
route();