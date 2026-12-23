// ローディング演出
document.body.classList.add('is-loading');
const pageLoader = document.getElementById('pageLoader');
const hideLoader = () => {
  if (!pageLoader) return;
  pageLoader.classList.add('is-hidden');
  document.body.classList.remove('is-loading');
};
window.addEventListener('load', () => window.setTimeout(hideLoader, 700));
window.setTimeout(hideLoader, 2800);

// モバイルナビの開閉
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', nav.classList.contains('is-open') ? 'true' : 'false');
  });
  // ナビ内リンクをタップしたら閉じる
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// =====================================================================
// お問い合わせフォームの送信先
// Google Apps Script（スプレッドシートに記録＋メール通知）。公開コードにメールアドレスは記載しません。
const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyQjkVtj12er2U_dKKvmetgCjdpPUkDPZ4seJ6XIyFy0o9yQfiI-7q4XQzjGlW9M5ZNCA/exec';
const FORM_TIMEOUT = 45000;
// =====================================================================

// お問い合わせフォーム（ページ遷移なし）
const form = document.getElementById('contactForm');
const thanks = document.getElementById('formThanks');
const errorMsg = document.getElementById('formError');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const privacyAgree = form.querySelector('[name="privacy_agree"]')?.checked;

    if (!name || !email || !privacyAgree) {
      alert('必須項目をご入力のうえ、プライバシーポリシーに同意してください。');
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      alert('メールアドレスの形式をご確認ください。');
      return;
    }

    const topics = [...form.querySelectorAll('[data-topic]:checked')].map((el) => el.value);
    document.getElementById('topicsValue').value = topics.join('、') || '未選択';

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '送信中…';
    if (thanks) thanks.hidden = true;
    if (errorMsg) errorMsg.hidden = true;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FORM_TIMEOUT);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form)),
        signal: controller.signal,
      });
      // 受付側が「記録できた」と返したときだけ、お礼を表示する
      const result = await res.json();
      if (!res.ok || result.ok !== true) throw new Error('送信に失敗しました');

      if (thanks) thanks.hidden = false;
      form.reset();
    } catch (err) {
      if (errorMsg) errorMsg.hidden = false;
    } finally {
      window.clearTimeout(timer);
      submitBtn.disabled = false;
      submitBtn.textContent = '無料相談を送信する';
    }
  });
}

// スクロールで要素を順に表示
const revealTargets = document.querySelectorAll(
  '.check__grid, .section-heading, .profile__grid, .voices__head, .faq__inner, .contact__grid'
);
revealTargets.forEach((element) => element.classList.add('reveal'));

const staggerTargets = document.querySelectorAll(
  '.compare-grid, .profile__strengths, .service-list, .works__grid, .voices__grid, .flow__list'
);
staggerTargets.forEach((element) => element.classList.add('reveal-stagger'));

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  [...revealTargets, ...staggerTargets].forEach((element) => observer.observe(element));
} else {
  [...revealTargets, ...staggerTargets].forEach((element) => element.classList.add('is-visible'));
}

// マウスに合わせてヒーローのタイポグラフィをわずかに動かす
const heroVisual = document.querySelector('.hero__visual');
const heroMonogram = document.querySelector('.hero__monogram');
if (heroVisual && heroMonogram && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  heroVisual.addEventListener('pointermove', (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroMonogram.style.setProperty('--mouse-x', `${x * 18}px`);
    heroMonogram.style.setProperty('--mouse-y', `${y * 14}px`);
  });
  heroVisual.addEventListener('pointerleave', () => {
    heroMonogram.style.removeProperty('--mouse-x');
    heroMonogram.style.removeProperty('--mouse-y');
  });
}

// スクロールでヘッダーと進捗ラインを更新する
const header = document.querySelector('.header');
const scrollProgress = document.getElementById('scrollProgress');
if (header || scrollProgress) {
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// お悩みチェック：選んだ数を表示する
const checkButtons = document.querySelectorAll('.check__list button');
const checkResult = document.getElementById('checkResult');
const checkCount = document.getElementById('checkCount');
checkButtons.forEach((button) => {
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    const count = document.querySelectorAll('.check__list button[aria-pressed="true"]').length;
    checkCount.textContent = count;
    checkResult.hidden = count === 0;
  });
});

// 料金のタブ（JSが動かない環境では両方のプランがそのまま表示される）
const priceTabs = document.getElementById('priceTabs');
if (priceTabs) {
  const tabs = [...priceTabs.querySelectorAll('[role="tab"]')];
  const selectTab = (selected) => tabs.forEach((tab) => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
  priceTabs.hidden = false;
  document.getElementById('pricing').classList.add('has-tabs');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const next = tabs[(index + 1) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });
  selectTab(tabs[0]);
}

// 右下の相談ボタン：すでに相談ボタンがある場所では隠す
const floatCta = document.getElementById('floatCta');
if (floatCta && 'IntersectionObserver' in window) {
  const visible = new Set();
  const floatObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
    floatCta.classList.toggle('is-shown', visible.size === 0);
  });
  document.querySelectorAll('.hero, .check, .pricing, .contact, .footer').forEach((element) => floatObserver.observe(element));
}
