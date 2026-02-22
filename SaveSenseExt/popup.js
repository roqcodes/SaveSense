/* ── SaveSense – Popup Logic ──────────────────── */

/* ── DOM Elements ────────────────────────────── */
const authView = document.getElementById('authView');
const appView = document.getElementById('appView');
const authError = document.getElementById('authError');
const googleSignInBtn = document.getElementById('googleSignInBtn');
const googleBtnText = document.getElementById('googleBtnText');
const userEmailEl = document.getElementById('userEmail');
const logoutBtn = document.getElementById('logoutBtn');

const saveBtn = document.getElementById('saveBtn');
const saveBtnText = document.getElementById('saveBtnText');
const searchInput = document.getElementById('searchInput');
const bookmarkList = document.getElementById('bookmarkList');
const bookmarkCount = document.getElementById('bookmarkCount');
const emptyState = document.getElementById('emptyState');
const toastEl = document.getElementById('toast');

let toastTimer = null;

/* ── View Switching ──────────────────────────── */

function showAuthView() {
  console.log('[SaveSense] Showing auth view');
  authView.style.display = 'flex';
  appView.style.display = 'none';
  authError.textContent = '';
}

function showAppView(email) {
  console.log('[SaveSense] Showing app view for:', email);
  authView.style.display = 'none';
  appView.style.display = 'flex';
  userEmailEl.textContent = email;
}

/* ── Helpers ──────────────────────────────────── */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function relativeTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function faviconUrl(pageUrl) {
  try {
    const u = new URL(pageUrl);
    return `https://www.google.com/s2/favicons?sz=32&domain=${u.hostname}`;
  } catch {
    return '';
  }
}

function showToast(msg, duration = 2200) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), duration);
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* ── Storage Wrappers ─────────────────────────── */

function getBookmarks() {
  return new Promise(resolve => {
    chrome.storage.local.get({ bookmarks: [] }, data => resolve(data.bookmarks));
  });
}

function setBookmarks(bookmarks) {
  return new Promise(resolve => {
    chrome.storage.local.set({ bookmarks }, resolve);
  });
}

/* ── Render ───────────────────────────────────── */

function renderBookmarks(bookmarks, query = '') {
  bookmarkList.innerHTML = '';

  const filtered = query
    ? bookmarks.filter(b =>
      b.title.toLowerCase().includes(query) ||
      b.url.toLowerCase().includes(query))
    : bookmarks;

  filtered.sort((a, b) => b.savedAt - a.savedAt);

  bookmarkCount.textContent = `${bookmarks.length} saved`;

  if (filtered.length === 0) {
    emptyState.classList.add('visible');
    if (query) {
      emptyState.querySelector('p').innerHTML = 'No matches found.';
    } else {
      emptyState.querySelector('p').innerHTML = 'No bookmarks yet.<br/>Save your first page!';
    }
    return;
  }

  emptyState.classList.remove('visible');

  filtered.forEach((bm, i) => {
    const li = document.createElement('li');
    li.className = 'bookmark-item';
    li.style.animationDelay = `${i * 0.04}s`;
    li.innerHTML = `
      <img class="bookmark-favicon" src="${faviconUrl(bm.url)}" alt="" />
      <div class="bookmark-info">
        <a class="bookmark-title" href="${bm.url}" target="_blank" title="${bm.title}">${escapeHtml(bm.title)}</a>
        <span class="bookmark-url" title="${bm.url}">${bm.url}</span>
      </div>
      <span class="bookmark-time">${relativeTime(bm.savedAt)}</span>
      <button class="delete-btn" data-id="${bm.id}" title="Remove bookmark">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    `;
    bookmarkList.appendChild(li);
  });
}

/* ── YouTube Thumbnail Helper ────────────────── */

function getYouTubeThumbnail(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    let videoId = '';

    if (host.includes('youtube.com')) {
      videoId = u.searchParams.get('v') || '';
      if (!videoId) {
        const match = u.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]+)/);
        if (match) videoId = match[2];
      }
    } else if (host.includes('youtu.be')) {
      videoId = u.pathname.slice(1).split('/')[0];
    }

    if (videoId) {
      const thumb = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
      console.log('[SaveSense] YouTube thumbnail:', thumb);
      return thumb;
    }
  } catch (err) {
    console.warn('[SaveSense] YouTube thumbnail failed:', err.message);
  }
  return '';
}

/* ── Extract Page Meta ───────────────────────── */

