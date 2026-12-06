/* Giáo trình Hán ngữ phiên bản 3 – landing page. JS thuần, không thư viện. */
(() => {
'use strict';

const CONFIG = {
  formEndpoint: '',  // URL Web App Google Apps Script (hoặc API riêng). Để rỗng = chế độ chạy thử
  ga4Id: '',         // vd 'G-XXXX'
  fbPixelId: '',
  hotlines: ['0986066630', '0395565628'],
  driveIds: { 1:'15334tx8W9IhyWnGTlQ-uxtGUyFe6UwA9', 2:'1eNUd4-0pKODZ7g8CecbLIVZ63oFp9Pn2', 3:'1mI4NcfE88VZKQ0UsH0FC8e0F4mYp5L2g', 4:'1kVpwqHr-IzPBEZjK7uMyikFqXR0S0lqK', 5:'1ikAVNXmWBpjA4Psyl7645E8mDRM7R7KK', 6:'1OtKgsJ7PksCGDNmYPaGiwMlC9EkRXWSe' },
  minFillMs: 3000,  // gửi sớm hơn khoảng này kể từ lúc mở trang thì coi là bot, lặng lẽ bỏ qua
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

/* Bản đồ dạng facade: chỉ tải Google Maps khi người dùng bấm */
function initMapFacade() {
  const btn = $('#map-btn'), box = $('#map');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    Object.assign(f, { src: CONFIG.mapEmbed, title: 'Bản đồ MCBooks', referrerPolicy: 'no-referrer-when-downgrade', loading: 'lazy' });
    f.setAttribute('allowfullscreen', '');
    const link = $('.map-ext', box), p = document.createElement('p');
    p.append(link);
    box.replaceChildren(f, p);
    f.focus();
  });
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();
}

/* Thanh CTA dính đáy: hiện khi hero đã qua và chưa tới phiếu đặt hàng/footer */
function initStickyCta() {
  const bar = $('#scta');
  if (!bar) return;
  const mq = matchMedia('(max-width: 899px)');
  const targets = { hero: $('.hero'), form: $('#order-w'), foot: $('#lien-he') };
  const seen = { hero: true, form: false, foot: false };
  const update = () => {
    const on = mq.matches && !seen.hero && !seen.form && !seen.foot;
    bar.classList.toggle('is-on', on);
    bar.inert = !on;
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => { for (const k in targets) if (targets[k] === e.target) seen[k] = e.isIntersecting; });
    update();
  });
  Object.values(targets).forEach(t => t && io.observe(t));
  mq.addEventListener('change', update);
  update();
}
/* Form đặt hàng: tỉnh/phường, kiểm tra, tạm tính, gửi đi */
function initOrderForm() {
  const form = $('#order');
  if (!form) return;
  const wrap = $('#order-w'), state = $('#f-state'), submit = $('#f-submit'), status = $('#f-status');
  const sumV = $('#sum-v'), sumS = $('#sum-s'), boxes = $$('input[name="san_pham_combo"]', form);
  let ward = $('#f-ward');
  const t0 = performance.now(), referrer = document.referrer;
  const money = n => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

  // UTM: đọc từ URL lúc mở trang, giữ trong sessionStorage
  const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  let utm = {};
  try { utm = JSON.parse(sessionStorage.getItem('gthn_utm') || '{}'); } catch (_) {}
  const qs = new URLSearchParams(location.search);
  if (UTM.some(k => qs.get(k))) {
    utm = {}; UTM.forEach(k => { if (qs.get(k)) utm[k] = qs.get(k); });
    try { sessionStorage.setItem('gthn_utm', JSON.stringify(utm)); } catch (_) {}
  }

  // Tỉnh/thành → phường/xã (wards.json chỉ tải khi chạm ô tỉnh)
  let wardsReq = null;
  const toTextWard = () => {
    if (ward.tagName === 'INPUT') return;
    const i = document.createElement('input');
    Object.assign(i, { type: 'text', id: 'f-ward', name: 'ward', autocomplete: 'address-level2', placeholder: 'Phường/xã', required: true });
    ward.replaceWith(i); ward = i;
  };
  const loadWards = () => wardsReq || (wardsReq = fetch('assets/wards.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => new Map(d))
    .catch(() => { toTextWard(); return null; }));
  state.addEventListener('focus', loadWards, { once: true });
  state.addEventListener('pointerdown', loadWards, { once: true, passive: true });
  state.addEventListener('change', async () => {
    const map = await loadWards();
    if (map && ward.tagName === 'SELECT') {
      const list = map.get(state.value) || [];
      ward.replaceChildren(new Option('Chọn phường/xã', ''), ...list.map(w => new Option(w, w)));
      ward.disabled = !state.value;
      ward.value = '';
    }
    if (state.value) setErr('state', '');
  });

  // Kiểm tra dữ liệu
  const normPhone = v => {
    let p = v.replace(/[\s.\-()]/g, '');
    if (p.startsWith('+84')) p = '0' + p.slice(3);
    else if (p.startsWith('84') && p.length === 11) p = '0' + p.slice(2);
    return p;
  };
  const picked = () => boxes.filter(b => b.checked);
  const rules = {
    name: () => $('#f-name').value.trim().length >= 2 ? '' : 'Vui lòng nhập họ và tên',
    phone: () => /^0(3|5|7|8|9)\d{8}$/.test(normPhone($('#f-phone').value)) ? '' : 'Số điện thoại chưa đúng (10 số, bắt đầu bằng 03/05/07/08/09)',
    address: () => $('#f-address').value.trim().length >= 5 ? '' : 'Vui lòng nhập địa chỉ cụ thể',
    state: () => state.value ? '' : 'Vui lòng chọn tỉnh/thành',
    ward: () => ward.value.trim() ? '' : 'Vui lòng chọn phường/xã',
    combo: () => picked().length ? '' : 'Vui lòng chọn ít nhất 1 combo',
  };
  const fieldsOf = k => k === 'combo' ? boxes : k === 'ward' ? [ward] : [$('#f-' + k)];
  function setErr(k, msg) {
    const err = $('#e-' + k);
    err.textContent = msg; err.hidden = !msg;
    fieldsOf(k).forEach(f => {
      if (msg) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'e-' + k); }
      else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
    });
    return !msg;
  }
  const check = k => setErr(k, rules[k]());
  form.addEventListener('focusout', e => {
    const k = (e.target.id || '').replace('f-', '');
    if (!rules[k] || k === 'combo') return;
    if (e.target.value.trim() || e.target.getAttribute('aria-invalid')) check(k);
  });

  // Tạm tính
  const totals = () => picked().reduce((a, b) => [a[0] + +b.dataset.p, a[1] + +b.dataset.o], [0, 0]);
  const updateSum = () => {
    const [t, o] = totals();
    sumV.textContent = t ? money(t) : '—';
    sumS.textContent = t ? 'Tiết kiệm ' + money(o - t) : '';
  };
  boxes.forEach(b => b.addEventListener('change', () => {
    b.closest('.cb').classList.toggle('is-on', b.checked);
    updateSum();
    if (picked().length) setErr('combo', '');
  }));

  // Gửi đi: URLSearchParams (simple request, không preflight), timeout 15s, thử lại 1 lần khi lỗi mạng
  const vnTime = () => new Date(Date.now() + 7 * 36e5).toISOString().replace('T', ' ').slice(0, 19);
  async function send(body) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
      try {
        // Lần 2 dùng no-cors: phản hồi opaque (đọc không được) vẫn coi là thành công
        const r = await fetch(CONFIG.formEndpoint, { method: 'POST', body, signal: ctrl.signal, mode: attempt ? 'no-cors' : 'cors' });
        if (r.type === 'opaque') return true;
        let j = null;
        try { j = JSON.parse(await r.text()); } catch (_) {}
        return r.ok && (!j || j.ok !== false);
      } catch (_) {
        if (attempt) return false;
      } finally { clearTimeout(timer); }
    }
    return false;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if ($('#f-website').value || performance.now() - t0 < CONFIG.minFillMs) return; // bot: lặng lẽ bỏ qua
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) { fieldsOf(bad[0])[0].focus(); return; }

    const [t] = totals(), combos = picked().map(b => b.value), phone = normPhone($('#f-phone').value);
    const data = {
      name: $('#f-name').value.trim(), phone, address: $('#f-address').value.trim(), ward: ward.value.trim(), state: state.value,
      san_pham_combo: combos.join(' | '), total_estimate: money(t), message: $('#f-message').value.trim(),
      utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '', ...utm,
      referrer, page_url: location.href, submitted_at: vnTime(), user_agent: navigator.userAgent,
    };
    status.textContent = '';
    submit.disabled = true; submit.textContent = 'Đang gửi…';
    const demo = !CONFIG.formEndpoint;
    const ok = demo ? (console.info('[Bản chạy thử] Payload đơn hàng:', data), true) : await send(new URLSearchParams(data));
    submit.disabled = false; submit.textContent = 'ĐẶT NGAY';
    if (!ok) { status.textContent = `Chưa gửi được đơn. Vui lòng thử lại hoặc gọi ${CONFIG.hotlines.join(' / ')}.`; submit.focus(); return; }
    track('generate_lead', { value: t, currency: 'VND' });
    showThanks(phone, combos, t, demo);
  });

  function showThanks(phone, combos, total, demo) {
    const box = document.createElement('div');
    box.className = 'thanks';
    box.innerHTML = '<h3 class="h3" tabindex="-1">Đã nhận đơn của bạn!</h3><p class="thanks-p"></p><ul class="thanks-l"></ul><p class="thanks-sum"></p>'
      + (demo ? '<p class="thanks-demo">(Bản chạy thử – đơn chưa được gửi đi. Cấu hình CONFIG.formEndpoint để nhận đơn.)</p>' : '')
      + '<button class="btn btn-ink" type="button">Đặt thêm đơn khác</button>';
    $('.thanks-p', box).textContent = `MCBooks sẽ gọi điện xác nhận đơn hàng qua số ${phone}.`;
    $('.thanks-l', box).append(...combos.map(c => Object.assign(document.createElement('li'), { textContent: c })));
    $('.thanks-sum', box).textContent = 'Tạm tính: ' + money(total);
    $('button', box).addEventListener('click', () => {
      form.reset(); boxes.forEach(b => b.closest('.cb').classList.remove('is-on'));
      if (ward.tagName === 'SELECT') { ward.replaceChildren(new Option('Chọn phường/xã', '')); ward.disabled = true; }
      updateSum(); box.remove(); form.hidden = false;
      form.setAttribute('tabindex', '-1'); form.focus();
    });
    form.hidden = true;
    wrap.append(box);
    $('h3', box).focus();
  }
}
/* Analytics: chỉ khi có ID; tải sau tương tác đầu tiên hoặc sau 4 giây rảnh */
function initAnalytics() {
  const { ga4Id, fbPixelId } = CONFIG;
  if (!ga4Id && !fbPixelId) return;
  const queue = [];
  const send = (name, params = {}) => {
    if (window.gtag) window.gtag('event', name, params);
    if (window.fbq) name === 'generate_lead' ? window.fbq('track', 'Lead', params) : window.fbq('trackCustom', name, params);
  };
  window.__track = (n, p) => queue.push([n, p]);
  const addScript = src => { const sc = document.createElement('script'); sc.async = true; sc.src = src; document.head.append(sc); };
  const EVENTS = ['pointerdown', 'keydown', 'scroll'];
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    EVENTS.forEach(t => removeEventListener(t, load));
    if (ga4Id) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', ga4Id);
      addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4Id));
    }
    if (fbPixelId && !window.fbq) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      addScript('https://connect.facebook.net/en_US/fbevents.js');
      f('init', fbPixelId); f('track', 'PageView');
    }
    window.__track = send;
    queue.splice(0).forEach(([n, p]) => send(n, p));
  };
  EVENTS.forEach(t => addEventListener(t, load, { once: true, passive: true }));
  setTimeout(() => (window.requestIdleCallback || (cb => setTimeout(cb, 1)))(load), 4000);
}

for (const fn of [initHeader, initScrollSpy, initSmoothAnchors, initDialog, initPreview, initGallery, initExercise, initBrushReveal, initMapFacade, initStickyCta, initOrderForm, initAnalytics]) {
  try { fn(); } catch (err) { console.warn(fn.name, err); }
}
})();
