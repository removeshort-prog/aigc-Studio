(() => {
  // Both the site root and /preview/ use the same lazy sheet modules.
  const moduleBase = new URL(".", document.currentScript.src);
  const sheets = [...document.querySelectorAll("[data-sheet]")];
  const tabs = [...document.querySelectorAll(".nav a")];
  const main = qs("#top");
  const marker = qs(".load-marker");
  // Commissions are opt-in, outside the browsing loop.
  const browsing = ["direct", "style-showcase", "sponsor"];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const scripts = new Map();
  let current;
  let applyGalleryFilter;
  let worksFilter;
  let observer;
  let progressFrame;
  let displayed = 0;

  // Loading a script or its image data is a consequence of navigation, never of
  // the next sheet or its link coming into view. Keep the cart and form alive.
  function loadScript(src) {
    if (!scripts.has(src)) {
      const script = document.createElement("script");
      script.src = new URL(src, moduleBase).href;
      scripts.set(src, new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => {
          scripts.delete(src);
          script.remove();
          reject(new Error("Unable to load " + src));
        };
        document.head.appendChild(script);
      }));
    }
    return scripts.get(src);
  }

  function progress(percent, status = "Updating...") {
    cancelAnimationFrame(progressFrame);
    marker.setAttribute("aria-valuenow", percent);
    const start = performance.now();
    const from = displayed;
    const duration = reduceMotion.matches || percent <= from ? 0 : 110 + (percent - from) * 3;
    const draw = now => {
      const t = duration ? clampRange((now - start) / duration, 0, 1) : 1;
      displayed = from + (percent - from) * (1 - (1 - t) ** 2);
      qs("#railValue").textContent = Math.floor(displayed);
      qs("#railStatus").textContent = t === 1 ? status : "Updating...";
      if (t < 1) progressFrame = requestAnimationFrame(draw);
    };
    draw(start);
  }

  function showProgress(sheet) {
    if (current !== sheet) return;
    const total = sheet.urls.size;
    if (sheet.done === total) progress(100, sheet.failed ? "Partial" : "Ready");
    else progress(Math.floor(sheet.done / total * 100));
  }

  function loadImages(sheet, images) {
    if (current !== sheet) return;
    for (const img of images) {
      const url = img.dataset.src;
      if (img.dataset.srcset && !img.srcset) img.srcset = img.dataset.srcset;
      if (sheet.urls.has(url)) {
        if (!img.hasAttribute("src")) img.src = url;
        continue;
      }
      sheet.urls.add(url);
      const settle = () => {
        img.removeEventListener("load", settle);
        img.removeEventListener("error", settle);
        if (!img.naturalWidth) sheet.failed = true;
        sheet.done++;
        showProgress(sheet);
      };
      if (!img.hasAttribute("src")) img.src = url;
      if (img.complete) settle();
      else {
        img.addEventListener("load", settle);
        img.addEventListener("error", settle);
      }
    }
    showProgress(sheet);
  }

  function watchImages(sheet, targets, collect) {
    observer?.disconnect();
    if (!targets.length) return showProgress(sheet);
    observer = new IntersectionObserver((entries, source) => {
      if (current !== sheet || source !== observer) return;
      const images = [];
      for (const {isIntersecting, target} of entries) {
        if (!isIntersecting || target.hidden) continue;
        source.unobserve(target);
        images.push(...collect(target));
      }
      loadImages(sheet, images);
    }, { rootMargin: "160px 0px" });
    targets.forEach(target => observer.observe(target));
  }

  function watchGallery(sheet) {
    const frames = qs("#directGallery").querySelectorAll(
      ".masonry-gallery-sfw .masonry-card:not([hidden]) .masonry-frame, " +
      ".is-nsfw-enabled .masonry-card:not([hidden]) .masonry-frame"
    );
    watchImages(sheet, frames, frame => {
      if (isLive && typeof loadImageFavorite === "function") {
        loadImageFavorite(frame.closest(".masonry-card").querySelector(".masonry-favorite"));
      }
      return [frame.querySelector("img")];
    });
  }

  function watchSponsor(sheet) {
    const root = qs("#sponsorCards").shadowRoot;
    if (!isLive) return loadImages(sheet, root.querySelectorAll("img[data-src]"));
    // Fetch the whole horizontal strip only when its selected part nears the viewport.
    watchImages(sheet, root.querySelectorAll("#products article:not([hidden])"),
      card => card.querySelectorAll("img[data-src]"));
  }

  async function openSheet(id, filter) {
    const index = sheets.findIndex(sheet => sheet.id === id);
    if (index < 0) return openSheet("sponsor");
    const page = sheets[index];
    const position = browsing.indexOf(id);
    const previous = position < 0 ? null : browsing.at(position - 1);
    const next = position < 0 ? null : browsing[(position + 1) % browsing.length];
    const sheet = {id, previous, next, armed: false, urls: new Set(), done: 0, failed: false};
    const switching = current?.id !== id;
    current = sheet;
    observer?.disconnect();
    observer = null;
    progress(0);
    main.setAttribute("aria-busy", "true");
    qs("#sheetError").hidden = true;
    sheets.forEach(section => { section.hidden = section !== page; });
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    qs(".nav").style.setProperty("--selected", index * 100 + "%");
    document.body.dataset.page = id;
    marker.hidden = id === "custom";
    const previousLink = qs("#previousSheet");
    previousLink.hidden = !previous;
    if (previous) {
      previousLink.href = "#" + previous;
      qs("#previousTitle").textContent = document.getElementById(previous).getAttribute("aria-label");
    }
    qs("#nextSheet").href = next ? "#" + next : "#top";
    qs("#nextTitle").textContent = next
      ? "下一页 · " + document.getElementById(next).getAttribute("aria-label")
      : "回到顶部";
    document.title = page.getAttribute("aria-label") + " · removeshort AIGC Studio" + (isLive ? "" : " · 预览");
    if (switching) {
      window.scrollTo(0, 0);
      if (main.contains(document.activeElement)) main.focus({ preventScroll: true });
    }
    topSince = bottomSince = null;
    wheelDistance = null;
    touch = null;
    updateEdges();

    try {
      if (id === "sponsor") {
        await loadScript("./cards.js?v=star-shop");
        if (sheet !== current) return;
        watchSponsor(sheet);
      } else if (id === "custom") {
        await loadScript("./custom.js");
        if (sheet !== current) return;
        showProgress(sheet);
      } else {
        const panel = qs("#galleryPanel");
        if (panel.parentElement !== page) page.appendChild(panel);
        await Promise.all([loadScript("../generated-gallery.js?v=style-caption"), loadScript("./gallery.js?v=live-moon")]);
        if (sheet !== current) return;
        if (!applyGalleryFilter) {
          applyGalleryFilter = renderDirectGallery();
          initHeroMarquee();
          worksFilter = qs("#galleryFilters button:enabled")?.dataset.filter || "anime";
        }
        if (filter) worksFilter = filter;
        applyGalleryFilter(id === "direct" ? worksFilter : "style-showcase");
        if (id === "direct") {
          loadImages(sheet, page.querySelectorAll(".hero-cover img[data-src]"));
          if (filter) panel.scrollIntoView({block: "start"});
        }
        watchGallery(sheet);
      }
      if (switching && !reduceMotion.matches) {
        page.animate([{ opacity: .35, transform: "translateY(28px)" }, {opacity: 1, transform: "none"}],
          {duration: 340, easing: "cubic-bezier(.2,.7,.28,1)"});
      }
    } catch (error) {
      if (sheet !== current) return;
      console.error(error);
      qs("#sheetError").hidden = false;
      progress(0, "Offline");
    } finally {
      if (sheet === current) {
        main.setAttribute("aria-busy", "false");
        updateEdges();
      }
    }
  }

  function navigate(id) {
    if (current?.id === id && qs("#sheetError").hidden) {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "instant" : "smooth" });
      return;
    }
    history.pushState(null, "", "#" + id);
    openSheet(id);
  }
  history.scrollRestoration = "manual";
  window.addEventListener("popstate", () => openSheet(location.hash.slice(1)));
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    const target = link.hash.slice(1);
    if (target === "top" || target === "galleryPanel") {
      qs("#" + target).scrollIntoView({behavior: reduceMotion.matches ? "instant" : "smooth"});
    } else navigate(target);
  });
  qs("#focusPrompt").onclick = () => navigate("direct");
  qs("#sheetError button").onclick = () => openSheet(current.id);
  qs("#galleryFilters").addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (button && button.dataset.filter !== worksFilter) openSheet("direct", button.dataset.filter);
  });
  qs("#directGallery").addEventListener("galleryvisibility", () => {
    if (observer && (current.id === "direct" || current.id === "style-showcase")) watchGallery(current);
  });
  qs("#sponsor").addEventListener("sponsorvisibility", () => {
    if (current.id === "sponsor") watchSponsor(current);
  });

  // A scroll that reaches the edge cannot turn the sheet. Require a separate
  // wheel burst or a touch that starts at that edge, not trackpad momentum.
  let topSince = null;
  let bottomSince = null;
  let lastWheel = -Infinity;
  let lastDelta = 0;
  let wheelDistance = 0;
  let touch;
  function updateEdges() {
    // Position follows reading, independently of the current batch of images.
    const range = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const ratio = range ? clampRange(scrollY / range, 0, 1) : 0;
    marker.style.setProperty("--scroll", ratio);
    document.body.classList.toggle("at-top", scrollY < 10);
    const ready = main.getAttribute("aria-busy") === "false" && current.next;
    topSince = ready && scrollY <= 2 ? topSince ?? performance.now() : null;
    bottomSince = ready && scrollY >= range - 3 ? bottomSince ?? performance.now() : null;
    if (bottomSince !== null && scrollY > 2) current.armed = true;
  }
  function requestTurn(direction) {
    if (direction < 0) return navigate(current.previous);
    // A tall phone viewport can fit all three cards without scrolling. In that
    // case the first gesture arms the edge instead of loading another sheet.
    if (current.armed) navigate(current.next);
    else {
      current.armed = true;
      if (!reduceMotion.matches) qs("#nextSheet").animate(
        [{transform: "none"}, {transform: "translateY(4px)"}, {transform: "none"}], 250
      );
    }
  }
  function canTurn(event) {
    return (topSince !== null || bottomSince !== null) && !event.defaultPrevented &&
      !document.querySelector("dialog[open]") &&
      !qs("#sponsorCards")?.shadowRoot?.querySelector("dialog[open]") &&
      !event.composedPath().some(node => node.matches?.("input,textarea,select,dialog,.track,[contenteditable]"));
  }
  window.addEventListener("scroll", updateEdges, {passive: true});
  window.addEventListener("resize", updateEdges);
  new ResizeObserver(updateEdges).observe(main);
  window.addEventListener("wheel", event => {
    const now = event.timeStamp;
    const gap = now - lastWheel;
    const direction = Math.sign(event.deltaY);
    const delta = Math.abs(event.deltaY);
    const since = direction < 0 ? topSince : bottomSince;
    const reversed = direction !== Math.sign(lastDelta);
    if (gap > 180 || reversed) {
      // A decreasing tail is still inertia, even if painting delayed an event.
      const tail = !reversed && gap < 1000 && delta < Math.abs(lastDelta);
      wheelDistance = !tail && since !== null && now - since > 210 ? 0 : null;
    }
    lastWheel = now;
    lastDelta = event.deltaY;
    if (wheelDistance === null) return;
    if (since === null || !canTurn(event) || Math.abs(event.deltaX) >= delta ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      wheelDistance = null;
      return;
    }
    wheelDistance += delta * [1,16,innerHeight][event.deltaMode];
    if (wheelDistance >= 48) {
      wheelDistance = null;
      requestTurn(direction);
    }
  }, {passive: true});
  window.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 && canTurn(event)
      ? {start: event.touches[0], topSince, bottomSince} : null;
  }, {passive: true});
  window.addEventListener("touchcancel", () => { touch = null; });
  window.addEventListener("touchend", event => {
    const gesture = touch;
    touch = null;
    if (!gesture || !canTurn(event)) return;
    const {start} = gesture;
    const end = event.changedTouches[0];
    const distance = start.screenY - end.screenY;
    if (Math.abs(distance) < 48 || Math.abs(distance) <= Math.abs(end.screenX - start.screenX) * 1.5) return;
    const sameEdge = distance < 0
      ? topSince !== null && gesture.topSince === topSince
      : bottomSince !== null && gesture.bottomSince === bottomSince;
    if (sameEdge) requestTurn(Math.sign(distance));
  }, {passive: true});

  openSheet(location.hash.slice(1) || "sponsor");
})();
