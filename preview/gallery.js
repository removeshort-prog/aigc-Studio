function asEntry(input) {
  if (!input) return null;
  if (typeof input === "string") {
    return { src: input, width: 1, height: 1, orientation: "landscape", rating: "sfw" };
  }
  return input;
}

function isNsfwEntry(entry) {
  return asEntry(entry)?.rating === "nsfw";
}

function readNsfwBrowsingPreference() {
  try {
    return sessionStorage.getItem("aigc-nsfw-enabled") === "true";
  } catch {
    return false;
  }
}

let nsfwBrowsingEnabled = readNsfwBrowsingPreference();
let nsfwWarningPromise = null;

function setNsfwBrowsingEnabled(enabled) {
  nsfwBrowsingEnabled = enabled;
  try {
    if (enabled) sessionStorage.setItem("aigc-nsfw-enabled", "true");
    else sessionStorage.removeItem("aigc-nsfw-enabled");
  } catch {}

  const dialog = qs("#workDialog");
  if (!enabled && dialog?.dataset.nsfw === "true") {
    dialog.close();
    qs("#dialogBody").replaceChildren();
  }
}

function showNsfwWarning() {
  if (nsfwWarningPromise) return nsfwWarningPromise;
  const dialog = qs("#nsfwWarningDialog");
  if (!dialog) return Promise.resolve(false);
  const confirm = qs("#nsfwWarningConfirm");
  const cancel = qs("#nsfwWarningCancel");
  if (!confirm || !cancel) return Promise.resolve(false);

  nsfwWarningPromise = new Promise((resolve) => {
    // Reset the previous result so Escape cannot reuse an earlier confirmation.
    dialog.returnValue = "";
    dialog.addEventListener("close", () => {
      nsfwWarningPromise = null;
      resolve(dialog.returnValue === "confirm");
    }, { once: true });
    cancel.onclick = () => dialog.close("cancel");
    confirm.onclick = () => dialog.close("confirm");
    dialog.showModal();
  });
  return nsfwWarningPromise;
}

function imageFrame(input, fallback, className) {
  const entry = asEntry(input);
  const frame = el("div", className);
  if (!entry?.src) {
    frame.appendChild(el("div", "placeholder", fallback || "Image Pending"));
    return frame;
  }

  const img = new Image();
  img.alt = fallback || "";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => {
    img.hidden = true;
    frame.appendChild(el("div", "placeholder", fallback || "Image Pending"));
  });
  if (className === "dialog-media") {
    img.src = entry.src;
  } else {
    frame.style.aspectRatio = entry.width && entry.height
      ? entry.width + "/" + entry.height
      : entry.orientation === "portrait" ? "2 / 3" : "16 / 9";
    img.addEventListener("load", () => { frame.style.aspectRatio = "auto"; }, { once: true });
    img.dataset.src = entry.src;
  }
  frame.appendChild(img);
  return frame;
}

function setGalleryCounts(count, groupCounts = {}) {
  const targets = [
    [qs("#galleryCount"), count],
    [qs("#heroVideoCount"), groupCounts.anime || 0],
    [qs("#heroStyleCount"), groupCounts["style-showcase"] || 0],
  ];
  targets.forEach(([node, value]) => {
    if (!node) return;
    node.dataset.countTarget = String(value);
    node.textContent = "0";
  });
}

function favoriteKey(source) {
  let first = 2166136261;
  let second = 5381;
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index);
    first = Math.imul(first ^ code, 16777619);
    second = Math.imul(second ^ code, 33);
  }
  return `removeshort-aigc-img-${(first >>> 0).toString(36)}${(second >>> 0).toString(36)}`;
}

function favoriteStorageKey(key) {
  return `aigc-image-favorite:${key}`;
}

