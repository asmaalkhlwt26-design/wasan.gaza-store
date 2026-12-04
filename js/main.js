'use strict';

const WA_NUMBER = '972593646505';
const waLink = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
const toLatinDigits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const toArabicDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
}
menuBtn.addEventListener('click', () => {
  setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const form = document.getElementById('contactForm');
const okMsg = document.getElementById('formOk');

const validators = {
  name(v) {
    v = v.trim();
    if (!v) return 'اكتب اسمك.';
    if (v.length < 3) return 'الاسم قصير، اكتب ٣ أحرف على الأقل.';
    return '';
  },
  phone(v) {
    v = toLatinDigits(v).replace(/[\s\-()]/g, '');
    if (!v) return 'اكتب رقم جوالك.';
    // 059XXXXXXXX أو 970/972 59XXXXXXXX (مع أو بدون +)
    if (!/^(?:(?:\+|00)?97[02]|0)5\d{8}$/.test(v)) return 'الرقم غير صحيح. مثال: 0593646505';
    return '';
  },
  section(v) {
    return v ? '' : 'اختر القسم الذي يهمك.';
  },
  message(v) {
    v = v.trim();
    if (!v) return 'اكتب تفاصيل طلبك.';
    if (v.length < 10) return 'التفاصيل قصيرة، اكتب ١٠ أحرف على الأقل.';
    return '';
  }
};

function validateField(field) {
  const error = validators[field.name](field.value);
  document.getElementById(field.name + 'Err').textContent = error;
  field.classList.toggle('is-invalid', Boolean(error));
  field.setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
}

const fields = [...form.querySelectorAll('input, select, textarea')];
fields.forEach(f => {
  f.addEventListener('blur', () => validateField(f));
  f.addEventListener('input', () => { if (f.classList.contains('is-invalid')) validateField(f); });
  f.addEventListener('change', () => { if (f.classList.contains('is-invalid')) validateField(f); });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  okMsg.textContent = '';
  const results = fields.map(validateField);
  if (!results.every(Boolean)) {
    fields[results.indexOf(false)].focus();
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  const text =
    `مرحباً وسن، أنا ${data.name.trim()}.\n` +
    `القسم: ${data.section}\n` +
    `رقم جوالي: ${toLatinDigits(data.phone).trim()}\n` +
    `طلبي: ${data.message.trim()}`;
  window.open(waLink(text), '_blank', 'noopener');
  okMsg.textContent = 'تم تجهيز طلبك. أكمل الإرسال من نافذة واتساب التي فُتحت.';
  form.reset();
});

const chips = [...document.querySelectorAll('.chip')];
const products = [...document.querySelectorAll('.product')];
const countEl = document.getElementById('count');

function applyFilter(filter) {
  let shown = 0;
  products.forEach(p => {
    const match = filter === 'all' || p.dataset.cat === filter;
    p.hidden = !match;
    p.classList.remove('reveal');
    if (match) {
      shown++;
      void p.offsetWidth;            
      p.classList.add('reveal');
    }
  });
  chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === filter)));
  countEl.textContent = `يعرض ${toArabicDigits(shown)} ${shown === 1 ? 'قطعة' : shown === 2 ? 'قطعتين' : shown <= 10 ? 'قطع' : 'قطعة'}`;
}
chips.forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

document.querySelectorAll('.order-link').forEach(a => {
  a.href = waLink(`مرحباً وسن، أريد الاستفسار عن: ${a.dataset.item}`);
});

const tapTargets = '.product, .collage figure, .logo, .btn, .footer-brand, .f-item, .nav-links a';
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  const el = e.target.closest(tapTargets);
  if (!el) return;
  el.classList.add('tap');
  setTimeout(() => el.classList.remove('tap'), 650);
}, { passive: true });

const navAnchors = [...navLinks.querySelectorAll('a[href^="#"]')];
const navTargets = navAnchors.map(a => document.querySelector(a.getAttribute('href')));

function updateActiveLink() {
  const line = window.innerHeight * 0.35;
  let current = 0;
  navTargets.forEach((sec, i) => {
    if (sec && sec.getBoundingClientRect().top <= line) current = i;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = navAnchors.length - 1;
  }
  navAnchors.forEach((a, i) => {
    const on = i === current;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
let spyTick = false;
window.addEventListener('scroll', () => {
  if (spyTick) return;
  spyTick = true;
  requestAnimationFrame(() => { updateActiveLink(); spyTick = false; });
}, { passive: true });
window.addEventListener('resize', updateActiveLink);
updateActiveLink();

document.getElementById('year').textContent = new Date().getFullYear();

document.addEventListener('touchstart', () => {}, { passive: true });