async function extractPageMeta(tabId, tabUrl) {
  const ytThumb = getYouTubeThumbnail(tabUrl);
  let ogImage = '';
  let ogDescription = '';

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const getMeta = (selectors) => {
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (el) {
              const val = el.getAttribute('content') || el.getAttribute('href');
              if (val) return val;
            }
          }
          return '';
        };
        return {
          image: getMeta([
            'meta[property="og:image"]',
            'meta[name="twitter:image"]',
            'meta[name="twitter:image:src"]',
            'link[rel="image_src"]',
          ]),
          description: getMeta([
            'meta[property="og:description"]',
            'meta[name="description"]',
            'meta[name="twitter:description"]',
          ]),
        };
      },
    });

    if (results && results[0] && results[0].result) {
      ogImage = results[0].result.image || '';
      ogDescription = results[0].result.description || '';
    }
  } catch (err) {
    console.warn('[SaveSense] Could not extract page meta:', err.message);
  }

  return { image: ytThumb || ogImage, description: ogDescription };
}

/* ── Save Current Tab ─────────────────────────── */

async function saveCurrentTab() {
  console.log('[SaveSense] saveCurrentTab()');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const bookmarks = await getBookmarks();

  if (bookmarks.some(b => b.url === tab.url)) {
    showToast('⚠️ Already saved');
    saveBtn.classList.add('saved');
    saveBtnText.textContent = 'Already saved';
    setTimeout(() => { saveBtn.classList.remove('saved'); saveBtnText.textContent = 'Save this page'; }, 1800);
    return;
  }

  const newBookmark = { id: generateId(), title: tab.title || tab.url, url: tab.url, savedAt: Date.now() };

  bookmarks.push(newBookmark);
  await setBookmarks(bookmarks);

  const pageMeta = await extractPageMeta(tab.id, tab.url);

  supabaseInsert({
    url: newBookmark.url,
    title: newBookmark.title,
    image: pageMeta.image || tab.favIconUrl || '',
    description: pageMeta.description || '',
  });

  saveBtn.classList.add('saved');
  saveBtnText.textContent = '✓ Saved!';
  showToast('✅ Page bookmarked');
  setTimeout(() => { saveBtn.classList.remove('saved'); saveBtnText.textContent = 'Save this page'; }, 1800);

  renderBookmarks(bookmarks, searchInput.value.toLowerCase().trim());
}

/* ── Delete Bookmark ──────────────────────────── */

async function deleteBookmark(id, li) {
  li.classList.add('removing');
  await new Promise(r => setTimeout(r, 250));

  let bookmarks = await getBookmarks();
  const removed = bookmarks.find(b => b.id === id);
  bookmarks = bookmarks.filter(b => b.id !== id);
  await setBookmarks(bookmarks);
  showToast('🗑️ Bookmark removed');

  if (removed) supabaseDelete(removed.url);
  renderBookmarks(bookmarks, searchInput.value.toLowerCase().trim());
}

/* ── Auth: Google Sign In ────────────────────── */

googleSignInBtn.addEventListener('click', async () => {
  authError.textContent = '';
  googleSignInBtn.disabled = true;
  googleBtnText.textContent = 'Opening Google…';

  // Send message to background — the popup will likely close when the tab opens
  // When the user reopens the popup after sign-in, the init code will detect the session
  const result = await supabaseSignInWithGoogle();

  // This code only runs if the popup somehow stays open
  googleSignInBtn.disabled = false;
  googleBtnText.textContent = 'Continue with Google';

  if (result && result.error) {
    authError.textContent = result.error;
    return;
  }

  if (result && result.session) {
    showToast('✅ Signed in');
    showAppView(result.session.email);
    initApp();
  }
});

/* ── Auth: Logout ────────────────────────────── */

logoutBtn.addEventListener('click', async () => {
  await supabaseSignOut();
  showToast('👋 Signed out');
  showAuthView();
});

/* ── Event Listeners ──────────────────────────── */

saveBtn.addEventListener('click', saveCurrentTab);

searchInput.addEventListener('input', async () => {
  const query = searchInput.value.toLowerCase().trim();
  const bookmarks = await getBookmarks();
  renderBookmarks(bookmarks, query);
});

bookmarkList.addEventListener('click', (e) => {
  const btn = e.target.closest('.delete-btn');
  if (!btn) return;
  e.preventDefault();
  deleteBookmark(btn.dataset.id, btn.closest('.bookmark-item'));
});

/* ── Init App (after auth) ───────────────────── */

async function initApp() {
  const bookmarks = await getBookmarks();

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && bookmarks.some(b => b.url === tab.url)) {
    saveBtn.classList.add('saved');
    saveBtnText.textContent = 'Already saved';
    setTimeout(() => { saveBtn.classList.remove('saved'); saveBtnText.textContent = 'Save this page'; }, 1800);
  }

  renderBookmarks(bookmarks);
}

/* ── Init ─────────────────────────────────────── */

(async () => {
  console.log('[SaveSense] ── Popup initialising ──');

  const session = await supabaseGetSession();

  if (session && session.access_token) {
    console.log('[SaveSense] Session found for:', session.email);
    showAppView(session.email);
    initApp();
  } else {
    console.log('[SaveSense] No session — showing login');
    showAuthView();
  }

  console.log('[SaveSense] ── Popup ready ──');
})();