function initHeroMarquee() {
  const hero = qs(".hero-cover");
  const pin = qs(".hero-cover-pin");
  const stage = qs(".hero-motion-stage");
  if (!hero || !pin || !stage || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    if (!hero.offsetHeight) return;
    const topbarHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h")) || 0;
    const scrollStart = hero.getBoundingClientRect().top + window.scrollY - topbarHeight;
    const scrollRange = Math.max(hero.offsetHeight - pin.offsetHeight, 1);
    const progress = clampRange((window.scrollY - scrollStart) / scrollRange, 0, 1);
    stage.style.setProperty("--hero-works-size", `${(72 - progress * 48).toFixed(2)}%`);
    stage.style.setProperty("--hero-styles-size", `${(24 + progress * 48).toFixed(2)}%`);
    stage.style.setProperty("--hero-works-opacity", (0.92 - progress * 0.56).toFixed(3));
    stage.style.setProperty("--hero-styles-opacity", (0.32 + progress * 0.6).toFixed(3));
  };
  const requestUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
}

function normalizeGeneratedGroup(groupId) {
  const generated = window.GENERATED_GALLERY[groupId];
  if (Array.isArray(generated)) {
    return { cover: null, samples: generated.map(asEntry).filter(Boolean) };
  }
  return {
    cover: asEntry(generated?.cover),
    samples: (generated?.samples || []).map(asEntry).filter(Boolean),
  };
}

