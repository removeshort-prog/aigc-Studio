// Live-only services. The /preview/ entry does not load this script.
function renderLivePlatformLinks() {
  const generatedSocialStats = window.GENERATED_SOCIAL_STATS || {};
  const strip = qs("#platformLinks");
  if (!strip) return;
  strip.innerHTML = "";
  (data.platformLinks || []).filter((item) => ["bilibili", "pixiv"].includes(item.kind)).forEach((item) => {
    const card = document.createElement("a");
    card.className = `hero-platform-link is-${item.kind || "default"}`;
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noreferrer";
    const followers = Number(generatedSocialStats[item.kind]?.followers);
    const hasFollowers = Number.isFinite(followers) && followers > 0;
    const value = hasFollowers
      ? `<strong class="platform-live-count" data-count-target="${followers}" data-count-suffix=" 粉丝">0</strong>`
      : `<strong>${item.value}</strong>`;
    const isLive = hasFollowers && generatedSocialStats[item.kind]?.live === true;
    const liveMark = isLive ? `<i class="platform-live-dot" aria-hidden="true"></i>` : "";
    card.innerHTML = `<span>${liveMark}${item.title}</span>${value}`;
    strip.appendChild(card);
  });

  const infoButton = document.createElement("button");
  infoButton.className = "hero-platform-link is-info";
  infoButton.type = "button";
  infoButton.id = "infoDialogOpen";
  infoButton.innerHTML = `<span>INFO</span><strong>说明</strong>`;
  strip.appendChild(infoButton);
  animateMetrics(strip);
}

function setFavoriteCount(button, value) {
  const count = button.querySelector("strong");
  const number = Number(value);
  if (!count || !Number.isFinite(number)) return;
  count.textContent = new Intl.NumberFormat("zh-CN").format(number);
  button.dataset.favoriteCount = String(number);
}

function loadImageFavorite(button) {
  const key = button.dataset.favoriteKey;
  if (!key || button.dataset.favoriteLoaded === "true") return;
  button.dataset.favoriteLoaded = "true";
  fetch(`https://countapi.mileshilliard.com/api/v1/get/${encodeURIComponent(key)}`)
    .then((response) => (response.status === 404 ? { value: 0 } : response.ok ? response.json() : Promise.reject(new Error("Favorite count unavailable"))))
    .then((payload) => setFavoriteCount(button, payload.value))
    .catch(() => {
      const count = button.querySelector("strong");
      if (count) count.textContent = "--";
    });
}

function favoriteImage(button) {
  const key = button.dataset.favoriteKey;
  if (!key || button.dataset.favoritePending === "true") return;
  try {
    if (localStorage.getItem(favoriteStorageKey(key)) === "true") return;
  } catch {
    return;
  }

  button.dataset.favoritePending = "true";
  fetch(`https://countapi.mileshilliard.com/api/v1/hit/${encodeURIComponent(key)}`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Favorite update unavailable"))))
    .then((payload) => {
      localStorage.setItem(favoriteStorageKey(key), "true");
      button.classList.add("is-favorited");
      button.classList.remove("is-animating");
      void button.offsetWidth;
      button.classList.add("is-animating");
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", button.getAttribute("aria-label").replace(/^收藏/, "已收藏"));
      setFavoriteCount(button, payload.value);
      window.setTimeout(() => button.classList.remove("is-animating"), 520);
    })
    .catch(() => {})
    .finally(() => {
      delete button.dataset.favoritePending;
    });
}
