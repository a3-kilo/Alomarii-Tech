/*
  Makes the site browsable when opened straight from a folder (file://).
  On the live site (https) it does nothing.
  Root-relative links such as /privacy/ are rewritten to the matching local index.html.
*/
(() => {
  'use strict';
  if (window.location.protocol !== 'file:') return;

  const marker = '/index.html';
  const path = decodeURIComponent(window.location.pathname);
  /* Folder that contains the site: the directory of the homepage, found by walking up from known sub-pages. */
  const sub = path.match(/^(.*?)\/(legal|privacy|terms|cookies)\/(index\.html)?$/);
  const siteRoot = sub ? sub[1] : path.replace(/\/[^/]*$/, '');

  const toLocal = (href) => {
    const [base, hash = ''] = href.split('#');
    let target = siteRoot + base;
    if (target.endsWith('/')) target += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(target)) target += marker;
    return 'file://' + encodeURI(target) + (hash ? '#' + hash : '');
  };

  document.querySelectorAll('a[href^="/"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (href.startsWith('//')) return;
    a.setAttribute('href', toLocal(href));
  });
})();
