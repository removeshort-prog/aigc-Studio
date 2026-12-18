const data = window.PORTFOLIO_DATA;
const isLive = document.documentElement.hasAttribute("data-live");
const qs = (selector) => document.querySelector(selector);
const clampRange = (value, min, max) => Math.min(max, Math.max(min, value));
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function initProfile() {
  qs("#profileName").textContent = data.profile.name;
  qs("#profileSummary").textContent = data.profile.summary;
  if (isLive && typeof renderLivePlatformLinks === "function") renderLivePlatformLinks();
  else renderPlatformLinks();
}

function renderPlatformLinks() {
  const strip = qs("#platformLinks");
  if (!strip) return;
  strip.innerHTML = "";
  (data.platformLinks || []).filter((item) => ["bilibili", "pixiv"].includes(item.kind)).forEach((item) => {
    const card = document.createElement("a");
    card.className = `hero-platform-link is-${item.kind || "default"}`;
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noreferrer";
    card.textContent = item.platform + " ↗";
    strip.appendChild(card);
  });

  const infoButton = document.createElement("button");
  infoButton.className = "hero-platform-link is-info";
  infoButton.type = "button";
  infoButton.id = "infoDialogOpen";
  infoButton.textContent = "站点说明";
  strip.appendChild(infoButton);
}

function animateMetric(node) {
  const target = Number(node.dataset.countTarget);
  if (!Number.isFinite(target)) return;

  const prefix = node.dataset.countPrefix || "";
  const suffix = node.dataset.countSuffix || "";
  const format = new Intl.NumberFormat("zh-CN");
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = `${prefix}${format.format(target)}${suffix}`;
    return;
  }

  const duration = 760;
  const startedAt = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 4);
    node.textContent = `${prefix}${format.format(Math.round(target * eased))}${suffix}`;
    if (progress < 1) window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
}

function animateMetrics(root = document) {
  root.querySelectorAll?.("[data-count-target]").forEach(animateMetric);
}

function initTheme() {
  const button = qs("#themeToggle");
  if (!button) return;
  const key = "aigc-portfolio-theme";
  let stored;
  try { stored = localStorage.getItem(key); } catch {}
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const shouldUseDark = stored ? stored === "dark" : Boolean(prefersDark);
  document.body.classList.toggle("is-dark", shouldUseDark);
  button.setAttribute("aria-pressed", String(shouldUseDark));

  button.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("is-dark");
    try { localStorage.setItem(key, isDark ? "dark" : "light"); } catch {}
    button.setAttribute("aria-pressed", String(isDark));
  });
}

function initInfoDialog() {
  const dialog = qs("#infoDialog");
  const body = qs("#infoDialogBody");
  const openButton = qs("#infoDialogOpen");
  const closeButton = qs("#infoDialogClose");
  const info = data.siteInfo;
  if (!dialog || !body || !openButton || !info) return;

  body.innerHTML = "";
  body.appendChild(el("h2", "", info.title));
  body.appendChild(el("p", "info-lead", info.summary));
  body.appendChild(el("p", "info-copy", info.intro));

  const linksTitle = el("h3", "", "相关链接");
  body.appendChild(linksTitle);
  const links = el("div", "info-links");
  (info.links || []).forEach((item) => {
    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.innerHTML = `<strong>${item.title}</strong><span>${item.note}</span><small>↗</small>`;
    links.appendChild(link);
  });
  body.appendChild(links);

  const notesTitle = el("h3", "", "说明");
  body.appendChild(notesTitle);
  const notes = el("ul", "info-notes");
  (info.notes || []).forEach((note) => notes.appendChild(el("li", "", note)));
  body.appendChild(notes);

  openButton.addEventListener("click", () => {
    dialog.showModal();
  });
  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

initProfile();
initTheme();
initInfoDialog();
document.body.classList.add("is-entered");
