// ===================================
// ৪নং ওয়ার্ড নির্বাচনী তথ্যকেন্দ্র
// Supabase Public Content Loader
// ===================================

// মোবাইল মেনু
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('navLinks');

if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => nav.classList.remove('open'));
  });
}

// ডেমো মতামত ফর্ম
const feedbackForm = document.getElementById('feedbackForm');

if (feedbackForm) {
  feedbackForm.addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('formStatus').textContent =
      'এটি ডেমো ফর্ম। মতামত এখনো সার্ভারে জমা হয়নি।';
    e.target.reset();
  });
}

// Supabase সেটআপ
const SUPABASE_URL = localStorage.getItem('ward4_sb_url');
const SUPABASE_KEY = localStorage.getItem('ward4_sb_key');

function showMessage(container, message) {
  if (!container) return;
  const p = document.createElement('p');
  p.className = 'muted';
  p.textContent = message;
  container.replaceChildren(p);
}

function makeElement(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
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
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('bn-BD');
}

// প্রার্থীর পরিচিতি
function renderCandidate(item) {
  const section = document.getElementById('candidate');
  const profile = section?.querySelector('.profile');
  if (!profile) return;

  profile.replaceChildren();

  const photo = makeElement('div', 'photo-placeholder');
  const imageUrl = safeUrl(item.media_url);

  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = item.title || 'প্রার্থীর ছবি';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    photo.replaceChildren(img);
  } else {
    photo.textContent = 'প্রার্থীর ছবি';
  }

  const details = document.createElement('div');
  details.appendChild(makeElement('h3', '', item.title || 'প্রার্থী পরিচিতি'));

  const body = makeElement('p', 'muted', item.body || '');
  body.style.whiteSpace = 'pre-line';
  details.appendChild(body);

  profile.append(photo, details);

  const heading = section.querySelector('.section-head h2');
  if (heading && item.title) heading.textContent = item.title;
}

// ইশতেহার ও প্রতিশ্রুতি
function renderCards(items) {

function renderCandidate(item) {
  const section = document.getElementById('candidate');
  const profile = section?.querySelector('.profile');
  if (!profile) return;

  // আগে থেকে থাকা ছবির জায়গাটি খুঁজে বের করা
  let photo = profile.querySelector('.photo-placeholder');

  if (!photo) {
    photo = document.createElement('div');
    photo.className = 'photo-placeholder';
    profile.prepend(photo);
  }

  const imageUrl = safeUrl(item.media_url);

  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = item.title || 'প্রার্থী মোঃ হানিফ সওদাগর';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    photo.replaceChildren(img);
  }

  // প্রার্থীর নাম ও পরিচিতি আপডেট
  const details = profile.querySelector('div:not(.photo-placeholder)');

  if (details) {
    const heading = details.querySelector('h3');
    const body = details.querySelector('p');

    if (heading) heading.textContent = item.title || 'প্রার্থী পরিচিতি';
    if (body) body.textContent = item.body || '';
  }
}


// নির্বাচনী নোটিশ
function renderNotices(items) {
  const section = document.getElementById('notices');
  if (!section) return;

  const oldContent = section.querySelector('.empty');
  const container = document.createElement('div');
  container.className = 'notice-list';

  if (!items.length) {
    container.appendChild(makeElement('b', '', 'এখনো কোনো নোটিশ প্রকাশ করা হয়নি'));
    container.appendChild(makeElement('p', '', 'নতুন নোটিশ প্রকাশিত হলে এখানে দেখা যাবে।'));
  } else {
    items.forEach(item => {
      const card = makeElement('article', 'card');
      card.appendChild(makeElement('h3', '', item.title || 'নোটিশ'));

      const body = makeElement('p', '', item.body || '');
      body.style.whiteSpace = 'pre-line';
      card.appendChild(body);

      const date = formatDate(item.created_at);
      if (date) card.appendChild(makeElement('small', 'muted', 'প্রকাশের তারিখ: ' + date));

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

  if (oldContent) oldContent.replaceWith(container);
  else section.appendChild(container);
}

// ছবি, ভিডিও ও প্রচারসামগ্রী
function renderGallery(galleryItems, campaignItems) {
  const section = document.getElementById('gallery');
  const container = section?.querySelector('.gallery');
  if (!container) return;

  container.replaceChildren();
  const items = [...galleryItems, ...campaignItems];

  if (!items.length) {
    showMessage(container, 'এখনো কোনো ছবি, ভিডিও বা প্রচারসামগ্রী প্রকাশ করা হয়নি।');
    return;
  }

  items.forEach(item => {
    const card = makeElement('div', 'gallery-item');
    card.appendChild(makeElement('b', '', item.title || 'মিডিয়া'));

    const body = makeElement('p', 'small', item.body || '');
    body.style.whiteSpace = 'pre-line';
    card.appendChild(body);

    const url = safeUrl(item.media_url);

    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'দেখুন';

      if (/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url)) {
        const img = document.createElement('img');
        img.src = url;
        img.alt = item.title || 'প্রকাশিত ছবি';
        img.loading = 'lazy';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        card.appendChild(img);
      }

      card.appendChild(link);
    }

    container.appendChild(card);
  });
}

// Supabase থেকে প্রকাশিত তথ্য লোড
async function loadPublicContent() {
  if (!window.supabase) {
    console.error('Supabase লাইব্রেরি লোড হয়নি।');
    return;
  }

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('Supabase URL বা Publishable Key পাওয়া যায়নি।');
    return;
  }

  try {
    const client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

    const { data, error } = await client
      .from('site_content')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const items = data || [];

    const candidate = items.find(x => x.content_type === 'candidate');
    const manifestos = items.filter(x => x.content_type === 'manifesto');
    const promises = items.filter(x => x.content_type === 'promise');
    const notices = items.filter(x => x.content_type === 'notice');
    const gallery = items.filter(x => x.content_type === 'gallery');
    const campaigns = items.filter(x => x.content_type === 'campaign_material');

    if (candidate) renderCandidate(candidate);

    renderCards([...manifestos, ...promises]);
    renderNotices(notices);
    renderGallery(gallery, campaigns);

    console.log('প্রকাশিত কনটেন্ট সফলভাবে লোড হয়েছে।');

  } catch (error) {
    console.error('কনটেন্ট লোড করতে সমস্যা:', error.message);
  }
}

loadPublicContent();
