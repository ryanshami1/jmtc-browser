const { ipcRenderer } = require('electron');

const backBtn = document.getElementById('back-btn');
const homeBtn = document.getElementById('home-btn');
const urlBar = document.getElementById('url-bar');
const goBtn = document.getElementById('go-btn');

const menuBtn = document.getElementById('menu-btn');
const moreDropdown = document.getElementById('more-dropdown');
const wikiMenuItem = document.getElementById('wiki-menu-item');
const aboutMenuItem = document.getElementById('about-menu-item');
const bookmarkMenuItem = document.getElementById('bookmark-menu-item');
const bookmarksShelf = document.getElementById('bookmarks-shelf');

const tabsContainer = document.getElementById('tabs-container');
const newTabBtn = document.getElementById('new-tab-btn');
const webviewsContainer = document.getElementById('webviews-container');

let tabsList = [];
let activeTabId = null;

// FIX: Change the home path variable directly to official Google
const homePath = 'https://google.com';

function createNewTab() {
  const id = 'tab-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  
  const webview = document.createElement('webview');
  webview.id = 'webview-' + id;
  webview.src = homePath; // Launches straight to Google
  
  webview.style.width = '100%';
  webview.style.height = '100%';
  webview.style.display = 'none';
  
  webviewsContainer.appendChild(webview);
  setupWebviewEvents(webview, id);
  
  const tabEl = document.createElement('div');
  tabEl.className = 'tab-element';
  tabEl.id = 'el-' + id;
  
  const titleSpan = document.createElement('span');
  titleSpan.className = 'tab-title';
  titleSpan.innerText = 'Google';
  titleSpan.addEventListener('click', () => switchTab(id));
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'close-tab-btn';
  closeBtn.innerText = '✕';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeTab(id);
  });
  
  tabEl.appendChild(titleSpan);
  tabEl.appendChild(closeBtn);
  tabsContainer.appendChild(tabEl);
  
  tabsList.push({ id: id, url: homePath, title: 'Google', webview: webview, tabEl: tabEl });
  switchTab(id);
}

function switchTab(id) {
  activeTabId = id;
  tabsList.forEach(tab => {
    if (tab.id === id) {
      tab.tabEl.classList.add('active');
      tab.webview.style.display = 'flex';
      // Clear address bar if on Google home, otherwise show the website link
      urlBar.value = (tab.url === homePath || tab.url === 'https://google.com/') ? "" : tab.url;
    } else {
      tab.tabEl.classList.remove('active');
      tab.webview.style.display = 'none';
    }
  });
}

function closeTab(id) {
  const index = tabsList.findIndex(t => t.id === id);
  if (index === -1) return;
  tabsList[index].webview.remove();
  tabsList[index].tabEl.remove();
  tabsList.splice(index, 1);
  if (tabsList.length === 0) { createNewTab(); return; }
  if (activeTabId === id) {
    const nextActiveIndex = index === 0 ? 0 : index - 1;
    switchTab(tabsList[nextActiveIndex].id);
  }
}

function getActiveTab() { return tabsList.find(t => t.id === activeTabId); }
window.getActiveTab = getActiveTab;

function goTo(url) {
  const activeTab = getActiveTab();
  if (!activeTab || !url) return;
  
  let targetUrl = url.trim();
  
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    if (!targetUrl.includes('.') || targetUrl.includes(' ')) {
      targetUrl = 'https://google.com/search?q=' + encodeURIComponent(targetUrl);
    } else {
      targetUrl = 'https://' + targetUrl;
    }
  }
  activeTab.webview.loadURL(targetUrl);
}
window.goTo = goTo;

