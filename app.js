// All essential content is present in HTML; JavaScript only enhances exploration.
const datasets = {
  audio: { name: 'AudioCaps-QA · audio question answering', baseline: 49.00, method: 60.77 },
  video: { name: 'VCGPT · video question answering', baseline: 42.21, method: 44.35 },
  av: { name: 'VALOR · audio-visual question answering', baseline: 32.42, method: 44.67 }
};
document.querySelectorAll('[data-dataset]').forEach((button) => {
  button.addEventListener('click', () => {
    const result = datasets[button.dataset.dataset];
    document.querySelectorAll('[data-dataset]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    document.getElementById('dataset-name').textContent = result.name;
    for (const key of ['baseline', 'method']) {
      document.getElementById(`${key}-value`).textContent = result[key].toFixed(2);
      document.getElementById(`${key}-bar`).style.width = `${result[key]}%`;
    }
  });
});
// Measure the header for anchor offsets and the narrow-screen navigation strip.
const header = document.querySelector('.site-header');
const navLinks = [...document.querySelectorAll('.section-nav a')];
const sectionTargets = navLinks.map((link) => document.querySelector(link.hash));
let pendingScrollFrame = false;
let lastActiveId = null;
function updateSectionNavigation() {
  pendingScrollFrame = false;
  const headerHeight = header.getBoundingClientRect().height;
  const narrow = window.matchMedia('(max-width: 680px)').matches;
  const marker = headerHeight + (narrow ? 80 : 45);
  let current = null;
  sectionTargets.forEach((section) => {
    if (section && section.getBoundingClientRect().top <= marker) current = section.id;
  });
  // The last section can be too short to reach the marker before the page ends.
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
    current = sectionTargets[sectionTargets.length - 1].id;
  }
  if (current === lastActiveId) return;
  lastActiveId = current;
  navLinks.forEach((link) => {
    if (link.hash === `#${current}`) {
      link.setAttribute('aria-current', 'location');
      if (narrow) {
        const nav = link.parentElement;
        nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
      }
    } else link.removeAttribute('aria-current');
  });
}
function queueSectionUpdate() {
  if (!pendingScrollFrame) {
    pendingScrollFrame = true;
    requestAnimationFrame(updateSectionNavigation);
  }
}
function measureHeader() {
  document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
  queueSectionUpdate();
}
window.addEventListener('scroll', queueSectionUpdate, { passive: true });
window.addEventListener('resize', measureHeader);
window.addEventListener('hashchange', queueSectionUpdate);
document.querySelectorAll('details').forEach((detail) => detail.addEventListener('toggle', queueSectionUpdate));
if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
if (document.fonts) document.fonts.ready.then(measureHeader);
measureHeader();

// Equal closed project cards, measured from their real text after fonts load.
// Expanded details grow naturally; no text or poster is clipped to a fixed height.
const projectGrid = document.querySelector('.project-grid');
let projectSizeFrame = null;
function alignProjectCards() {
  projectSizeFrame = null;
  if (!projectGrid) return;
  projectGrid.style.removeProperty('--project-overview-height');
  projectGrid.style.removeProperty('--project-links-height');
  const measureMax = (selector) => Math.ceil(Math.max(0, ...[...projectGrid.querySelectorAll(selector)].map(item => item.getBoundingClientRect().height)));
  const overviewHeight = measureMax('.project-overview');
  const linksHeight = measureMax('.project-links');
  projectGrid.style.setProperty('--project-overview-height', `${overviewHeight}px`);
  projectGrid.style.setProperty('--project-links-height', `${linksHeight}px`);
  queueSectionUpdate();
}
function queueProjectAlignment() {
  if (projectSizeFrame === null) projectSizeFrame = requestAnimationFrame(alignProjectCards);
}
window.addEventListener('resize', queueProjectAlignment);
if (document.fonts) document.fonts.ready.then(queueProjectAlignment);
queueProjectAlignment();
