/* Giáo trình Hán ngữ phiên bản 3 – landing page. JS thuần, không thư viện. */
(() => {
'use strict';

const CONFIG = {
  formEndpoint: '',  // URL Web App Google Apps Script (hoặc API riêng). Để rỗng = chế độ chạy thử
  ga4Id: '',         // vd 'G-XXXX'
  fbPixelId: '',
  hotlines: ['0986066630', '0395565628'],
  driveIds: { 1:'15334tx8W9IhyWnGTlQ-uxtGUyFe6UwA9', 2:'1eNUd4-0pKODZ7g8CecbLIVZ63oFp9Pn2', 3:'1mI4NcfE88VZKQ0UsH0FC8e0F4mYp5L2g', 4:'1kVpwqHr-IzPBEZjK7uMyikFqXR0S0lqK', 5:'1ikAVNXmWBpjA4Psyl7645E8mDRM7R7KK', 6:'1OtKgsJ7PksCGDNmYPaGiwMlC9EkRXWSe' },
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d465.4474225388759!2d105.75354777732501!3d21.049509616113916!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x313455916f602ef3%3A0xd63d9fb94c04f913!2sMCBooks!5e0!3m2!1sen!2sus!4v1711687051040!5m2!1sen!2sus',
};
// Cho phép kiểm thử ghi đè cấu hình (window.__CONFIG__ đặt trước khi script chạy)
if (window.__CONFIG__) Object.assign(CONFIG, window.__CONFIG__);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = (name, params) => window.__track && window.__track(name, params);
document.documentElement.classList.add('js');

/* Header: sentinel + IntersectionObserver (không lắng nghe scroll); menu mobile */
function initHeader() {
  const hd = $('#hd'), btn = $('#menu-btn'), nav = $('#nav'), sentinel = $('.hd-sentinel');
  new IntersectionObserver(([e]) => hd.classList.toggle('is-stuck', !e.isIntersecting)).observe(sentinel);

  const setOpen = (open, returnFocus) => {
    hd.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    if (open) $('a', nav).focus();
    else if (returnFocus) btn.focus();
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && hd.classList.contains('is-open')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (!hd.classList.contains('is-open')) return;
    if (e.key === 'Escape') setOpen(false, true);
    if (e.key === 'Tab') { // giữ focus trong menu + nút menu
      const items = [btn, ...$$('a', nav)], i = items.indexOf(document.activeElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 ? 0 : i + 1);
      e.preventDefault(); items[next].focus();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (hd.classList.contains('is-open') && !hd.contains(e.target)) setOpen(false);
  }, { passive: true });
  matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
}

/* Scrollspy: menu header + mục lục mục Nội dung */
function initScrollSpy() {
  const opts = { rootMargin: '-40% 0px -55% 0px' };
  const navMap = { 'gioi-thieu': '#gioi-thieu', 'noi-dung': '#gioi-thieu', 'doc-thu': '#doc-thu', 'uu-dai': '#uu-dai' };
  const navLinks = $$('#nav a');
  const setNav = href => navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === href));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) setNav(navMap[e.target.id] || '');
  }), opts);
  $$('.hero, #gioi-thieu, #noi-dung, #doc-thu, #uu-dai, #lien-he').forEach(s => io.observe(s));

  const tocLinks = $$('.toc a');
  if (!tocLinks.length) return;
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    tocLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + e.target.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }), opts);
  $$('.nd-it').forEach(a => io2.observe(a));
}

/* Cuộn mượt tới anchor, cập nhật hash bằng replaceState */
function initSmoothAnchors() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (a.dataset.cta) track('click_cta', { position: a.dataset.cta });
    const behavior = reduced ? 'auto' : 'smooth';
    if (id === 'top') window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
    history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
    // Chuyển focus cho bàn phím/trình đọc màn hình, nhưng không focus ô nhập (tránh bật bàn phím mobile)
    if (id !== 'top' && id !== 'main') {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
}