function setupWebviewEvents(webview, id) {
  webview.addEventListener('did-navigate', (event) => {
    const tab = tabsList.find(t => t.id === id);
    if (!tab) return;
    tab.url = event.url;
    tab.title = (event.url === homePath || event.url === 'https://google.com/') ? 'Google' : (webview.getTitle() || event.url);
    tab.tabEl.querySelector('.tab-title').innerText = tab.title;
    if (activeTabId === id) {
      urlBar.value = (event.url === homePath || event.url === 'https://google.com/') ? "" : event.url;
    }
  });

  webview.addEventListener('did-navigate-in-page', (event) => {
    const tab = tabsList.find(t => t.id === id);
    if (!tab) return;
    tab.url = event.url;
    if (activeTabId === id) {
      urlBar.value = (event.url === homePath || event.url === 'https://google.com/') ? "" : event.url;
    }
  });

  webview.addEventListener('page-title-updated', (e) => {
    const tab = tabsList.find(t => t.id === id);
    if (!tab || tab.url === homePath || tab.url === 'https://google.com/') return;
    tab.title = e.title;
    tab.tabEl.querySelector('.tab-title').innerText = e.title;
  });
}

newTabBtn.addEventListener('click', () => createNewTab());
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); moreDropdown.style.display = moreDropdown.style.display === 'block' ? 'none' : 'block'; });
document.addEventListener('click', () => { moreDropdown.style.display = 'none'; });

wikiMenuItem.addEventListener('click', () => goTo('https://jmtc-wiki.com'));
aboutMenuItem.addEventListener('click', () => { alert('JMTC Browser. this shit was made by ryan because i was bored. thank you gemini❤️🇹🇷🐺'); });

bookmarkMenuItem.addEventListener('click', () => {
  const activeTab = getActiveTab(); if (!activeTab) return;
  const currentUrl = activeTab.webview.getURL();
  if (!currentUrl || currentUrl === homePath || currentUrl === 'https://google.com/') return alert('Cannot bookmark the default home screen.');
  let savedBM = localStorage.getItem('userBookmarks'); let bookmarks = savedBM ? JSON.parse(savedBM) : [];
  if (bookmarks.some(bm => bm.url === currentUrl)) return alert('Already bookmarked.');
  bookmarks.push({ name: activeTab.webview.getTitle() || currentUrl, url: currentUrl });
  localStorage.setItem('userBookmarks', JSON.stringify(bookmarks)); loadBookmarks();
});

function loadBookmarks() {
  let savedBM = localStorage.getItem('userBookmarks'); let bookmarks = savedBM ? JSON.parse(savedBM) : [];
  bookmarksShelf.innerHTML = ''; if (bookmarks.length === 0) { bookmarksShelf.style.display = 'none'; return; }
  bookmarksShelf.style.display = 'flex';
  bookmarks.forEach((bm, index) => {
    const chip = document.createElement('div'); chip.className = 'bookmark-chip';
    const textLabel = document.createElement('span'); textLabel.innerText = bm.name.length > 18 ? bm.name.substring(0, 15) + '...' : bm.name;
    textLabel.addEventListener('click', () => goTo(bm.url));
    const removeBtn = document.createElement('button'); removeBtn.className = 'remove-bm'; removeBtn.innerText = '✕';
    removeBtn.addEventListener('click', (e) => { e.stopPropagation(); removeBookmark(index); });
    chip.appendChild(textLabel); chip.appendChild(removeBtn); bookmarksShelf.appendChild(chip);
  });
}

function removeBookmark(index) {
  let savedBM = localStorage.getItem('userBookmarks'); let bookmarks = savedBM ? JSON.parse(savedBM) : [];
  bookmarks.splice(index, 1); localStorage.setItem('userBookmarks', JSON.stringify(bookmarks)); loadBookmarks();
}

closeModalBtn.addEventListener('click', () => { shortcutModal.style.display = 'none'; });

goBtn.addEventListener('click', () => goTo(urlBar.value));

urlBar.addEventListener('keydown', (e) => { 
  if (e.key === 'Enter') { 
    e.preventDefault(); 
    goTo(urlBar.value); 
  } 
});

backBtn.addEventListener('click', () => { const activeTab = getActiveTab(); if (activeTab && activeTab.webview.canGoBack()) activeTab.webview.goBack(); });
homeBtn.addEventListener('click', () => goTo(homePath));

loadBookmarks();
createNewTab();
