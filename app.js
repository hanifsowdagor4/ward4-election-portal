// ===============================================
// ৪নং ওয়ার্ড নির্বাচনী তথ্যকেন্দ্র
// Public content + live updates (Supabase)
// ===============================================

// এই দুই মান একবার বসালেই হবে। Publishable key পাবলিক কোডে রাখা যায়;
// কখনো service_role / secret key ব্যবহার করবেন না।
const SUPABASE_URL = 'https://rruslowdcuelzouchhyr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6QIzBUE3gXsV1aABE_-NFQ_9-HbnQk0';

const $ = (id) => document.getElementById(id);

function makeElement(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined && content !== null) el.textContent = content;
  return el;
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('bn-BD');
}

function showMessage(container, message) {
  if (!container) return;
  container.replaceChildren(makeElement('p', 'muted', message));
}

// মোবাইল মেনু
const menuBtn = $('menuBtn');
const nav = $('navLinks');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => nav.classList.remove('open'));
  });
}

// প্রার্থীর পরিচিতি: candidate বিভাগের প্রতিটি রেকর্ড একটি তথ্য-সারি হিসেবে দেখাবে।
// Hero-তে থাকা একটিমাত্র Portrait ছবিটি index.html-এ থাকবে।
function renderCandidate(items) {
  const section = $('candidate');
  const profile = section?.querySelector('.profile');
  if (!profile) return;

  profile.replaceChildren();

  const details = document.createElement('div');
  details.className = 'candidate-details';
  details.appendChild(makeElement('h3', '', 'পূর্ণাঙ্গ পরিচিতি'));

  const intro = makeElement(
    'p',
    'muted',
    'মোঃ হানিফ সওদাগরের প্রকাশিত পরিচিতি ও যাচাইকৃত তথ্য।'
  );
  details.appendChild(intro);

  const list = document.createElement('dl');
  items.forEach((item) => {
    const row = document.createElement('div');
    row.append(
      makeElement('dt', '', item.title || 'অন্যান্য তথ্য'),
      makeElement('dd', '', item.body || '')
    );
    list.appendChild(row);
  });

  if (items.length) details.appendChild(list);
  else showMessage(details, 'প্রার্থীর পরিচিতির তথ্য এখনো প্রকাশ করা হয়নি।');

  profile.appendChild(details);
}

// ইশতেহার ও প্রতিশ্রুতি
function renderCards(items) {
  const container = document.querySelector('#manifesto .cards');
  if (!container) return;

  container.replaceChildren();
  if (!items.length) {
    showMessage(container, 'এখনো কোনো ইশতেহার বা প্রতিশ্রুতি প্রকাশ করা হয়নি।');
    return;
  }

  items.forEach((item, index) => {
    const card = makeElement('article', 'card');
    card.appendChild(makeElement('span', '', String(index + 1).padStart(2, '0')));
    card.appendChild(makeElement('h3', '', item.title || 'শিরোনাম নেই'));
    const body = makeElement('p', '', item.body || '');
    body.style.whiteSpace = 'pre-line';
    card.appendChild(body);

    const url = safeUrl(item.media_url);
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'বিস্তারিত / নথি দেখুন';
      card.appendChild(link);
    }
    container.appendChild(card);
  });
}

// নোটিশ
function renderNotices(items) {
  const section = $('notices');
  if (!section) return;

  let container = section.querySelector('.notice-list');
  if (!container) {
    container = document.createElement('div');
    container.className = 'notice-list';
    const old = section.querySelector('.empty');
    if (old) old.replaceWith(container);
    else section.appendChild(container);
  }
  container.replaceChildren();

  if (!items.length) {
    container.append(
      makeElement('b', '', 'এখনো কোনো নোটিশ প্রকাশ করা হয়নি'),
      makeElement('p', '', 'নতুন নোটিশ প্রকাশিত হলে এখানে দেখা যাবে।')
    );
    return;
  }

  items.forEach((item) => {
    const card = makeElement('article', 'card');
    card.appendChild(makeElement('h3', '', item.title || 'নোটিশ'));
    const body = makeElement('p', '', item.body || '');
    body.style.whiteSpace = 'pre-line';
    card.appendChild(body);

    const date = formatDate(item.created_at);
    if (date) card.appendChild(makeElement('small', 'muted', `প্রকাশের তারিখ: ${date}`));

    const url = safeUrl(item.media_url);
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'নথি / PDF দেখুন';
      card.appendChild(link);
    }
    container.appendChild(card);
  });
}

// ছবি, ভিডিও ও প্রচারসামগ্রী
function renderGallery(galleryItems, campaignItems) {
  const container = document.querySelector('#gallery .gallery');
  if (!container) return;

  container.replaceChildren();
  const items = [...galleryItems, ...campaignItems];
  if (!items.length) {
    showMessage(container, 'এখনো কোনো ছবি, ভিডিও বা প্রচারসামগ্রী প্রকাশ করা হয়নি।');
    return;
  }

  items.forEach((item) => {
    const card = makeElement('article', 'gallery-item');
    card.appendChild(makeElement('b', '', item.title || 'মিডিয়া'));
    const body = makeElement('p', 'small', item.body || '');
    body.style.whiteSpace = 'pre-line';
    card.appendChild(body);

    const url = safeUrl(item.media_url);
    if (url) {
      if (/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url)) {
        const img = document.createElement('img');
        img.src = url;
        img.alt = item.title || 'প্রকাশিত ছবি';
        img.loading = 'lazy';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.style.borderRadius = '10px';
        card.appendChild(img);
      }
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'দেখুন';
      card.appendChild(link);
    }
    container.appendChild(card);
  });
}

let publicClient;
let refreshTimer;

async function loadPublicContent() {
  if (!publicClient) return;

  const { data, error } = await publicClient
    .from('site_content')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('প্রকাশিত কনটেন্ট লোড হয়নি:', error.message);
    return;
  }

  const items = data || [];
  const candidate = items.filter((x) => x.content_type === 'candidate');
  const manifestos = items.filter((x) => x.content_type === 'manifesto');
  const promises = items.filter((x) => x.content_type === 'promise');
  const notices = items.filter((x) => x.content_type === 'notice');
  const gallery = items.filter((x) => x.content_type === 'gallery');
  const campaigns = items.filter((x) => x.content_type === 'campaign_material');

  renderCandidate(candidate);
  renderCards([...manifestos, ...promises]);
  renderNotices(notices);
  renderGallery(gallery, campaigns);
}

function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    loadPublicContent().catch((error) => console.error(error));
  }, 250);
}

function startPublicSite() {
  if (!window.supabase) {
    console.error('Supabase লাইব্রেরি লোড হয়নি।');
    return;
  }
  if (!SUPABASE_URL || SUPABASE_KEY.includes('PASTE_YOUR')) {
    console.error('app.js-এ Supabase Publishable Key বসানো হয়নি।');
    return;
  }

  publicClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  loadPublicContent().catch((error) => console.error(error));

  // Admin Panel থেকে insert/update/delete হলেই public page-এ নতুন তথ্য আনবে।
  publicClient
    .channel('ward4-site-content-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'site_content' },
      scheduleRefresh
    )
    .subscribe((status) => {
      console.log('লাইভ আপডেট সংযোগ:', status);
    });

  // কোনো ডিভাইসে ট্যাব আবার সামনে এলে সর্বশেষ তথ্য রিফ্রেশ করবে।
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') scheduleRefresh();
  });
}

startPublicSite();