/* Dialog dùng chung: đọc thử Drive, ảnh trang thật, ảnh gallery */
const dialog = {};
function initDialog() {
  const dlg = $('#dlg'), body = $('#dlg-body'), title = $('#dlg-t'), ext = $('#dlg-ext');
  const nav = $('#dlg-nav'), count = $('#dlg-count'), root = document.documentElement;
  const native = typeof dlg.showModal === 'function';
  let opener = null, images = null, idx = 0;

  const showImage = i => {
    idx = (i + images.length) % images.length;
    const it = images[idx], img = new Image();
    img.src = it.src; img.alt = it.alt; img.width = it.w; img.height = it.h; img.decoding = 'async';
    body.replaceChildren(img);
    count.textContent = `${idx + 1} / ${images.length}`;
  };
  const close = () => { if (native) dlg.close(); else onClose(); };
  const onClose = () => {
    if (!native) { dlg.removeAttribute('open'); $$('body > :not(dialog)').forEach(el => { el.inert = false; }); }
    body.replaceChildren(); // gỡ iframe/ảnh khi đóng
    root.classList.remove('is-locked');
    dlg.className = 'dlg';
    if (opener && opener.isConnected) opener.focus();
  };

  dialog.open = ({ title: t, node, images: imgs, index = 0, ext: href, kind = '' }) => {
    opener = document.activeElement;
    title.textContent = t;
    ext.hidden = !href; if (href) ext.href = href;
    dlg.className = 'dlg' + (kind ? ' dlg-' + kind : '');
    images = imgs || null;
    nav.hidden = !images || images.length < 2;
    if (images) showImage(index); else body.replaceChildren(node);
    root.classList.add('is-locked');
    if (native) dlg.showModal();
    else { dlg.setAttribute('open', ''); $$('body > :not(dialog)').forEach(el => { el.inert = true; }); $('#dlg-x').focus(); }
  };
  dialog.close = close;

  dlg.addEventListener('close', onClose);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); // bấm nền
  $('#dlg-x').addEventListener('click', close);
  $('#dlg-prev').addEventListener('click', () => showImage(idx - 1));
  $('#dlg-next').addEventListener('click', () => showImage(idx + 1));
  dlg.addEventListener('keydown', e => {
    if (!native && e.key === 'Escape') close();
    if (!images || images.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); showImage(idx - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showImage(idx + 1); }
  });

  // Ảnh trang thật trong sách
  const REAL = {
    'bai-khoa': ['Bài khóa', 827, 1000], 'tu-moi': ['Từ mới', 714, 1000], 'chu-thich': ['Chú thích', 900, 674],
    'ngu-am': ['Ngữ âm', 757, 1000], 'ngu-phap': ['Ngữ pháp', 792, 1000], 'tap-viet': ['Tập viết', 649, 1000], 'bai-tap': ['Bài tập', 722, 1000],
  };
  $$('[data-real]').forEach(btn => btn.addEventListener('click', () => {
    const keys = btn.dataset.real.split(' ');
    const name = btn.closest('article').querySelector('h3').textContent;
    dialog.open({
      kind: 'img', title: 'Trang thật trong sách · ' + name,
      images: keys.map(k => ({ src: `assets/img/original/${k}.webp`, alt: 'Ảnh chụp trang sách thật, phần ' + REAL[k][0], w: REAL[k][1], h: REAL[k][2] })),
    });
  }));
}

/* Đọc thử: iframe Drive chỉ được tạo khi mở và bị gỡ khi đóng */
function initPreview() {
  $$('.book[data-quyen]').forEach(btn => btn.addEventListener('click', () => {
    const n = +btn.dataset.quyen, id = CONFIG.driveIds[n];
    const zh = $('.book-tq small', btn).textContent;
    const wrap = document.createElement('div');
    wrap.className = 'drv';
    wrap.innerHTML = '<p class="drv-load"><span>Đang mở sách…</span><i></i></p>';
    const f = document.createElement('iframe');
    f.src = `https://drive.google.com/file/d/${id}/preview`;
    f.allow = 'autoplay'; f.loading = 'lazy'; f.title = `Đọc thử Quyển ${n}`;
    f.addEventListener('load', () => wrap.classList.add('is-loaded'));
    wrap.append(f);
    dialog.open({ kind: 'drive', title: `Đọc thử · Quyển ${n} (${zh})`, node: wrap, ext: `https://drive.google.com/file/d/${id}/view` });
    track('open_preview', { quyen: n });
  }));
}

/* Gallery: Trước/Sau cuộn theo bề rộng một ảnh, phím ←/→, bấm ảnh mở lightbox */
function initGallery() {
  const trackEl = $('#gal-track');
  if (!trackEl) return;
  const step = () => {
    const li = $('li', trackEl);
    return li ? li.getBoundingClientRect().width + parseFloat(getComputedStyle($('ul', trackEl)).columnGap || 20) : 300;
  };
  const go = d => trackEl.scrollBy({ left: d * step(), behavior: reduced ? 'auto' : 'smooth' });
  $('#gal-prev').addEventListener('click', () => go(-1));
  $('#gal-next').addEventListener('click', () => go(1));
  trackEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  const items = $$('.gal-it', trackEl);
  const images = items.map((b, i) => ({ src: `assets/img/gallery/anh-that-${i + 1}.webp`, alt: $('img', b).alt, w: 1200, h: 1200 }));
  items.forEach((b, i) => b.addEventListener('click', () => dialog.open({ kind: 'img', title: 'Ảnh chụp sách thật', images, index: i })));
}

/* Bài tập: nút «Xem đáp án» */
function initExercise() {
  $$('.ex-btn').forEach(btn => btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.closest('.ex').classList.toggle('is-shown', on);
  }));
}

/* Nét bút dưới tiêu đề mục "vẽ ra" một lần khi vào khung nhìn */
function initBrushReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.h2').forEach(h => io.observe(h));
}

function initMapFacade() {}
function initStickyCta() {}
function initOrderForm() {}
function initAnalytics() {}

for (const fn of [initHeader, initScrollSpy, initSmoothAnchors, initDialog, initPreview, initGallery, initExercise, initBrushReveal, initMapFacade, initStickyCta, initOrderForm, initAnalytics]) {
  try { fn(); } catch (err) { console.warn(fn.name, err); }
}
})();
