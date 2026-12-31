// Google Analytics. It counts visits unless the visitor declines.
// In Europe and the UK it waits until the visitor accepts.
// To use a different Google Analytics property, change this ID.
const GA_ID = 'G-Y7SJDQ1148';
const LIVE = ['paarishaemilie.com', 'www.paarishaemilie.com'].includes(location.hostname);
const KEY = 'cookie-choice';
const PRIVACY = new URL('privacy/', document.currentScript.src).href;

// The device's time zone is a best guess at location. If it's unknown, ask first.
const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
const ASK_FIRST = !zone.includes('/') || /^(Europe|Arctic|Etc)\//.test(zone) || [
  'Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Faroe', 'Atlantic/Faeroe',
  'Africa/Ceuta', 'Asia/Nicosia', 'Asia/Famagusta', 'Indian/Reunion', 'Indian/Mayotte', 'America/Guadeloupe',
  'America/Martinique', 'America/Cayenne', 'America/Marigot', 'America/St_Barthelemy'
].includes(zone);

const getChoice = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const setChoice = value => { try { localStorage.setItem(KEY, value); } catch {} };

let started = false;
function startAnalytics() {
  // Previews on localhost or github.io are never counted.
  if (started || !LIVE) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('js', new Date());
  gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.append(tag);
}

function stopAnalytics() {
  window['ga-disable-' + GA_ID] = true;
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0];
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
}

let banner;
function showBanner(returnTo) {
  if (banner) return;
  const choice = getChoice();
  banner = document.createElement('section');
  banner.className = 'cookies';
  banner.setAttribute('aria-label', 'Cookie choice');
  banner.innerHTML = `<div>
    <p>${ASK_FIRST ? 'Can I use cookies to count visits?' : 'I use cookies to count visits.'} They show me which pages people find useful. <a href="${PRIVACY}">Privacy note</a>${
      choice ? `<br>Your current choice: <strong>${choice === 'accepted' ? 'accepted' : 'declined'}</strong>.` : ''}</p>
    <p class="pick"><button type="button" class="button" data-choice="declined">Decline</button><button type="button" class="button" data-choice="accepted">${ASK_FIRST ? 'Accept' : 'OK'}</button></p>
  </div>`;
  const fit = () => { document.body.style.paddingBottom = banner.offsetHeight + 'px'; };
  banner.addEventListener('click', event => {
    const value = event.target.dataset?.choice;
    if (!value) return;
    setChoice(value);
    removeEventListener('resize', fit);
    banner.remove();
    banner = null;
    document.body.style.paddingBottom = '';
    returnTo?.focus();
    if (value === 'accepted') {
      window['ga-disable-' + GA_ID] = false;
      startAnalytics();
    } else {
      stopAnalytics();
    }
  });
  document.body.append(banner);
  fit();
  addEventListener('resize', fit);
  if (returnTo) banner.querySelector('button').focus();
}

const saved = getChoice();
if (saved === 'accepted' || (!saved && !ASK_FIRST)) startAnalytics();
if (!saved) showBanner();

for (const button of document.querySelectorAll('[data-cookie-settings]')) {
  button.hidden = false;
  button.addEventListener('click', () => showBanner(button));
}
