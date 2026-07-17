const content = window.SITE_CONTENT;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function linkMarkup(link) {
  const external = link.url.startsWith("http");
  return `<a href="${link.url}"${external ? ' target="_blank" rel="noreferrer"' : ""}>${link.label}</a>`;
}

function renderProfile() {
  $$('[data-name]').forEach((el) => { el.textContent = content.profile.name; });
  $('[data-name-en]').textContent = content.profile.nameEn;
  $('[data-role]').textContent = content.profile.role;
  $('[data-updated]').textContent = content.profile.updated;
  $('#bio').innerHTML = content.profile.bio.map((paragraph) => `<p>${paragraph}</p>`).join("");
  $('#profile-links').innerHTML = content.profile.links.map(linkMarkup).join('<span aria-hidden="true">/</span>');
  const email = $('[data-email-link]');
  email.href = `mailto:${content.profile.email}`;
  email.textContent = content.profile.email;
}

function renderAreas() {
  $('#research-areas').innerHTML = content.researchAreas.map((area, index) => `
    <article><span>0${index + 1}</span><div><h3>${area.title}</h3><p>${area.description}</p></div></article>
  `).join("");
}

function renderNews() {
  $('#news-list').innerHTML = content.news.map((item) => `
    <a class="news-item" href="${item.link}"><time>${item.date}</time><span>${item.text}</span><b aria-hidden="true">↗</b></a>
  `).join("");
}

function renderExperience() {
  $('#experience-list').innerHTML = content.experience.map((item) => `
    <article><time>${item.period}</time><div><h3>${item.title}</h3><p class="place">${item.place}</p><p>${item.detail}</p></div></article>
  `).join("");
}

function publicationMarkup(item) {
  return `<article class="publication" data-category="${item.category}">
    <img src="${item.image}" alt="${item.title}的缩略图占位" />
    <div class="publication-copy">
      <div class="publication-meta"><span>${item.year}</span><span>${item.category}</span></div>
      <h3>${item.title}</h3>
      <p class="authors">${item.authors}</p>
      <p class="venue">${item.venue}</p>
      <p>${item.description}</p>
      <div class="paper-links">${item.links.map(linkMarkup).join("")}</div>
    </div>
  </article>`;
}

function renderPublications(filter = "全部") {
  const items = filter === "全部" ? content.publications : content.publications.filter((item) => item.category === filter);
  $('#publication-list').innerHTML = items.map(publicationMarkup).join("");
}

function setupFilters() {
  const categories = ["全部", ...new Set(content.publications.map((item) => item.category))];
  const wrap = $('#publication-filters');
  wrap.innerHTML = categories.map((category, index) => `<button type="button" class="filter-button${index === 0 ? " is-active" : ""}" data-filter="${category}">${category}</button>`).join("");
  wrap.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    $$('.filter-button', wrap).forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    renderPublications(button.dataset.filter);
  });
}

function setupMenu() {
  const button = $('.menu-button');
  const nav = $('#site-nav');
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });
  nav.addEventListener('click', () => {
    button.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  });
}

renderProfile();
renderAreas();
renderNews();
renderExperience();
setupFilters();
renderPublications();
setupMenu();
$('#year').textContent = new Date().getFullYear();
