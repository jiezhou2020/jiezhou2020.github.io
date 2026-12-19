const select = selector => document.querySelector(selector);
const posts = [];
const search = select('input');
const archive = select('#archive');
const reader = select('#reader');
const root = document.documentElement;
const blogTitle = document.title;
let category = '全部';

root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { root.dataset.theme = localStorage.getItem('blog-theme') || root.dataset.theme; } catch {}
select('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('blog-theme', root.dataset.theme); } catch {}
};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function metadata(post) {
  const minutes = Math.ceil(post.textContent.replace(/\s/g, '').length / 300);
  const meta = element('div', '');
  meta.className = 'meta';
  const date = element('time', post.dataset.date.replaceAll('-', '.'));
  date.dateTime = post.dataset.date;
  meta.append(element('span', post.dataset.category), '·', date, '·', `${minutes} 分钟`);
  return meta;
}

function listPosts() {
  const list = select('#list');
  list.replaceChildren();
  for (const button of select('#filters').children) {
    button.setAttribute('aria-pressed', button.textContent === category);
  }
  const query = search.value.trim().toLowerCase();
  for (const post of posts) {
    if (category !== '全部' && category !== post.dataset.category) continue;
    if (!post.textContent.toLowerCase().includes(query)) continue;
    const entry = element('a', '');
    entry.className = 'entry';
    entry.href = `#${post.id}`;
    entry.append(element('h2', post.querySelector('h1').textContent),
      element('p', post.querySelector('p')?.textContent.slice(0, 130) || ''), metadata(post));
    list.append(entry);
  }
  if (!list.children.length) list.append(element('p', '未找到笔记，请换个关键词或分类。'));
}

function makePost([slug, data]) {
  const post = element('article', '');
  post.id = slug;
  post.dataset.category = data.category.trim() || '随笔';
  post.dataset.date = data.date.slice(0, 10);
  post.append(element('h1', data.title));
  const template = document.createElement('template');
  template.innerHTML = data.body;
  const allowed = new Set('p br hr h1 h2 h3 h4 h5 h6 ul ol li pre code strong b em i s del u a img blockquote sub sup mark table thead tbody tr th td div span figure figcaption'.split(' '));
  for (const node of template.content.querySelectorAll('*')) {
    if (!allowed.has(node.localName) || !(node instanceof HTMLElement)) {
      node.remove();
      continue;
    }
    for (const attr of [...node.attributes]) {
      if (node.localName === 'img' && attr.name === 'alt') continue;
      if ((node.localName === 'a' && attr.name === 'href') || (node.localName === 'img' && attr.name === 'src')) {
        const url = URL.parse(attr.value, location.href);
        if (url && (['https:', 'http:'].includes(url.protocol) || (attr.name === 'href' && url.protocol === 'mailto:'))) continue;
      }
      node.removeAttribute(attr.name);
    }
  }
  post.append(template.content);
  return post;
}

function render() {
  const [slug, section] = location.hash.slice(1).split('/');
  const post = posts.find(item => item.id === slug);
  archive.hidden = Boolean(slug);
  reader.hidden = !slug;
  reader.replaceChildren();
  document.title = blogTitle;
  window.scrollTo(0, 0);
  if (!slug) return;
  const back = element('a', '← 全部笔记');
  back.href = '#';
  back.className = 'back';
  const manage = select('.write').cloneNode(false);
  manage.className = 'manage';
  manage.textContent = '管理文章 ↗';
  reader.append(manage, back);
  if (!post) {
    reader.append(element('p', '没有找到这篇笔记。'));
    return;
  }
  const article = post.cloneNode(true);
  article.removeAttribute('id');
  const title = article.querySelector('h1');
  document.title = `${title.textContent} · ${blogTitle}`;
  title.after(metadata(post));
  const contents = element('details', '');
  const links = element('ol', '');
  contents.open = true;
  contents.append(element('summary', '目录'), links);
  const headings = article.querySelectorAll('h2');
  headings.forEach((heading, index) => {
    heading.id = `${slug}/${index + 1}`;
    const link = element('a', heading.textContent);
    link.href = `#${heading.id}`;
    const item = element('li', '');
    item.append(link);
    links.append(item);
  });
  if (headings.length) article.querySelector('.meta').after(contents);
  reader.append(article);
  if (section) headings[Number(section) - 1]?.scrollIntoView();
}

select('#top-link').onclick = event => { event.preventDefault(); window.scrollTo(0, 0); };
async function start() {
  const response = await fetch('posts.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('文章加载失败');
  posts.push(...Object.entries(await response.json()).map(makePost));
  posts.sort((left, right) => right.dataset.date.localeCompare(left.dataset.date) || right.id.localeCompare(left.id));
  for (const name of new Set(['全部', ...posts.map(post => post.dataset.category)])) {
    const button = element('button', name);
    button.onclick = () => { category = name; listPosts(); };
    select('#filters').append(button);
  }
  search.oninput = listPosts;
  window.addEventListener('hashchange', render);
  listPosts();
  render();
}

start().catch(() => {
  const retry = element('a', '打开线上博客 ↗');
  retry.href = 'https://jiezhou2020.github.io/blog.html';
  select('#list').replaceChildren('暂时无法读取笔记，请刷新或', retry);
});
