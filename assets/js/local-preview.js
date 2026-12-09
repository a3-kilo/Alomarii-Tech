/* Lets the site be browsed straight from a folder (file://) by pointing folder links at their index.html.
   On the live site (https) this script does nothing. */
(() => {
  'use strict';
  if (location.protocol !== 'file:') return;
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (/^(https?:|mailto:|tel:|#)/.test(href)) return;
    const [path, hash] = href.split('#');
    if (path === '' || path.endsWith('/')) a.setAttribute('href', `${path || './'}index.html${hash !== undefined ? '#' + hash : ''}`);
  });
})();
