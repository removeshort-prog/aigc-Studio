(() => {
  const section = document.getElementById('sponsor');
  const host = document.createElement('div');
  host.id = 'sponsorCards';
  const root = host.attachShadow({mode: 'open'});
  const $ = (selector, parent = root) => parent.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  const cart = new Set();
  const moon = {
    title: '9月 · 单人纯爱（大月下）',
    cover: 'moon0', previews: ['moon1', 'moon2', 'moon3']
  };
  // The shop URLs in the notes are monthly, even for two parts of one story.
  const shops = {
    5: 'https://b23.tv/27NlxxD', 6: 'https://b23.tv/3K613dw',
    7: 'https://b23.tv/8Sk1TY9', 8: 'https://b23.tv/awCHzll',
    9: 'https://b23.tv/gtGCgZM', 10: 'https://b23.tv/anV8yUt',
    11: 'https://b23.tv/JLDe5UP'
  };
  function release(month, name, key, cover, count = 3) {
    return {
      title: `${month}月 · ${name}`, url: shops[month], cover,
      previews: Array.from({length: count}, (_, i) => `notes/${key}-${i + 1}`)
    };
  }
  function series(roles, ...items) {
    return {roles, items, current: items[0]};
  }
  const products = isLive ? [
    series(['德莉莎'], {...moon, url: shops[9]}),
    series(['德莉莎'], release(8, '单人纯爱（主教）', 'theresa-08', 'covers/theresa-08', 2)),
    series(['德莉莎'], {
      title: '11月 · 观星',
      url: shops[11],
      cover: 'covers/theresa-11',
      previews: ['notes/theresa-11-1', 'notes/theresa-11-2', 'notes/theresa-11-3']
    }),
    series(['琪亚娜'], release(5, '单人纯爱（终焉）', 'kiana-05', 'covers/kiana-05', 2)),
    series(['琪亚娜'], release(6, '琪芽百合（终焉 始源）', 'kiana-06', 'covers/kiana-06')),
    series(['琪亚娜'], release(7, '单人纯爱（终焉）', 'kiana-07', 'covers/kiana-07')),
    series(['爱莉希雅'], release(5, '单人纯爱（原皮）', 'elysia-05', 'covers/elysia-05', 2)),
    series(['爱莉希雅'], release(7, '单人纯爱（女仆）', 'elysia-07', 'covers/elysia-07')),
    series(['爱莉希雅'], release(9, '单人纯爱（爱愿）', 'elysia-09', 'covers/elysia-09')),
    series(['爱莉希雅'], release(10, '单人纯爱（庭院）', 'elysia-10', 'covers/elysia-10')),
    series(['塞西莉亚'],
      release(6, '单人纯爱01（果体围裙）', 'cecilia-06-01', 'covers/cecilia-06'),
      release(6, '单人纯爱02（果体围裙）', 'cecilia-06-02', 'covers/cecilia-06')),
    series(['琪亚娜', '塞西莉亚'],
      release(8, '母女盖饭01', 'kiana-cecilia-08-01', 'covers/kiana-cecilia-08'),
      release(9, '母女盖饭02', 'kiana-cecilia-09-02', 'covers/kiana-cecilia-08', 2)),
    series(['塞西莉亚'], release(10, '单人纯爱', 'cecilia-10', 'covers/cecilia-10')),
    series(['布洛妮娅'],
      release(7, '单人纯爱01', 'bronya-07-01', 'covers/bronya-07'),
      release(8, '单人纯爱02', 'bronya-08-02', 'covers/bronya-07', 2)),
    series(['布洛妮娅'], release(10, '单人纯爱', 'bronya-10', 'covers/bronya-10')),
    series(['希儿'], release(11, '单人纯爱（大希儿）', 'seele-11', 'covers/seele-11'))
  ] : [
    {
      title: '8月 · 单人纯爱（主教）', pages: 48, cg: 12, price: 4.9, original: 9.9,
      cover: 'august', previews: ['friends', 'sakura', 'sky', 'light', 'blue', 'august']
    },
    { ...moon, pages: 36, cg: 8, price: 6.9, original: 11.9 },
    {
      title: '11月 · 单人纯爱（观星）', pages: 42, cg: 10, price: 5.9, original: 10.9,
      cover: 'november', previews: ['blue', 'light', 'star', 'rose', 'night', 'november']
    }
  ].map(item => series([], item));
  const media = new URL('./media/sponsor/', document.currentScript.src);
  const image = key => new URL(key + '.webp', media).href;
  let activeRole = '';
  function showProducts() {
    for (const button of root.querySelectorAll('#roles button')) {
      button.setAttribute('aria-pressed', String(button.dataset.role === activeRole));
    }
    for (const group of products) {
      const match = !activeRole || group.roles.includes(activeRole);
      for (const item of group.items) {
        item.node.hidden = !match || group.current !== item;
      }
    }
    if (host.isConnected) section.dispatchEvent(new Event('sponsorvisibility'));
  }

  function renderRoles() {
    for (const role of ['', '琪亚娜', '爱莉希雅', '塞西莉亚', '布洛妮娅', '德莉莎', '希儿']) {
      const button = document.createElement('button');
      button.dataset.role = role;
      button.textContent = role || '全部';
      button.onclick = () => {
        if (activeRole === role) return;
        activeRole = role;
        showProducts();
      };
      $('#roles').append(button);
    }
  }
  let noticeTimer;
  function notify(message) {
    const notice = $('#notice');
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 2200);
  }

  function renderCart() {
    $('.count').textContent = cart.size;
    const list = $('#cartList');
    list.replaceChildren();
    if (!cart.size) list.innerHTML = '<p class="empty">购物车里还没有原图集</p>';
    for (const item of cart) {
      const line = document.createElement('div');
      line.className = 'cart-line';
      line.innerHTML = '<img alt=""><p></p><button class="remove">移除</button><button class="mini">购买</button>';
      if (item.cover) $('img', line).src = image(item.cover);
      else $('img', line).remove();
      $('p', line).textContent = item.label;
      $('.remove', line).onclick = item.toggleCart;
      $('.mini', line).onclick = () => {
        $('#basket').close();
        item.reveal();
        item.checkout(true);
        item.node.scrollIntoView({behavior: motion, block: 'center'});
      };
      list.append(line);
    }
  }

  function enableSlide(track) {
    // Native touch/trackpad scrolling. Only intercept vertical wheels within the strip's bounds.
    track.addEventListener('wheel', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const limit = track.scrollWidth - track.clientWidth;
      if (limit < 1 || (event.deltaY < 0 ? track.scrollLeft <= 0 : track.scrollLeft >= limit - 1)) return;
      event.preventDefault();
      track.scrollLeft += event.deltaY * [1, 16, track.clientWidth][event.deltaMode];
    }, {passive: false});
    let origin;
    track.onpointerdown = event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      origin = event.clientX + track.scrollLeft;
      track.setPointerCapture(event.pointerId);
    };
    track.onpointermove = event => {
      if (event.pointerType === 'mouse' && track.hasPointerCapture(event.pointerId)) {
        track.scrollLeft = origin - event.clientX;
      }
    };
  }

  function renderCard(item, group) {
    const node = $('#product').content.firstElementChild.cloneNode(true);
    item.node = node;
    const names = group.roles.join(' × ');
    item.label = names ? names + ' · ' + item.title : item.title;
    item.reveal = () => {
      if (!node.hidden) return;
      if (activeRole && !group.roles.includes(activeRole)) activeRole = '';
      group.current = item;
      showProducts();
    };
    const find = selector => $(selector, node);
    const track = find('.track');
    find('.info h3').textContent = item.title;
    node.setAttribute('aria-label', item.label);
    if (isLive) find('.pack-size').remove();
    if (group.items.length > 1) {
      const parts = find('.parts');
      parts.hidden = false;
      parts.querySelectorAll('button').forEach((button, index) => {
        const part = group.items[index];
        button.title = part.title;
        button.setAttribute('aria-label', '切换到' + part.title);
        button.setAttribute('aria-pressed', String(part === item));
        button.onclick = () => {
          part.reveal();
          $('.parts [aria-pressed=true]', part.node).focus({preventScroll: true});
        };
      });
    }
    if (item.cover) {
      find('.cover').dataset.src = image(item.cover);
      find('.cover').alt = item.title + ' · 封面';
    } else {
      const hero = find('.hero');
      hero.classList.add('placeholder');
      hero.textContent = names;
    }

    function updateArrows() {
      find('.left').hidden = track.scrollLeft < 2;
      find('.right').hidden = track.scrollWidth - track.clientWidth - track.scrollLeft < 2;
    }
    track.onscroll = updateArrows;
    for (const direction of [-1, 1]) {
      find(direction < 0 ? '.left button' : '.right button').onclick = () => {
        track.scrollBy({left: direction * track.clientWidth * .77, behavior: motion});
      };
    }
    enableSlide(track);
    item.previews.forEach((key, index) => {
      const thumb = new Image();
      thumb.className = 'thumb';
      thumb.draggable = false;
      thumb.alt = `${item.label} · 预览 ${index + 1}`;
      thumb.decoding = 'async';
      thumb.onload = updateArrows;
      thumb.dataset.src = image(key);
      if (key.startsWith('notes/')) {
        thumb.width = 640;
        thumb.height = 360;
        // A thumbnail never exceeds 21% of the 1050px-wide card.
        thumb.sizes = '221px';
        const small = image(key.replace('notes/', 'notes/small/'));
        thumb.dataset.srcset = `${small} 320w, ${thumb.dataset.src} 640w`;
      }
      track.append(thumb);
    });

    $('#products').append(node);
    new ResizeObserver(updateArrows).observe(track);
    if (isLive && !item.url) {
      find('.pay').remove();
      find('.price').textContent = '仅供预览';
      find('.add').remove();
      find('.buy').remove();
      return;
    }
    setupCheckout(item, find, updateArrows);
  }

  function setupCheckout(item, find, updateArrows) {
    const {node} = item;
    const add = find('.add');
    const pay = find('.pay');
    if (isLive) {
      find('.price').textContent = '价格与规格见小店';
      find('.channel + .channel').remove();
      find('.channel h3').textContent = 'B 站小店';
      const note = document.createElement('p');
      note.textContent = item.label + '，请在小店内确认规格和价格。';
      find('.channel .row').after(note);
      const shop = document.createElement('a');
      shop.className = 'goto';
      shop.href = item.url;
      shop.target = '_blank';
      shop.rel = 'noopener noreferrer';
      const button = find('.goto');
      shop.append(...button.childNodes);
      button.replaceWith(shop);
    } else {
      find('.pack-size').textContent = `${item.pages}p + ${item.cg}CG`;
      find('.price strong span').textContent = item.price;
      find('.price s').textContent = '¥' + item.original;
    }
    item.checkout = open => {
      find('.info').hidden = open;
      pay.hidden = !open;
      find(open ? '.back' : '.buy').focus({preventScroll: true});
      if (!open) updateArrows();
    };
    find('.buy').onclick = () => item.checkout(true);
    find('.back').onclick = () => item.checkout(false);
    node.onkeydown = event => { if (event.key === 'Escape' && !pay.hidden) item.checkout(false); };
    for (const link of node.querySelectorAll('button.goto')) {
      link.onclick = () => notify(`预览模式：${link.dataset.store} 暂未接入，不会发起支付。`);
    }
    item.toggleCart = () => {
      const active = !cart.has(item);
      if (active) cart.add(item);
      else cart.delete(item);
      add.setAttribute('aria-pressed', String(active));
      add.title = active ? '从购物车移除' : '加入购物车';
      add.setAttribute('aria-label', add.title);
      find('.add use').setAttribute('href', active ? '#check' : '#plus');
      renderCart();
      if (!$('#basket').open) notify(active ? '已加入购物车' : '已从购物车移除');
    };
    add.onclick = item.toggleCart;
    add.title = '加入购物车';
  }

  function syncTheme() {
    host.toggleAttribute('data-dark', document.body.classList.contains('is-dark'));
  }

  function mount() {
    root.innerHTML = `
      <style>
:host {
  display: block;
  --ink: #24212c;
  --pink: #fb7299;
  --price: #e95885;
  --badge: #ffe9f0;
  --badge-ink: #cc416f;
  --line: #eee7eb;
  --muted: #797480;
  --panel: white;
  color: var(--ink);
  font: 15px/1.5 'Microsoft YaHei UI','PingFang SC',sans-serif;
  width: min(100%,clamp(644px,calc((100svh - var(--topbar-h) - 136px)*32/27),1050px));
  margin: 0 auto;
}
* {
  box-sizing: border-box;
}
[hidden] {
  display: none!important;
}
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  outline-offset: 3px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  transition: background-color .16s,filter .16s,transform .16s;
}
button:focus-visible {
  outline: 3px solid #e95180;
}
button:active {
  transform: scale(.97);
}
svg {
  display: block;
  flex: none;
}
.ico {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
h2,h3,p {
  margin: 0;
}
img {
  display: block;
}
img[data-src]:not([src]) {
  visibility: hidden;
}
header,.row,.actions,.channel,.modal-top,.cart-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
header h2 {
  display: flex;
  align-items: center;
  letter-spacing: .03em;
  font-weight: 800;
  font-size: clamp(25px,3.1svh,31px);
  gap: 10px;
  line-height: 1.35;
}
.brand {
  width: 1.2em;
  height: 1.2em;
}
.basket {
  border: 1px solid #ebdbe2;
  border-radius: 40px;
  background: var(--panel);
  font-size: 13px;
  font-weight: 600;
  padding: 8px 14px;
  gap: 9px;
  box-shadow: 0 3px 8px #61284205;
}
.count {
  border-radius: 100%;
  background: #ffebef;
  min-width: 21px;
  color: #ce4166;
  font: 700 13px/21px Arial;
}
#roles:not(:empty) {
  display: flex;
  container-type: inline-size;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 0 14px;
}
#roles button {
  padding: .42em 1em;
  color: var(--muted);
  font-weight: 600;
  font-size: clamp(14px,1.8svh,17px);
  border-radius: 40px;
}
#roles button[aria-pressed=true], #roles button:hover {
  background: var(--badge);
  color: var(--badge-ink);
}
.parts {
  display: inline-flex;
  flex: none;
  align-items: center;
  border: 1px solid var(--line);
  background: var(--panel);
  border-radius: 100px;
  padding: 2px;
  gap: 2px;
  color: var(--muted);
}
.parts button {
  border-radius: 99px;
  font: 700 clamp(13px,1.5cqw,16px)/1 Arial;
  min-width: 4.5cqw;
  min-height: 3.6cqw;
}
.parts button[aria-pressed=true] {
  background: var(--badge);
  color: var(--badge-ink);
}
.parts .ico {
  width: 1.9cqw;
  height: 1.9cqw;
  color: var(--pink);
}
#products {
  display: grid;
  container-type: inline-size;
  gap: 14px;
}
article {
  display: grid;
  background: var(--panel);
  box-shadow: 0 8px 28px #89445b0c,0 0 0 1px #7b3c5b14;
  overflow: hidden;
  grid-template-columns: 50% minmax(0,1fr);
  --pad: 1.8cqw;
  border-radius: 16px;
}
.hero {
  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 1920/1080;
  align-self: center;
  overflow: hidden;
  background: #ede9f1;
}
.hero img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  inset: 0;
}
.placeholder {
  display: grid;
  place-items: center;
  padding-right: 7%;
  font-size: 2.85cqw;
  font-weight: 650;
  letter-spacing: .08em;
  color: color-mix(in srgb,var(--badge-ink) 65%,var(--ink));
  background:
    radial-gradient(ellipse at 10% 95%, #fb729926, transparent 64%),
    radial-gradient(ellipse at 97% 0, #c19bea22, transparent 66%),
    linear-gradient(125deg, var(--badge), var(--panel));
}
.placeholder::before {
  content: '';
  position: absolute;
  width: 58%;
  aspect-ratio: 2.5;
  border: 1px solid #fb729940;
  border-radius: 50%;
  rotate: -16deg;
  margin-right: 7%;
}
.details {
  position: relative;
  min-width: 0;
}
.view {
  position: absolute;
  inset: 0;
  padding: var(--pad);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  animation: enter .22s ease-out;
}
.strip {
  height: 47%;
  position: relative;
  min-width: 0;
}
.track {
  height: 100%;
  display: flex;
  gap: .8cqw;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}
.track::-webkit-scrollbar {
  display: none;
}
.track:active {
  cursor: grabbing;
}
.track:focus-visible {
  outline: 2px solid var(--pink);
  outline-offset: 2px;
}
.thumb {
  flex: none;
  height: 100%;
  width: auto;
  max-width: 21cqw;
  object-fit: cover;
  pointer-events: none;
  border-radius: 8px;
}
.edge {
  position: absolute;
  top: 0;
  height: 100%;
  width: 6cqw;
  display: flex;
  align-items: center;
  pointer-events: none;
  background: linear-gradient(90deg,transparent,var(--panel) 98%);
}
.edge.right {
  right: -1px;
  justify-content: end;
}
.edge.left {
  left: -1px;
  background: linear-gradient(-90deg,transparent,var(--panel) 98%);
}
.round {
  aspect-ratio: 1;
  border-radius: 50%;
  background: white;
  color: #302b35;
  box-shadow: 0 3px 14px #2316292e;
  pointer-events: auto;
  width: 29px;
}
.right .round {
  margin-right: 5px;
}
.left .round {
  margin-left: 5px;
}
.left .ico {
  transform: rotate(180deg);
}
.info h3 {
  line-height: 1.32;
  letter-spacing: .01em;
  font-weight: 700;
  font-size: clamp(16px,2.1cqw,22px);
}
.pack-size {
  display: inline-block;
  margin-top: .4cqw;
  padding: .14em .55em;
  border-radius: 6px;
  background: var(--badge);
  color: var(--badge-ink);
  font: 700 clamp(12px,1.4cqw,14px)/1.35 Arial,sans-serif;
  letter-spacing: .025em;
}
.actions {
  gap: .8cqw;
}
.price {
  display: flex;
  align-items: baseline;
  gap: .62cqw;
  margin-right: auto;
  line-height: 1;
  color: var(--price);
  white-space: nowrap;
}
.price strong {
  font: 700 3.85cqw/.96 Arial;
  letter-spacing: -.05em;
}
.price small {
  font-size: .55em;
  margin-right: 2px;
  letter-spacing: 0;
}
.price span {
  font-weight: 600;
}
.price s {
  font: 400 1.15cqw Arial;
  color: var(--muted);
}
.add,.buy,.goto,.mini {
  font-weight: 700;
  color: white;
}
.add {
  width: 5.25cqw;
  background: #24212c;
  min-width: 40px;
}
.add .ico {
  width: clamp(18px,2.35cqw,24px);
  height: auto;
  aspect-ratio: 1;
}
.add[aria-pressed=true] {
  background: #396d5a;
}
.buy {
  font-size: clamp(14px,1.65cqw,17px);
  width: 15.5cqw;
  background: var(--pink);
  letter-spacing: .055em;
  box-shadow: 0 5px 14px #fb729933;
}
.pay {
  padding: 0 calc(var(--pad) * 1.2);
}
.channel {
  height: 50%;
  align-items: stretch;
  flex-direction: column;
  justify-content: center;
  gap: 1.5cqw;
}
.channel+.channel {
  border-top: 1px solid var(--line);
}
.channel:only-child {
  height: 100%;
  gap: 2.4cqw;
}
.channel p, .price:not(:has(strong)) {
  color: var(--muted);
  font-size: clamp(12px,1.55cqw,16px);
}
a.goto {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}
.channel h3 {
  line-height: 1.3;
  font-size: clamp(16px,1.95cqw,20px);
}
.back {
  color: var(--muted);
  gap: 4px;
}
.back .ico {
  width: 1.3em;
  height: 1.3em;
}
.logos {
  display: flex;
  gap: .85cqw;
}
.logo {
  display: grid;
  place-items: center;
  width: 7.2cqw;
  height: 4.6cqw;
  border: 1px solid #e6e5ea;
  border-radius: .82cqw;
  background: #fff;
  min-width: 55px;
  min-height: 34px;
}
.wechat,.alipay {
  height: 2.95cqw;
  width: 2.95cqw;
  min-height: 23px;
  min-width: 23px;
}
.wechat {
  width: 3.35cqw;
}
.visa,.paypal {
  width: 6.2cqw;
  height: 4cqw;
  min-width: 50px;
  min-height: 31px;
}
.goto {
  background: var(--pink);
  min-width: max(133px,16.7cqw);
  font-size: clamp(13px,1.5cqw,16px);
  gap: 1cqw;
}
.goto .ico {
  width: 1.1em;
  height: 1.1em;
}
.global {
  background: #272533;
  font-weight: 600;
}
.global b {
  font: 800 1em Arial;
  letter-spacing: -.03em;
}
dialog {
  width: min(92vw,460px);
  border: none;
  padding: 22px;
  border-radius: 20px;
  background: var(--panel);
  color: var(--ink);
}
dialog::backdrop {
  background: #19142494;
  backdrop-filter: blur(8px);
}
dialog h3 {
  font-size: 20px;
}
.modal-top {
  margin-bottom: 15px;
}
.close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f6f2f4;
  color: #342d37;
}
.cart-line {
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid var(--line);
}
.cart-line img {
  width: 75px;
  aspect-ratio: 16/9;
  border-radius: 6px;
  object-fit: cover;
}
.cart-line p {
  font-size: 14px;
  font-weight: 600;
  flex: 1;
}
.remove {
  color: var(--muted);
  font-size: 13px;
}
.mini {
  border-radius: 8px;
  background: var(--pink);
  height: 36px;
  padding: 0 11px;
  font-size: 14px;
}
.empty {
  padding: 24px 0;
  color: var(--muted);
  text-align: center;
}
#notice {
  position: fixed;
  bottom: 26px;
  left: 50%;
  translate: -50% 0;
  z-index: 45;
  border-radius: 12px;
  background: #211d29f2;
  color: white;
  font-size: 14px;
  padding: 12px 20px;
  max-width: 92vw;
  width: max-content;
  text-align: center;
  box-shadow: 0 5px 28px #22132b22;
  pointer-events: none;
}
.hero::after {
  content: '';
  position: absolute;
  inset: 0 -1px 0 auto;
  width: 23%;
  background: linear-gradient(90deg,transparent,color-mix(in srgb,var(--panel) 9%,transparent) 22%,color-mix(in srgb,var(--panel) 50%,transparent) 54%,color-mix(in srgb,var(--panel) 91%,transparent) 84%,var(--panel) 99%);
  pointer-events: none;
}
header {
  margin: 0 0 12px;
}
.round .ico {
  width: 17px;
}
.price span,.price s,.back {
  font-size: clamp(12px,1.37cqw,14px);
}
.buy,.add,.goto {
  height: clamp(35px,4.55cqw,46px);
  border-radius: 8px;
}
:host([data-dark]) {
  --panel: #25202c;
  --ink: #fff7fc;
  --muted: #b7acbf;
  --line: #493f50;
  --price: #ff99b7;
  --badge: #52293e;
  --badge-ink: #ffa7c4;
}
:host([data-dark]) .basket {
  border-color: #4b3e4c;
}
:host([data-dark]) .basket:hover {
  background: #392c3c;
}
:host([data-dark]) .add[aria-pressed=false],:host([data-dark]) .global {
  background: #484050;
}
:host([data-dark]) article {
  box-shadow: 0 0 0 1px #433341;
}
@keyframes enter {
  from {
    opacity: .1;
    translate: 6px 0;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}
@media(hover:hover) {
  .goto:hover,.buy:hover,.add:hover,.mini:hover {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }
  .round:hover,.basket:hover {
    background: #fff2f5;
  }
  .back:hover,.remove:hover {
    color: var(--pink);
  }
}
@media(pointer:coarse) {
  #roles button {
    font-size: 2.65cqw;
    padding: .48em .7em;
  }
  .parts button {
    min-width: 5.3cqw;
    min-height: 4.6cqw;
    font-size: 2cqw;
  }
}
@media(prefers-reduced-motion:reduce) {
  *,*::before,*::after {
    animation: none!important;
    transition: none!important;
    scroll-behavior: auto!important;
  }
}
@container (max-width:680px) {
  .strip {
    height: 43%;
  }
  .info h3 {
    font-size: 15px;
  }
  .price {
    gap: 4px;
  }
  .buy {
    font-size: 13px;
  }
}

</style>
      <svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
      <symbol id="cart" viewBox="0 0 24 24"><path d="M2 3h2.8l2.5 12.2c.2.9.9 1.5 1.9 1.5H19a2 2 0 0 0 1.9-1.6L22 7H6"/><circle cx="9.8" cy="20.4" r=".85"/><circle cx="18.3" cy="20.4" r=".85"/></symbol>
      <symbol id="plus" viewBox="0 0 24 24"><path d="M1.8 4H5l2 12a2 2 0 0 0 2 1.5h10a2 2 0 0 0 1.9-1.6L22 7M10 8h7m-3.5-3.5v7M9.5 21h.6m7.9 0h.6"/></symbol>
      <symbol id="next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
      <symbol id="ext" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></symbol>
      <symbol id="undo" viewBox="0 0 24 24"><path d="m9 5-7 7 7 7M2 12h19"/></symbol>
      <symbol id="check" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></symbol>
      </svg>

      <header><h2><svg class="brand" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="10" width="35" height="30" rx="7" fill="#ffb4c9" transform="rotate(-12 19 25)"/><rect x="9" y="12" width="34" height="30" rx="7" fill="var(--pink)" stroke="#fff8fa" stroke-width="2"/><circle cx="19" cy="22" r="3.2" fill="white"/><path d="m14 35 7-7 4 4 7-9 7 12Z" fill="white"/><path d="M37 0Q38 9 47 10Q38 11 37 20Q36 11 27 10Q36 9 37 0" fill="#ff9cb9" stroke="#fff8fa" stroke-width="1.5"/></svg>赞助原图</h2><button class="basket" id="openCart"><svg class="ico"><use href="#cart"/></svg>购物车<span class="count">0</span></button></header>
      <div id="roles" role="group" aria-label="按角色筛选"></div>
      <section id="products" aria-label="原图合集"></section>


      <template id="product">
      <article>
      <div class="hero"><img class="cover" draggable="false" alt=""></div>
      <div class="details">
      <div class="view info">
      <div class="strip"><div class="track" tabindex="0" role="group" aria-label="左右滑动浏览预览图"></div>
      <div class="edge left" hidden><button class="round" aria-label="向左查看更多" title="向左查看更多"><svg class="ico"><use href="#next"/></svg></button></div>
      <div class="edge right"><button class="round" aria-label="向右查看更多" title="向右查看更多"><svg class="ico"><use href="#next"/></svg></button></div></div>
      <div><div class="row"><h3></h3>
      <div class="parts" role="group" aria-label="切换关联作品" hidden>
        <button>01</button>
        <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m8.5 15.5 7-7M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3"/></svg>
        <button>02</button>
      </div></div><span class="pack-size"></span></div>
      <div class="actions"><div class="price"><strong><small>¥</small><span style="font:inherit"></span></strong><span>入会价</span><s></s></div><button class="add" aria-label="加入购物车" aria-pressed="false"><svg class="ico"><use href="#plus"/></svg></button><button class="buy">立即购买</button></div>
      </div>
      <div class="view pay" hidden>
      <div class="channel"><div class="row"><h3>国内通道</h3><button class="back"><svg class="ico"><use href="#undo"/></svg>返回商品</button></div>
      <div class="row"><div class="logos"><span class="logo" title="微信支付"><svg class="wechat" viewBox="0 0 48 43" role="img" aria-label="微信支付"><path fill="#07c160" d="M24 1C11.3 1 1 9.6 1 20.4c0 6 3.4 11.4 8.8 14.9.6.4.8.8.6 1.5L9.2 41c-.2.7.4 1.3 1.2.9l5.7-3.1c.7-.4 1.2-.4 1.9-.2 2 .5 3.9.7 6 .7 12.7 0 23-8.5 23-18.9 0-4.3-1.7-8.2-4.5-11.3L23.8 28c-.9.9-2.3.8-3-.3l-7.2-12.3c-.3-.6.1-1.1.8-.8l8.5 4.5c.7.3 1.2.3 1.8-.1L42 8.5C37.8 3.9 31.3 1 24 1Z"/></svg></span><span class="logo" title="支付宝"><img class="alipay" alt="支付宝" src="data:image/svg+xml;base64,PHN2ZyBjbGFzcz0iYWxpcGF5IiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IuaUr+S7mOWunSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2aWV3Qm94PSI1MyAxNDIgMTg4IDE4NyI+PGcgZmlsbD0ibm9uZSIgZmlsbC1ydWxlPSJldmVub2RkIj48cmVjdCB3aWR0aD0iNzUwIiBoZWlnaHQ9IjQ3MSIgcng9IjQwIi8+PHBhdGggZmlsbD0iIzE2NzdGRiIgZD0iTTk5LjQ2IDI0My4zNWMtNC44LjYtMTMuMjAzIDIuNC0xOC4wMDQgNi42LTE0LjQwMyAxMi41OTktNi4wMDEgMzQuNzk4IDIzLjQwNiAzNC43OTggMTYuODAzIDAgMzMuNjA3LTEwLjggNDYuODEtMjcuNTk5LTE5LjIwNC05LTM0LjgwOC0xNS42LTUyLjIxMi0xMy44eiIvPjxwYXRoIGZpbGw9IiMxNjc3RkYiIGQ9Ik0yMDcuMDM0IDI1OC43OTdjMjcuMDA2IDkgMzMuMDA3IDkuNiAzMy4wMDcgOS42di05NS45OThjMC0xNi4yLTEzLjIwMy0yOS4zOTktMzAuMDA2LTI5LjM5OUg4NC4wMDdDNjcuODAzIDE0MyA1NCAxNTYuMiA1NCAxNzIuNHYxMjUuOTk2YzAgMTYuMTk5IDEzLjIwMyAyOS4zOTkgMzAuMDA3IDI5LjM5OWgxMjYuMDI4YzE2LjIwMyAwIDMwLjAwNi0xMy4yIDMwLjAwNi0yOS40di0xLjJzLTQ4LjAxLTE5Ljc5OS03Mi42MTYtMzEuNzk5Yy0xNi4yMDMgMTkuOC0zNy4yMDggMzIuNC01OS40MTMgMzIuNC0zNy4yMDggMC00OS44MTEtMzIuNC0zMS44MDctNTMuMzk5IDMuNi00LjggMTAuMjAyLTkgMjAuNDA0LTExLjQgMTUuNjA0LTMuNiA0MC44MSAyLjQgNjQuMjE1IDEwLjIgNC4yLTcuOCA3LjgwMS0xNi4yIDEwLjIwMi0yNS4ySDk4LjQxdi03LjE5OWgzNy4yMDh2LTE0LjRoLTQ1LjYxdi03LjJoNDUuNjFWMTcwLjZzMC0zIDMtM2gxOC4wMDV2MjIuMmg0NS4wMXY2LjZoLTQ1LjAxdjEzLjJoMzYuNjA4Yy0zLjYgMTQuMzk5LTkuMDAyIDI3LjU5OC0xNS42MDQgMzguOTk4IDEyLjAwMyA0LjIgMjIuMjA1IDcuOCAyOS40MDcgMTAuMnoiLz48L2c+PC9zdmc+"></span></div>
      <button class="goto" data-store="B 站小店">前往小店<svg class="ico"><use href="#ext"/></svg></button></div></div>
      <div class="channel"><h3>海外通道</h3><div class="row"><div class="logos"><span class="logo" title="Visa"><img class="visa" alt="Visa" src="data:image/svg+xml;base64,PHN2ZyBjbGFzcz0idmlzYSIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJWaXNhIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3NTAgNDcxIj48cGF0aCBmaWxsPSIjMEU0NTk1IiBkPSJNMjc4LjE5OCAzMzQuMjI4bDMzLjM2LTE5NS43NjNoNTMuMzU4bC0zMy4zODQgMTk1Ljc2M2gtNTMuMzM0ek01MjQuMzA3IDE0Mi42ODdjLTEwLjU3LTMuOTY2LTI3LjEzNS04LjIyMi00Ny44MjItOC4yMjItNTIuNzI1IDAtODkuODYzIDI2LjU1MS05MC4xOCA2NC42MDQtLjI5NyAyOC4xMjkgMjYuNTE0IDQzLjgyMSA0Ni43NTQgNTMuMTg1IDIwLjc3IDkuNTk3IDI3Ljc1MiAxNS43MTYgMjcuNjUyIDI0LjI4My0uMTMzIDEzLjEyMy0xNi41ODYgMTkuMTE2LTMxLjkyNCAxOS4xMTYtMjEuMzU1IDAtMzIuNzAxLTIuOTY3LTUwLjIyNS0xMC4yNzRsLTYuODc3LTMuMTEyLTcuNDg4IDQzLjgyM2MxMi40NjMgNS40NjYgMzUuNTA4IDEwLjE5OSA1OS40MzggMTAuNDQ1IDU2LjA5IDAgOTIuNTAyLTI2LjI0OCA5Mi45MTYtNjYuODg0LjE5OS0yMi4yNy0xNC4wMTYtMzkuMjE2LTQ0LjgwMS01My4xODgtMTguNjUtOS4wNTYtMzAuMDcyLTE1LjA5OS0yOS45NTEtMjQuMjY5IDAtOC4xMzcgOS42NjgtMTYuODM4IDMwLjU1OS0xNi44MzggMTcuNDQ3LS4yNzEgMzAuMDg4IDMuNTM0IDM5LjkzNiA3LjVsNC43ODEgMi4yNTkgNy4yMzItNDIuNDI4TTY2MS42MTUgMTM4LjQ2NGgtNDEuMjNjLTEyLjc3MyAwLTIyLjMzMiAzLjQ4Ni0yNy45NDEgMTYuMjM0TDUxMy4yIDMzNC4xaDU2LjAzMXM5LjE2LTI0LjEyMSAxMS4yMzItMjkuNDE4YzYuMTIzIDAgNjAuNTU1LjA4NCA2OC4zMzYuMDg0IDEuNTk2IDYuODU0IDYuNDkyIDI5LjMzNCA2LjQ5MiAyOS4zMzRoNDkuNTEybC00My4xODgtMTk1LjYzNnptLTY1LjQxNyAxMjYuNDA4YzQuNDE0LTExLjI3OSAyMS4yNi01NC43MjQgMjEuMjYtNTQuNzI0LS4zMTQuNTIxIDQuMzgxLTExLjMzNCA3LjA3NC0xOC42ODRsMy42MDcgMTYuODc4czEwLjIxNyA0Ni43MjkgMTIuMzUyIDU2LjUyN2gtNDQuMjkzdi4wMDN6Ii8+PHBhdGggZD0iTTQ1Ljg3OSAxMzguNDY1bC0uNjgyIDQuMDcyYzIxLjA5MyA1LjEwNiAzOS45MzIgMTIuNDk2IDU2LjQyNiAyMS42OWw0Ny4zNDYgMTY5LjY4NyA1Ni40NTUtLjA2MiA4NC4wMDQtMTk1LjM4N2gtNTYuNTI2TDE4MC42NjQgMjcxLjk2bC01LjU2NC0yNy4xM2E4Ny45NCA4Ny45NCAwIDAgMC0uODM0LTIuNTJsLTE4LjE2LTg3LjMxOWMtMy4yMy0xMi4zOTYtMTIuNTk3LTE2LjA5NS0yNC4xODYtMTYuNTI3SDQ1Ljg3OXoiIGZpbGw9IiMwZTQ1OTUiLz48L3N2Zz4="></span><span class="logo" title="PayPal"><img class="paypal" alt="PayPal" src="data:image/svg+xml;base64,PHN2ZyBjbGFzcz0icGF5cGFsIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IlBheVBhbCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2aWV3Qm94PSIwIDAgNzgwIDUwMSI+PHBhdGggZmlsbD0iIzAwMzA4NyIgZD0iTTE2OC4zNzkgMTY5Ljg1M2MtOC4zOTktNS43NzQtMTkuMzU5LTguNjY4LTMyLjg4LTguNjY4SDgzLjE1M2MtNC4xNDUgMC02LjQzNSAyLjA3My02Ljg3IDYuMjE1TDU1LjAxOCAzMDAuODgzYy0uMjIxIDEuMzExLjEwNyAyLjUxLjk4MSAzLjYuODY5IDEuMDkyIDEuOTYyIDEuNjM1IDMuMjcxIDEuNjM1aDI0Ljg2NGM0LjM2MSAwIDYuNzU4LTIuMDY4IDcuMTk4LTYuMjE1bDUuODg4LTM1Ljk4NmMuMjE1LTEuNzQ0Ljk4Mi0zLjE2MiAyLjI5MS00LjI1NCAxLjMwOC0xLjA5IDIuOTQ0LTEuODAzIDQuOTA3LTIuMTMgMS45NjMtLjMyNCAzLjgxNC0uNDg3IDUuNTYyLS40ODcgMS43NDMgMCAzLjgxNC4xMSA2LjIxNy4zMjcgMi4zOTcuMjE4IDMuOTI1LjMyNCA0LjU4LjMyNCAxOC43NTYgMCAzMy40NzgtNS4yODUgNDQuMTY3LTE1Ljg2NiAxMC42ODQtMTAuNTc3IDE2LjAzMi0yNS4yNDMgMTYuMDMyLTQ0LjAwNCAwLTEyLjg2Ny00LjIwMi0yMi4xOTEtMTIuNTk3LTI3Ljk3NHptLTI2Ljk5IDQwLjA4Yy0xLjA5NCA3LjYzNS0zLjkyNiAxMi42NDktOC41MDYgMTUuMDQ5LTQuNTgxIDIuNDAzLTExLjEyNCAzLjU5OC0xOS42MjkgMy41OThsLTEwLjc5Ny4zMjcgNS41NjMtMzUuMDA3Yy40MzQtMi4zOTcgMS44NTEtMy41OTcgNC4yNTItMy41OTdoNi4yMThjOC43MiAwIDE1LjA0OSAxLjI1NyAxOC45NzUgMy43NjEgMy45MjQgMi41MSA1LjIzMyA3LjgwMSAzLjkyNCAxNS44Njl6Ii8+PHBhdGggZmlsbD0iIzAwOUNERSIgZD0iTTcyMC43OTQgMTYxLjE4NWgtMjQuMjA4Yy0yLjQwNSAwLTMuODIxIDEuMi00LjI1MyAzLjZsLTIxLjI2NyAxMzYuMDk5LS4zMjguNjU0YzAgMS4wOTYuNDM3IDIuMTI3IDEuMzExIDMuMTA5Ljg2OC45OCAxLjk2MyAxLjQ3MSAzLjI3IDEuNDcxaDIxLjU5NWM0LjEzOCAwIDYuNDI5LTIuMDY4IDYuODcxLTYuMjE1TDcyNS4wNSAxNjYuMDl2LS4zMjVjLS4wMDEtMy4wNTMtMS40MjMtNC41OC00LjI1Ni00LjU4eiIvPjxwYXRoIGZpbGw9IiMwMDMwODciIGQ9Ik00MjguMzEgMjEzLjg1NmMwLTEuMDg4LS40MzktMi4xMjYtMS4zMDYtMy4xMDYtLjg3NS0uOTgxLTEuODU4LTEuNDc0LTIuOTQ1LTEuNDc0aC0yNS4xOTJjLTIuNDA0IDAtNC4zNjYgMS4wOTYtNS44ODkgMy4yNzFsLTM0LjY3OSA1MS4wNC0xNC4zOTUtNDkuMDc1Yy0xLjA5NS0zLjQ4Ny0zLjQ5Mi01LjIzNi03LjE5Ny01LjIzNmgtMjQuNTQxYy0xLjA5MyAwLTIuMDc0LjQ5Mi0yLjk0MSAxLjQ3NC0uODc1Ljk4LTEuMzA5IDIuMDE5LTEuMzA5IDMuMTA2IDAgLjQ0IDIuMTI3IDYuODcxIDYuMzc5IDE5LjMwMyA0LjI1MiAxMi40MzUgOC44MzIgMjUuODQ5IDEzLjc0IDQwLjI0NSA0LjkwOCAxNC4zOTMgNy40NjkgMjIuMDMxIDcuNjg4IDIyLjg5OC0xNy44ODYgMjQuNDMtMjYuODI2IDM3LjUxNy0yNi44MjYgMzkuMjU5IDAgMi44MzggMS40MTYgNC4yNTQgNC4yNTMgNC4yNTRoMjUuMTkyYzIuMzk4IDAgNC4zNi0xLjA4OCA1Ljg4OS0zLjI3bDgzLjQyNy0xMjAuMzk5Yy40MzQtLjQzMy42NTItMS4xOTMuNjUyLTIuMjl6Ii8+PHBhdGggZmlsbD0iIzAwOUNERSIgZD0iTTY2Mi44ODcgMjA5LjI3NmgtMjQuODY2Yy0zLjA1NSAwLTQuOTA0IDMuNi01LjU1OCAxMC43OTgtNS42NzctOC43MjEtMTYuMDMxLTEzLjA4OC0zMS4wODMtMTMuMDg4LTE1LjcwNCAwLTI5LjA2NiA1Ljg5LTQwLjA3NyAxNy42NjgtMTEuMDE2IDExLjc3OC0xNi41MjEgMjUuNjMxLTE2LjUyMSA0MS41NTEgMCAxMi44NzEgMy43NjEgMjMuMTIxIDExLjI4NSAzMC43NTIgNy41MjUgNy42MzkgMTcuNjEyIDExLjQ1MSAzMC4yNjYgMTEuNDUxIDYuMzIzIDAgMTIuNzU3LTEuMzExIDE5LjMtMy45MjYgNi41NDQtMi42MTcgMTEuNjY1LTYuMTA1IDE1LjM3OS0xMC40NjkgMCAuMjE5LS4yMjIgMS4xOTktLjY1NSAyLjk0My0uNDQgMS43NDgtLjY1NSAzLjA1OS0uNjU1IDMuOTI2IDAgMy40OTQgMS40MTQgNS4yMzQgNC4yNTQgNS4yMzRoMjIuNTc2YzQuMTM4IDAgNi41NDEtMi4wNjggNy4xOTQtNi4yMTVsMTMuNDE1LTg1LjM5Yy4yMTUtMS4zMDktLjExMi0yLjUwNy0uOTgyLTMuNTk5LS44NzUtMS4wODktMS45NjMtMS42MzYtMy4yNzItMS42MzZ6bS00Mi42OTQgNjQuNDUzYy01LjU2MiA1LjQ1My0xMi4yNjggOC4xNzgtMjAuMTIgOC4xNzgtNi4zMjggMC0xMS40NDktMS43NDItMTUuMzc3LTUuMjM0LTMuOTI3LTMuNDg0LTUuODktOC4yODMtNS44OS0xNC4zOTUgMC04LjA2NSAyLjcyNi0xNC44ODYgOC4xOC0yMC40NDcgNS40NDctNS41NjIgMTIuMjE0LTguMzQzIDIwLjI4NS04LjM0MyA2LjEwMSAwIDExLjE3MyAxLjggMTUuMjEyIDUuMzk3IDQuMDMyIDMuNiA2LjA1NCA4LjU2MyA2LjA1NCAxNC44ODktLjAwMSA3Ljg1MS0yLjc4MyAxNC41MDUtOC4zNDQgMTkuOTU1eiIvPjxwYXRoIGZpbGw9IiMwMDMwODciIGQ9Ik0yOTEuMjMxIDIwOS4yNzZoLTI0Ljg2NWMtMy4wNTggMC00LjkwOCAzLjYtNS41NjMgMTAuNzk4LTUuODg5LTguNzIxLTE2LjI1LTEzLjA4OC0zMS4wODEtMTMuMDg4LTE1LjcwNCAwLTI5LjA2NSA1Ljg5LTQwLjA3OCAxNy42NjgtMTEuMDE2IDExLjc3OC0xNi41MjEgMjUuNjMxLTE2LjUyMSA0MS41NTEgMCAxMi44NzEgMy43NjMgMjMuMTIxIDExLjI4OCAzMC43NTIgNy41MjUgNy42MzkgMTcuNjEgMTEuNDUxIDMwLjI2MiAxMS40NTEgNi4xMDQgMCAxMi40MzMtMS4zMTEgMTguOTc1LTMuOTI2IDYuNTQzLTIuNjE3IDExLjc3OC02LjEwNSAxNS43MDQtMTAuNDY5LS44NzUgMi42MTctMS4zMDkgNC45MDgtMS4zMDkgNi44NjkgMCAzLjQ5NCAxLjQxNyA1LjIzNCA0LjI1MyA1LjIzNGgyMi41NzRjNC4xNDEgMCA2LjU0My0yLjA2OCA3LjE5OC02LjIxNWwxMy40MTMtODUuMzljLjIxNS0xLjMwOS0uMTExLTIuNTA3LS45ODEtMy41OTktLjg3My0xLjA4OS0xLjk2My0xLjYzNi0zLjI2OS0xLjYzNnptLTQyLjY5NiA2NC42MTVjLTUuNTYzIDUuMzUtMTIuMzgyIDguMDE2LTIwLjQ0NyA4LjAxNi02LjMyOSAwLTExLjQtMS43NDItMTUuMjE0LTUuMjM0LTMuODE5LTMuNDg0LTUuNzI2LTguMjgzLTUuNzI2LTE0LjM5NSAwLTguMDY1IDIuNzI1LTE0Ljg4NiA4LjE4LTIwLjQ0NyA1LjQ0OS01LjU2MiAxMi4yMTEtOC4zNDMgMjAuMjg0LTguMzQzIDYuMTA0IDAgMTEuMTc1IDEuOCAxNS4yMTQgNS4zOTcgNC4wMzIgMy42IDYuMDUyIDguNTYzIDYuMDUyIDE0Ljg4OSAwIDguMDctMi43ODEgMTQuNzc5LTguMzQzIDIwLjExN3oiLz48cGF0aCBmaWxsPSIjMDA5Q0RFIiBkPSJNNTQwLjAzNiAxNjkuODUzYy04LjM5OC01Ljc3NC0xOS4zNTYtOC42NjgtMzIuODc5LTguNjY4aC01Mi4wMTljLTQuMzY1IDAtNi43NjUgMi4wNzMtNy4xOTggNi4yMTVsLTIxLjI2NSAxMzMuNDgzYy0uMjIxIDEuMzExLjEwNiAyLjUxLjk4MSAzLjYuODY2IDEuMDkyIDEuOTYyIDEuNjM1IDMuMjcxIDEuNjM1aDI2LjgyNmMyLjYxNyAwIDQuMzYxLTEuNDE2IDUuMjM1LTQuMjUybDUuODktMzcuOTQ5Yy4yMTYtMS43NDQuOTgtMy4xNjIgMi4yOS00LjI1NCAxLjMwOS0xLjA5IDIuOTQzLTEuODAzIDQuOTA4LTIuMTMgMS45NjItLjMyNCAzLjgxMy0uNDg3IDUuNTYyLS40ODcgMS43NDMgMCAzLjgxNC4xMSA2LjIxNC4zMjcgMi4zOTkuMjE4IDMuOTMuMzI0IDQuNTguMzI0IDE4Ljc1OSAwIDMzLjQ3OS01LjI4NSA0NC4xNjgtMTUuODY2IDEwLjY4Ny0xMC41NzcgMTYuMDMxLTI1LjI0MyAxNi4wMzEtNDQuMDA0LjAwMS0xMi44NjctNC4yLTIyLjE5MS0xMi41OTUtMjcuOTc0em0tMzMuNTM0IDUzLjgyYy00Ljc5OSAzLjI3MS0xMS45OTcgNC45MDYtMjEuNTkyIDQuOTA2bC0xMC40Ny4zMjcgNS41NjMtMzUuMDA3Yy40MzItMi4zOTcgMS44NDktMy41OTcgNC4yNTItMy41OTdoNS44ODdjNC43OTcgMCA4LjYxNC4yMTggMTEuNDU0LjY1MyAyLjgzMS40MzkgNS41NjEgMS43OTkgOC4xNzggNC4wODkgMi42MTkgMi4yOSAzLjkyNiA1LjYxOCAzLjkyNiA5Ljk3OSAwIDkuMTYyLTIuNDAyIDE1LjM3Ni03LjE5OCAxOC42NXoiLz48L3N2Zz4="></span></div><button class="goto global" data-store="FANBOX"><span>前往 <b>FANBOX</b></span><svg class="ico"><use href="#ext"/></svg></button></div></div>
      </div>
      </div></article>
      </template>
      <dialog id="basket" aria-label="购物车"><div class="modal-top"><h3>购物车</h3><button class="close" aria-label="关闭购物车"><svg class="ico"><use href="#close"/></svg></button></div><div id="cartList"></div></dialog>
      <div id="notice" role="status" hidden></div>
      <!-- Alipay (symbol only), Visa and PayPal SVGs: payment-icons 1.2.1, https://github.com/muffinresearch/payment-icons, Mozilla Public License 2.0. Logos belong to their owners. -->
    `;
    const basket = $('#basket');
    $('#openCart').onclick = () => { renderCart(); basket.showModal(); };
    $('.close').onclick = () => basket.close();
    basket.onclick = event => {
      if (event.target !== basket) return;
      const box = basket.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) basket.close();
    };
    if (isLive) renderRoles();
    for (const group of products) {
      group.items.forEach(item => renderCard(item, group));
    }
    showProducts();
    syncTheme();
    new MutationObserver(syncTheme).observe(document.body, {attributes: true, attributeFilter: ['class']});
    section.prepend(host);
  }
  mount();
})();
