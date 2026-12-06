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

function initDialog() {}
function initGallery() {}
function initExercise() {}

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

for (const fn of [initHeader, initScrollSpy, initSmoothAnchors, initDialog, initGallery, initExercise, initBrushReveal, initMapFacade, initStickyCta, initOrderForm, initAnalytics]) {
  try { fn(); } catch (err) { console.warn(fn.name, err); }
}
})();
