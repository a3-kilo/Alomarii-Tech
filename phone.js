/*
  Phone field with a country picker.
  Country names and calling codes: countries-list (MIT). Flags: flag-icons (MIT), packed into one sprite.
  The visible number never contains the country code; the hidden "phone" field sent with the form
  is written as "+<code> <number>", the same shape as before.
*/
(() => {
  'use strict';
  const box = document.querySelector('[data-phone]');
  if (!box) return;

  const RAW = 'AF,Afghanistan,93|AX,Aland,358|AL,Albania,355|DZ,Algeria,213|AS,American Samoa,1684|AD,Andorra,376|AO,Angola,244|AI,Anguilla,1264|AQ,Antarctica,672|AG,Antigua and Barbuda,1268|AR,Argentina,54|AM,Armenia,374|AW,Aruba,297|AU,Australia,61|AT,Austria,43|AZ,Azerbaijan,994|BS,Bahamas,1242|BH,Bahrain,973|BD,Bangladesh,880|BB,Barbados,1246|BY,Belarus,375|BE,Belgium,32|BZ,Belize,501|BJ,Benin,229|BM,Bermuda,1441|BT,Bhutan,975|BO,Bolivia,591|BQ,Bonaire,5997|BA,Bosnia and Herzegovina,387|BW,Botswana,267|BV,Bouvet Island,47|BR,Brazil,55|IO,British Indian Ocean Territory,246|VG,British Virgin Islands,1284|BN,Brunei,673|BG,Bulgaria,359|BF,Burkina Faso,226|BI,Burundi,257|CV,Cabo Verde,238|KH,Cambodia,855|CM,Cameroon,237|CA,Canada,1|KY,Cayman Islands,1345|CF,Central African Republic,236|TD,Chad,235|CL,Chile,56|CN,China,86|CX,Christmas Island,61|CC,Cocos (Keeling) Islands,61|CO,Colombia,57|KM,Comoros,269|CK,Cook Islands,682|CR,Costa Rica,506|HR,Croatia,385|CU,Cuba,53|CW,Curacao,5999|CY,Cyprus,357|CZ,Czechia,420|CD,Democratic Republic of the Congo,243|DK,Denmark,45|DJ,Djibouti,253|DM,Dominica,1767|DO,Dominican Republic,1809|TL,East Timor,670|EC,Ecuador,593|EG,Egypt,20|SV,El Salvador,503|GQ,Equatorial Guinea,240|ER,Eritrea,291|EE,Estonia,372|SZ,Eswatini,268|ET,Ethiopia,251|FK,Falkland Islands,500|FO,Faroe Islands,298|FJ,Fiji,679|FI,Finland,358|FR,France,33|GF,French Guiana,594|PF,French Polynesia,689|TF,French Southern Territories,262|GA,Gabon,241|GM,Gambia,220|GE,Georgia,995|DE,Germany,49|GH,Ghana,233|GI,Gibraltar,350|GR,Greece,30|GL,Greenland,299|GD,Grenada,1473|GP,Guadeloupe,590|GU,Guam,1671|GT,Guatemala,502|GG,Guernsey,44|GN,Guinea,224|GW,Guinea-Bissau,245|GY,Guyana,592|HT,Haiti,509|HM,Heard Island and McDonald Islands,61|HN,Honduras,504|HK,Hong Kong,852|HU,Hungary,36|IS,Iceland,354|IN,India,91|ID,Indonesia,62|IR,Iran,98|IQ,Iraq,964|IE,Ireland,353|IM,Isle of Man,44|IL,Israel,972|IT,Italy,39|CI,Ivory Coast,225|JM,Jamaica,1876|JP,Japan,81|JE,Jersey,44|JO,Jordan,962|KZ,Kazakhstan,7|KE,Kenya,254|KI,Kiribati,686|XK,Kosovo,377|KW,Kuwait,965|KG,Kyrgyzstan,996|LA,Laos,856|LV,Latvia,371|LB,Lebanon,961|LS,Lesotho,266|LR,Liberia,231|LY,Libya,218|LI,Liechtenstein,423|LT,Lithuania,370|LU,Luxembourg,352|MO,Macao,853|MG,Madagascar,261|MW,Malawi,265|MY,Malaysia,60|MV,Maldives,960|ML,Mali,223|MT,Malta,356|MH,Marshall Islands,692|MQ,Martinique,596|MR,Mauritania,222|MU,Mauritius,230|YT,Mayotte,262|MX,Mexico,52|FM,Micronesia,691|MD,Moldova,373|MC,Monaco,377|MN,Mongolia,976|ME,Montenegro,382|MS,Montserrat,1664|MA,Morocco,212|MZ,Mozambique,258|MM,Myanmar,95|NA,Namibia,264|NR,Nauru,674|NP,Nepal,977|NL,Netherlands,31|NC,New Caledonia,687|NZ,New Zealand,64|NI,Nicaragua,505|NE,Niger,227|NG,Nigeria,234|NU,Niue,683|NF,Norfolk Island,672|KP,North Korea,850|MK,North Macedonia,389|MP,Northern Mariana Islands,1670|NO,Norway,47|OM,Oman,968|PK,Pakistan,92|PW,Palau,680|PS,Palestine,970|PA,Panama,507|PG,Papua New Guinea,675|PY,Paraguay,595|PE,Peru,51|PH,Philippines,63|PN,Pitcairn Islands,64|PL,Poland,48|PT,Portugal,351|PR,Puerto Rico,1787|QA,Qatar,974|CG,Republic of the Congo,242|RE,Reunion,262|RO,Romania,40|RU,Russia,7|RW,Rwanda,250|BL,Saint Barthelemy,590|SH,Saint Helena,290|KN,Saint Kitts and Nevis,1869|LC,Saint Lucia,1758|MF,Saint Martin,590|PM,Saint Pierre and Miquelon,508|VC,Saint Vincent and the Grenadines,1784|WS,Samoa,685|SM,San Marino,378|ST,Sao Tome and Principe,239|SA,Saudi Arabia,966|SN,Senegal,221|RS,Serbia,381|SC,Seychelles,248|SL,Sierra Leone,232|SG,Singapore,65|SX,Sint Maarten,1721|SK,Slovakia,421|SI,Slovenia,386|SB,Solomon Islands,677|SO,Somalia,252|ZA,South Africa,27|GS,South Georgia and the South Sandwich Islands,500|KR,South Korea,82|SS,South Sudan,211|ES,Spain,34|LK,Sri Lanka,94|SD,Sudan,249|SR,Suriname,597|SJ,Svalbard and Jan Mayen,4779|SE,Sweden,46|CH,Switzerland,41|SY,Syria,963|TW,Taiwan,886|TJ,Tajikistan,992|TZ,Tanzania,255|TH,Thailand,66|TG,Togo,228|TK,Tokelau,690|TO,Tonga,676|TT,Trinidad and Tobago,1868|TN,Tunisia,216|TR,Türkiye,90|TM,Turkmenistan,993|TC,Turks and Caicos Islands,1649|TV,Tuvalu,688|UM,U.S. Minor Outlying Islands,1|VI,U.S. Virgin Islands,1340|UG,Uganda,256|UA,Ukraine,380|AE,United Arab Emirates,971|GB,United Kingdom,44|US,United States,1|UY,Uruguay,598|UZ,Uzbekistan,998|VU,Vanuatu,678|VA,Vatican City,379|VE,Venezuela,58|VN,Vietnam,84|WF,Wallis and Futuna,681|EH,Western Sahara,212|YE,Yemen,967|ZM,Zambia,260|ZW,Zimbabwe,263';
  const COLS = 16;
  const countries = RAW.split('|').map((row, i) => {
    const [code, name, dial] = row.split(',');
    return { code, name, dial, i };
  });
  const byCode = Object.fromEntries(countries.map((c) => [c.code, c]));
  /* Countries whose numbers keep their leading 0 after the country code. */
  const KEEP_ZERO = new Set(['IT', 'SM', 'VA']);

  const btn = box.querySelector('.phone-country');
  const flag = btn.querySelector('.flag');
  const dialEl = btn.querySelector('.phone-dial');
  const input = box.querySelector('#request-phone-number');
  const hidden = box.querySelector('#request-phone');
  const menu = box.querySelector('.phone-menu');
  const search = menu.querySelector('input');
  const list = menu.querySelector('[role="listbox"]');
  const form = box.closest('form');

  const flagStyle = (c) => `background-position:${-(c.i % COLS) * 20}px ${-Math.floor(c.i / COLS) * 15}px`;

  const guess = () => {
    for (const lang of navigator.languages || [navigator.language || '']) {
      const region = (lang.split('-')[1] || '').toUpperCase();
      if (byCode[region]) return region;
    }
    return 'AU';
  };
  let current = byCode[guess()] || byCode.AU;
  let shown = [];
  let active = -1;

  const sync = () => {
    let v = input.value.trim();
    if (!KEEP_ZERO.has(current.code)) v = v.replace(/^0+/, '').trim();
    hidden.value = /\d/.test(v) ? `+${current.dial} ${v}` : '';
  };

  const setCountry = (c, { focusInput = false } = {}) => {
    current = c;
    flag.setAttribute('style', flagStyle(c));
    dialEl.textContent = `+${c.dial}`;
    btn.setAttribute('aria-label', `Country code: ${c.name} +${c.dial}`);
    input.placeholder = c.code === 'AU' ? '412 345 678' : 'Phone number';
    sync();
    if (focusInput) input.focus();
  };

  /* Only digits and simple separators can be typed. A pasted "+61 ..." or "0061 ..." picks the country. */
  const detect = (raw) => {
    let v = raw.trim();
    if (!/^(\+|00)/.test(v)) return raw;
    const digits = v.replace(/^(\+|00)/, '').replace(/\D/g, '');
    let match = null;
    for (const len of [4, 3, 2, 1]) {
      const dial = digits.slice(0, len);
      const found = countries.filter((c) => c.dial === dial);
      if (found.length) {
        match = found.find((c) => c.code === current.code) || found.find((c) => c.code === 'US' && dial === '1') || found[0];
        break;
      }
    }
    if (!match) return digits;
    setCountry(match);
    /* Drop the prefix and the calling code, keep the rest as the person wrote it. */
    let skip = (v.startsWith('00') ? 2 : 0) + match.dial.length;
    let k = 0;
    while (k < v.length && skip > 0) { if (/\d/.test(v[k])) skip -= 1; k += 1; }
    return v.slice(k).replace(/^[\s()-]+/, '');
  };

  input.addEventListener('beforeinput', (e) => {
    if (e.data && e.inputType === 'insertText' && !/^[\d\s()-]+$/.test(e.data)) e.preventDefault();
  });
  input.addEventListener('input', () => {
    let v = input.value;
    if (/^\s*(\+|00)\d/.test(v)) v = detect(v);
    v = v.replace(/[^\d\s()-]/g, '').replace(/\s{2,}/g, ' ');
    if (v !== input.value) input.value = v;
    sync();
  });
  form?.addEventListener('reset', () => setTimeout(() => { sync(); }, 0));

  /* Country menu */
  const render = (q = '') => {
    const term = q.trim().toLowerCase().replace(/^\+/, '');
    shown = term
      ? countries.filter((c) => c.name.toLowerCase().includes(term) || c.dial.startsWith(term) || c.code.toLowerCase() === term)
      : countries;
    list.innerHTML = shown.length
      ? shown.map((c, k) => `<li role="option" id="phone-opt-${c.code}" data-k="${k}" aria-selected="${c.code === current.code}"><span class="flag" style="${flagStyle(c)}" aria-hidden="true"></span><span class="phone-name">${c.name}</span><span class="phone-code">+${c.dial}</span></li>`).join('')
      : '<li class="phone-empty" role="presentation">No country matches that search</li>';
    setActive(shown.length ? Math.max(0, shown.findIndex((c) => c.code === current.code)) : -1, true);
  };
  const setActive = (k, centre) => {
    list.querySelector('.is-active')?.classList.remove('is-active');
    active = k;
    const el = k >= 0 ? list.children[k] : null;
    if (!el) { search.removeAttribute('aria-activedescendant'); return; }
    el.classList.add('is-active');
    search.setAttribute('aria-activedescendant', el.id);
    const top = el.offsetTop, bottom = top + el.offsetHeight;
    if (centre) list.scrollTop = top - list.clientHeight / 2 + el.offsetHeight / 2;
    else if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  };
  /* The list opens in the space that is actually visible (down, or up when there is more room above)
     and is sized to fit, so the form never grows, scrolls or changes width when it opens or closes. */
  const place = () => {
    const scroller = box.closest('.request-dialog-scroll');
    let area = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    let r = box.getBoundingClientRect();
    /* On very short screens (a phone on its side) bring the field to the top first so the list has room. */
    if (scroller && Math.max(area.bottom - r.bottom, r.top - area.top) < 230) {
      scroller.scrollTop += r.top - area.top - 8;
      r = box.getBoundingClientRect();
    }
    const below = area.bottom - r.bottom - 14;
    const above = r.top - area.top - 14;
    const up = below < 240 && above > below;
    const room = Math.max(110, (up ? above : below) - 58);
    menu.classList.toggle('is-up', up);
    list.style.maxHeight = `${Math.min(264, room)}px`;
  };
  const open = () => {
    if (!menu.hidden) return;
    place();
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    search.value = '';
    render();
    requestAnimationFrame(() => menu.classList.add('is-open'));
    search.focus({ preventScroll: true });
  };
  const close = (focusBtn) => {
    if (menu.hidden) return;
    menu.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 180);
    if (focusBtn) btn.focus();
  };
  const choose = (k) => {
    const c = shown[k];
    if (!c) return;
    setCountry(c);
    close(false);
    input.focus();
  };

  btn.addEventListener('click', () => (menu.hidden ? open() : close(true)));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });
  search.addEventListener('input', () => render(search.value));
  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Home' && !search.value) { e.preventDefault(); setActive(0); }
    else if (e.key === 'End' && !search.value) { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'Tab') { close(false); }
  });
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('[data-k]');
    if (li && Number(li.dataset.k) !== active) setActive(Number(li.dataset.k));
  });
  list.addEventListener('click', (e) => {
    const li = e.target.closest('[data-k]');
    if (li) choose(Number(li.dataset.k));
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !box.contains(e.target)) close(false); });
  window.addEventListener('resize', () => { if (!menu.hidden) place(); });

  setCountry(current);
})();