function directGroupEntries(group) {
  const generated = normalizeGeneratedGroup(group.id);
  const manualSamples = (group.samples || []).map(asEntry).filter(Boolean);
  const samples = [...manualSamples, ...generated.samples].sort((a, b) => {
    const aNsfw = isNsfwEntry(a) ? 1 : 0;
    const bNsfw = isNsfwEntry(b) ? 1 : 0;
    return aNsfw - bNsfw;
  });
  const cover = generated.cover || (!window.GENERATED_GALLERY[group.id] && asEntry(group.cover));
  const items = cover?.src ? [cover, ...samples] : samples;
  return items.map(entry => ({
    ...entry,
    src: isLive ? entry.src : entry.src.replace(/^\.\/assets\//, "../assets/"),
  }));
}

function sampleMarqueeEntries(items, count = 6) {
  if (items.length <= count) return items;
  return Array.from({ length: count }, (_, index) => {
    const position = index * (items.length - 1) / (count - 1);
    return items[Math.round(position)];
  });
}

function renderHeroMarquees(entries) {
  const worksTrack = qs("#heroWorksTrack");
  const stylesTrack = qs("#heroStylesTrack");
  if (!worksTrack || !stylesTrack) return;

  const renderTrack = (track, groupId, kind) => {
    const selected = sampleMarqueeEntries(
      entries.filter((item) => item.group.id === groupId && !isNsfwEntry(item.entry))
    );
    if (kind !== "works") selected.reverse();
    track.replaceChildren();
    const buildSet = (isDuplicate) => {
      const set = el("div", "hero-marquee-set");
      if (isDuplicate) set.setAttribute("aria-hidden", "true");
      selected.forEach(({ entry }, index) => {
        const orientation = entry.orientation || (entry.height > entry.width ? "portrait" : "landscape");
        const variant = kind === "works"
          ? index === 2 ? "is-focus" : orientation === "landscape" ? (index % 2 ? "is-wide" : "is-landscape") : "is-portrait"
          : `is-${orientation}`;
        const figure = el("figure", `${kind === "works" ? "hero-work-card" : "hero-style-card"} ${variant}`);
        const image = new Image();
        image.alt = isDuplicate ? "" : `作品 ${index + 1}`;
        image.decoding = "async";
        image.referrerPolicy = "no-referrer";
        image.dataset.src = entry.src;
        figure.appendChild(image);
        set.appendChild(figure);
      });
      return set;
    };
    track.append(buildSet(false), buildSet(true));
  };

  // The two moving rows belong to the works sheet, not to the styles sheet.
  const worksId = entries.some(item => item.group.id === "anime") ? "anime" : "digital-art";
  renderTrack(worksTrack, worksId, "works");
  renderTrack(stylesTrack, worksId, "styles");
}

function renderDirectGallery() {
  const gallery = qs("#directGallery");
  const filters = qs("#galleryFilters");
  const groups = data.directGroups || [];
  const entries = [];

  gallery.innerHTML = "";
  if (filters) filters.innerHTML = "";

  groups.forEach((group) => {
    const galleryEntries = directGroupEntries(group);
    const cover = galleryEntries[0];
    galleryEntries.forEach((entry, index) => {
      entries.push({
        entry,
        group,
        index,
        isCover: index === 0 && entry.src === cover?.src,
      });
    });
  });

  const groupCounts = Object.fromEntries(groups.map((group) => [
    group.id,
    entries.filter((item) => item.group.id === group.id).length,
  ]));
  setGalleryCounts(entries.length, groupCounts);
  const updatedOn = window.GENERATED_GALLERY["style-showcase"]?.updatedOn;
  const updated = qs("#styleUpdated");
  if (updated && updatedOn) {
    updated.dateTime = updatedOn;
    updated.textContent = updatedOn;
    updated.parentElement.hidden = false;
  }
  animateMetrics(qs(".hero-metrics"));
  renderHeroMarquees(entries);

  if (filters) {
    groups.filter(group => group.id !== "style-showcase").forEach((group, index) => {
      const count = entries.filter((item) => item.group.id === group.id).length;
      const button = el("button", `gallery-filter${index === 0 ? " is-active" : ""}`);
      button.type = "button";
      button.dataset.filter = group.id;
      button.innerHTML = `<span>${group.title}</span><strong>${count}</strong>`;
      button.disabled = count === 0;
      filters.appendChild(button);
    });
  }

  const sfwGallery = el("div", "masonry-gallery-sfw");
  const nsfwSection = el("section", "nsfw-gallery-section");
  nsfwSection.setAttribute("aria-labelledby", "nsfwSectionTitle");
  const nsfwHeading = el("div", "nsfw-gallery-heading");
  const nsfwHeadingCopy = el("div", "nsfw-gallery-copy");
  const nsfwTitle = el("h2", "", "NSFW 内容");
  nsfwTitle.id = "nsfwSectionTitle";
  const nsfwStatus = el("p", "nsfw-gallery-status");
  nsfwStatus.id = "nsfwStatus";
  nsfwStatus.setAttribute("aria-live", "polite");
  nsfwHeadingCopy.append(nsfwTitle, nsfwStatus);
  const nsfwToggle = el("button", "nsfw-toggle");
  nsfwToggle.id = "nsfwToggle";
  nsfwToggle.type = "button";
  nsfwToggle.setAttribute("role", "switch");
  nsfwToggle.setAttribute("aria-labelledby", "nsfwSectionTitle");
  nsfwToggle.setAttribute("aria-describedby", "nsfwStatus");
  nsfwToggle.setAttribute("aria-controls", "nsfwGallery");
  const toggleState = el("span", "nsfw-toggle-state");
  const toggleTrack = el("span", "nsfw-toggle-track");
  toggleState.setAttribute("aria-hidden", "true");
  toggleTrack.setAttribute("aria-hidden", "true");
  nsfwToggle.append(toggleState, toggleTrack);
  nsfwHeading.append(nsfwHeadingCopy, nsfwToggle);
  const nsfwGallery = el("div", "nsfw-gallery-list");
  nsfwGallery.id = "nsfwGallery";
  nsfwGallery.inert = !nsfwBrowsingEnabled;
  nsfwSection.append(nsfwHeading, nsfwGallery);
  gallery.append(sfwGallery, nsfwSection);

  const syncNsfwSection = () => {
    nsfwToggle.setAttribute("aria-checked", String(nsfwBrowsingEnabled));
    toggleState.textContent = nsfwBrowsingEnabled ? "已开启" : "已关闭";
    nsfwStatus.textContent = nsfwBrowsingEnabled
      ? "已允许浏览，可点击作品查看大图。"
      : "默认关闭，年满 18 岁并确认警告后才会加载。";
    nsfwGallery.classList.toggle("is-nsfw-enabled", nsfwBrowsingEnabled);
    nsfwGallery.inert = !nsfwBrowsingEnabled;
    gallery.dispatchEvent(new Event("galleryvisibility"));
  };
  nsfwToggle.addEventListener("click", async () => {
    if (nsfwBrowsingEnabled) {
      setNsfwBrowsingEnabled(false);
      syncNsfwSection();
      return;
    }
    nsfwToggle.disabled = true;
    try {
      if (await showNsfwWarning()) setNsfwBrowsingEnabled(true);
    } finally {
      nsfwToggle.disabled = false;
      syncNsfwSection();
      nsfwToggle.focus({ preventScroll: true });
    }
  });

  entries.forEach(({ entry, group, index, isCover }) => {
    const title = `${group.title} #${index + 1}`;
    const nsfw = isNsfwEntry(entry);
    const card = el("article", `masonry-card is-${entry.orientation || "landscape"}${nsfw ? " is-nsfw" : ""}`);
    card.dataset.group = group.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `查看 ${title}`);
    const frame = imageFrame(entry, title, `masonry-frame${nsfw ? " nsfw-frame" : ""}`);
    card.appendChild(frame);

    const meta = el("span", "masonry-meta");
    meta.innerHTML = `<strong>${group.title}</strong><small>${isCover ? "Cover" : String(index).padStart(2, "0")}</small>`;
    card.appendChild(meta);
    const favorite = document.createElement("button");
    const key = favoriteKey(entry.src);
    favorite.type = "button";
    favorite.className = "masonry-favorite";
    favorite.dataset.favoriteKey = key;
    favorite.setAttribute("aria-label", `收藏 ${title}`);
    let isFavorited = false;
    try {
      isFavorited = localStorage.getItem(favoriteStorageKey(key)) === "true";
    } catch {}
    favorite.setAttribute("aria-pressed", String(isFavorited));
    if (isFavorited) favorite.setAttribute("aria-label", `已收藏 ${title}`);
    favorite.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21C10.8 19.8 3 15.5 3 9.6C3 6.5 5.25 4.2 8.1 4.2C9.85 4.2 11.2 5.1 12 6.4C12.8 5.1 14.15 4.2 15.9 4.2C18.75 4.2 21 6.5 21 9.6C21 15.5 13.2 19.8 12 21Z"></path></svg><strong>--</strong>`;
    if (favorite.getAttribute("aria-pressed") === "true") favorite.classList.add("is-favorited");
    if (isLive && typeof favoriteImage === "function") {
      favorite.addEventListener("click", event => {
        event.stopPropagation();
        favoriteImage(favorite);
      });
    } else {
      favorite.disabled = true;
    }
    card.appendChild(favorite);
    card.addEventListener("click", () => {
      openImage(entry, title);
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      openImage(entry, title);
    });
    (nsfw ? nsfwGallery : sfwGallery).appendChild(card);
  });
  syncNsfwSection();
  if (!nsfwGallery.children.length) nsfwSection.remove();

  const applyGalleryFilter = (filterId) => {
    const isStyle = filterId === "style-showcase";
    filters.hidden = isStyle;
    qs("#galleryLabel").textContent = isStyle ? "Styles" : "Works";
    qs("#galleryTitle").textContent = isStyle ? "画风展示" : "作品展示";
    qs("#galleryCount").textContent = groupCounts[filterId] || 0;
    qs("#galleryNote").textContent = isStyle
      ? "点击图片查看大图和画风编号。"
      : "点击图片查看大图。";
    filters.querySelectorAll(".gallery-filter").forEach(button => {
      const selected = button.dataset.filter === filterId;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    gallery.querySelectorAll(".masonry-card").forEach(card => {
      card.hidden = card.dataset.group !== filterId;
    });
    nsfwSection.hidden = !nsfwGallery.querySelector(".masonry-card:not([hidden])");
  };
  return applyGalleryFilter;
}

function openImage(input, title) {
  if (isNsfwEntry(input) && !nsfwBrowsingEnabled) return;
  const dialog = qs("#workDialog");
  const body = qs("#dialogBody");
  dialog.dataset.nsfw = String(isNsfwEntry(input));
  body.innerHTML = "";
  body.appendChild(imageFrame(input, title, "dialog-media"));
  dialog.showModal();
}

function closeWorkDialog() {
  const dialog = qs("#workDialog");
  if (!dialog?.open || dialog.classList.contains("is-closing")) return;
  dialog.classList.add("is-closing");
  window.setTimeout(() => {
    dialog.classList.remove("is-closing");
    dialog.close();
  }, 150);
}

qs("#dialogClose").addEventListener("click", closeWorkDialog);
qs("#workDialog").addEventListener("click", (event) => {
  if (event.target.id === "workDialog") closeWorkDialog();
});
