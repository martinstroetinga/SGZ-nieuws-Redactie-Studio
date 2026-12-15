/* ============================================================================
   S.G.Z. NIEUWS — REDACTIE STUDIO (Client-side JS voor GitHub Pages)
   - Live thema van www.stoomgroepzuid.nl (Staalblauw #24405E & NS Geel #E5A910,
     Source Serif 4 + Inter, afgeronde witte kaarten & categorie-pillen)
   - Meerdere artikelen & meerdere foto's met automatische compressie + uitsnede
   - Live A4 voorbeeld met paginavulling-meter
   - Google Agenda ICS parser (altijd de komende 5 bijeenkomsten, zonder Busy/Bestuur)
   - Zelfstandige HTML-nieuwsbrief generator + 1-klik A4 PDF print
   - Samenwerken met meerdere mensen tegelijk:
       (A) GitHub Per-Artikel Sync (edities/<editie>/artikelen/<id>.json)
       (B) Losse artikel-pakketjes (.sgz.json) exporteren & samenvoegen
   ============================================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'sgz_nieuws_studio_v2';
  const GH_STORAGE_KEY = 'sgz_nieuws_gh_cfg_v1';
  const UI_MODE_KEY = 'sgz_nieuws_ui_mode_v1';
  const AI_KEY_STORAGE = 'sgz_nieuws_ai_key_v1';

  const DEFAULT_CLUBINFO = {
    clubName: 'Stoomgroep Zuid',
    publicationTitle: 'S.G.Z. Nieuws',
    kicker: 'N.V.M. STOOMGROEP ZUID • SINDS 1980',
    websiteLabel: 'www.stoomgroepzuid.nl',
    websiteUrl: 'https://www.stoomgroepzuid.nl',
    calendarIcsUrl: 'https://calendar.google.com/calendar/ical/30b0c7fe2cf242309f43e7c72442fcc30c0e6a48e4a668756a81aaa54eaa0232%40group.calendar.google.com/public/basic.ics',
    agendaFullUrl: 'https://calendar.google.com/calendar/u/0?cid=MzBiMGM3ZmUyY2YyNDIzMDlmNDNlN2M3MjQ0MmZjYzMwYzBlNmE0OGU0YTY2ODc1NmE4MWFhYTU0ZWFhMDIzMkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t',
    agendaFullLabel: 'Bekijk volledige Google Agenda',
    agendaCount: 5,
    clubInfo: {
      clubbaanTitle: 'Clubbaan Breda (Mastbos)',
      clubbaanAddress: 'Reeptiend 23, 4836 AT Breda',
      clubavondenTitle: 'Clubavonden Best (De Kadans)',
      clubavondenAddress: 'Sint Jozefstraat 1, 5684 TS Best',
      iban: 'NL41 INGB 0002 1922 58',
      archiveLabel: 'SGZ Nieuws archief',
      archiveUrl: 'https://stoomgroepzuid.stackstorage.com/s/s5VsLaUYvVbWwPu5/nl/login',
      archiveNote: 'Wachtwoord: SGZ'
    },
    board: [
      { role: 'Voorzitter', name: 'Martin Stroetinga', email: 'Martinstroetinga@outlook.com' },
      { role: 'Secretaris', name: 'Toin van Daal', email: 'Toin@toinvandaal.nl' },
      { role: 'Penningmeester', name: 'Erik-Jan Stroetinga', email: 'E.stroetinga@gmail.com' },
      { role: 'Lid / redactie', name: 'Niels Möhlmann', email: 'Niels.mohlmann@outlook.com' },
      { role: 'Lid', name: 'Tonnie van Rooij', email: 'T.vanrooij@outlook.com' },
      { role: 'Baanwerkgroep', name: 'Ben Löring', email: 'Ben-train@hotmail.com' }
    ]
  };

  function makeId(prefix = 'art') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createDefaultState() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      editionNumber: 1,
      year: 2027,
      issueDate: today,
      issueLabel: 'Januari 2027',
      editorial: {
        enabled: true,
        title: 'Van de redactie • Vernieuwde huisstijl',
        body: [
          'Beste leden, voor u ligt een nieuwe uitgave van **S.G.Z. Nieuws** in de definitieve huisstijl van onze vernieuwde website [www.stoomgroepzuid.nl](https://www.stoomgroepzuid.nl) — in Staalblauw, NS Geel en ons nieuwe lettertype.',
          'Dankzij de online redactie-omgeving kunnen meerdere bestuurs- en clubleden nu samen aan één editie werken. Heeft u ook een bouwproject of verslag? Stuur het gerust in!'
        ].join('\n\n')
      },
      articles: [
        {
          id: 'art_voorbeeld_1',
          title: 'Sfeervolle rijdag op de clubbaan in Breda',
          category: 'Rijdag',
          kicker: 'CLUBBAAN BREDA',
          author: 'Erik-Jan Stroetinga',
          frontpageWorthy: true,
          placement: 'auto',
          sectionTitle: '',
          newPage: false,
          body: [
            'Afgelopen weekend kwamen we weer samen op onze clubbaan in het Mastbos. Het weer werkte verrassend goed mee: fris, maar droog en vrijwel windstil — met koffie bij het clubhuis was het heerlijk toeven langs het spoor.',
            'Zowel op de verhoogde baan als op de grondbaan werd volop gereden met stoom- en diesellocomotieven, terwijl er tussendoor uitgebreid werd bijgepraat over nieuwe bouwprojecten en revisies. [Bekijk alle foto\'s op de website →](https://www.stoomgroepzuid.nl)'
          ].join('\n\n'),
          sideBox: { enabled: false, title: 'Beknopte agenda', items: '' },
          photos: [],
          updatedAt: new Date().toISOString()
        },
        {
          id: 'art_voorbeeld_2',
          title: 'Grote opkomst bij de werkdag op ons terrein',
          category: 'Werkdag',
          kicker: 'BAANWERKGROEP',
          author: 'Ben Löring',
          frontpageWorthy: false,
          placement: 'auto',
          sectionTitle: '',
          newPage: false,
          body: [
            'Het werken met vast ingeplande werkdagen op zaterdag blijkt een schot in de roos! Met een flinke ploeg enthousiaste leden stonden we klaar met kruiwagens, harken en bezems om ons terrein in Breda weer helemaal tip-top te krijgen.',
            'De grondbaan werd onkruidvrij gemaakt, de tegels rondom het clubhuis en onder de pas geschilderde loopbrug zijn schoongeveegd en het clubhuis is netjes opgeruimd. Veel dank aan alle helpers!'
          ].join('\n\n'),
          sideBox: { enabled: false, title: '', items: '' },
          photos: [],
          updatedAt: new Date().toISOString()
        },
        {
          id: 'art_voorbeeld_3',
          title: 'Deel jouw werkplaatsproject in S.G.Z. Nieuws!',
          category: 'Clubnieuws',
          kicker: 'KOPIJ GEZOCHT',
          author: 'Niels Möhlmann',
          frontpageWorthy: false,
          placement: 'auto',
          sectionTitle: 'Clubnieuws & werkplaatsprojecten',
          newPage: false,
          body: [
            'Nu de kachel in menig schuur of garage weer snort, wordt er door veel leden volop gebouwd, gedraaid, gefreesd en gereviseerd. Van een nieuwe stoomketel of 3D-geprint onderdeel tot een complete locomotief of stationaire machine: achter elk project zit een mooi verhaal.',
            'Lijkt het je leuk om jouw project — groot of klein, net opgestart of bijna rijvaardig — eens te laten zien in het volgende **S.G.Z. Nieuws**? Stuur één of twee foto\'s en een kort verhaaltje naar de redactie, of schrijf je stukje direct zelf in deze Redactie Studio!'
          ].join('\n\n'),
          sideBox: { enabled: false, title: '', items: '' },
          photos: [],
          updatedAt: new Date().toISOString()
        }
      ],
      club: JSON.parse(JSON.stringify(DEFAULT_CLUBINFO))
    };
  }

  let state = loadState();
  let selectedArticleId = state.articles[0]?.id || null;
  let icsRawText = '';
  let upcomingEvents = [];
  let logoDataUri = 'assets/sgz-logo-rond.png';
  let currentZoom = 'fit';
  let ghConfig = loadGhConfig();
  let ghShas = {}; // path -> sha voor conflict-vrij opslaan
  let ghPollTimer = null;
  let uiMode = 'simple';
  let aiGeminiKey = '';
  let articlePageMetrics = {}; // artId -> { pageNum, usedPct, colUsedPct, overflow }
  let autoLayoutInfo = {}; // artId -> { pageNum, effLayout, roleLabel, isAuto }
  let layoutWarnings = {
    hiddenPhotoIds: new Set(),
    hiddenArticleIds: new Set(),
    artMessages: new Map(),
    extraPhotoPages: []
  };
  let aiUndoMap = {}; // artId -> { body, photoHeights }
  let compactPageUndoSnap = null;
  let suggestedPhotoSlots = []; // [{ id, pageIdx, location, position, artId, artTitle, heightMm, hint }]
  let activeSlotUpload = null;
  let layoutSuggestions = []; // [{ id, type, pageNum, artId, artTitle, slotId, title, desc, btnLabel, applied, resultNote, undoSnap }]
  let activeSuggestionPhotoId = null;
  let layoutSuggestionsIntroHtml = '';
  let aiBusy = false;
  let aiLastNote = '';
  try {
    if (localStorage.getItem(UI_MODE_KEY) === 'expert') uiMode = 'expert';
    aiGeminiKey = localStorage.getItem(AI_KEY_STORAGE) || '';
  } catch (_) {}

  // ============================================================================
  // DOM ELEMENTEN
  // ============================================================================
  const $ = (id) => document.getElementById(id);
  const elPreviewStage = $('previewStage');
  const elPreviewScroll = $('previewScroll');
  const elPreviewStats = $('previewStats');
  const elToast = $('toast');

  let toastTimer = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 3200);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.articles)) {
          if (!parsed.club) parsed.club = JSON.parse(JSON.stringify(DEFAULT_CLUBINFO));
          // Migreer standaard voorbeeld-artikelen uit eerdere versie netjes naar automatische lay-out
          for (const a of parsed.articles) {
            if (!a.placement) a.placement = 'auto';
            if (typeof a.frontpageWorthy !== 'boolean') {
              a.frontpageWorthy = (a.placement === 'front_main');
            }
            if (a.id && a.id.startsWith('art_voorbeeld_') && a.placement !== 'auto') {
              a.placement = 'auto';
              a.newPage = false;
            }
          }
          return parsed;
        }
      }
    } catch (_) {}
    return createDefaultState();
  }

  const MAX_UNDO_HISTORY = 35;
  let historyUndoStack = [];
  let lastStateSnapshot = '';
  let lastHistoryPushAt = 0;

  function updateGlobalUndoBtn() {
    const btn = $('btnGlobalUndo');
    if (!btn) return;
    const count = historyUndoStack.length;
    btn.disabled = count === 0;
    btn.title = count > 0
      ? `Maak de laatste wijziging ongedaan (${count} ${count === 1 ? 'stap' : 'stappen'} beschikbaar • Ctrl+Z)`
      : 'Geen eerdere wijziging om ongedaan te maken';
  }

  function resetGlobalHistoryBaseline() {
    historyUndoStack = [];
    lastStateSnapshot = JSON.stringify(state);
    lastHistoryPushAt = 0;
    updateGlobalUndoBtn();
  }

  function saveState(opts = {}) {
    let nextJson = '';
    try {
      nextJson = JSON.stringify(state);
      if (!opts.skipHistory && lastStateSnapshot && nextJson !== lastStateSnapshot) {
        const now = Date.now();
        const activeTag = document.activeElement?.tagName || '';
        const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
        const shouldCoalesce = !opts.immediate && isTyping && (now - lastHistoryPushAt < 750) && historyUndoStack.length > 0;
        if (!shouldCoalesce) {
          historyUndoStack.push(lastStateSnapshot);
          if (historyUndoStack.length > MAX_UNDO_HISTORY) historyUndoStack.shift();
          lastHistoryPushAt = now;
        }
      }
      lastStateSnapshot = nextJson;
      updateGlobalUndoBtn();
      localStorage.setItem(STORAGE_KEY, nextJson);
    } catch (err) {
      console.warn('localStorage vol (waarschijnlijk veel grote foto\'s):', err);
    }
  }

  function performGlobalUndo() {
    if (!historyUndoStack.length) {
      showToast('Er is geen eerdere wijziging om ongedaan te maken.');
      return;
    }
    if (quickCaptionCtx) closeQuickCaptionPopover(false);
    const prevJson = historyUndoStack.pop();
    try {
      const restored = JSON.parse(prevJson);
      if (restored && Array.isArray(restored.articles)) {
        state = restored;
      }
    } catch (_) {
      updateGlobalUndoBtn();
      return;
    }
    if (selectedArticleId && !state.articles.some(a => a.id === selectedArticleId)) {
      selectedArticleId = state.articles[0]?.id || null;
    } else if (!selectedArticleId && state.articles.length > 0) {
      selectedArticleId = state.articles[0].id;
    }
    suggestedPhotoSlots = [];
    layoutSuggestions = [];
    closeAiSuggestionsWindow();
    lastStateSnapshot = prevJson;
    saveState({ skipHistory: true });
    syncUiFromState();
    recomputeAgenda();
    renderPreview();
    showToast('Laatste wijziging ongedaan gemaakt!');
  }

  function loadGhConfig() {
    const params = new URLSearchParams(window.location.search);
    let saved = { repo: '', branch: 'main', author: '', token: '' };
    try {
      const raw = localStorage.getItem(GH_STORAGE_KEY);
      if (raw) saved = Object.assign(saved, JSON.parse(raw));
    } catch (_) {}
    if (params.get('repo')) saved.repo = params.get('repo');
    if (params.get('branch')) saved.branch = params.get('branch');
    return saved;
  }

  function saveGhConfig() {
    ghConfig = {
      repo: $('ghRepo').value.trim(),
      branch: $('ghBranch').value.trim() || 'main',
      author: $('ghAuthor').value.trim(),
      token: $('ghToken').value.trim()
    };
    try { localStorage.setItem(GH_STORAGE_KEY, JSON.stringify(ghConfig)); } catch (_) {}
  }

  // ============================================================================
  // HTML ESCAPING & INLINE OPMAAK (**vet**, *cursief*, [tekst](url), lijsten)
  // ============================================================================
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInline(text) {
    if (!text) return '';
    const tokenRe = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)\],;]+|www\.[^\s)\],;]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > last) out += escHtml(text.slice(last, m.index));
      const tok = m[0];
      let sub;
      if ((sub = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/))) {
        let url = sub[2];
        if (/^www\./i.test(url)) url = 'https://' + url;
        out += `<a class="sgz-inline-link" href="${escHtml(url)}" target="_blank" rel="noopener">${escHtml(sub[1])}</a>`;
      } else if ((sub = tok.match(/^\*\*(.+)\*\*$/))) {
        out += `<strong>${escHtml(sub[1])}</strong>`;
      } else if ((sub = tok.match(/^\*(.+)\*$/))) {
        out += `<em>${escHtml(sub[1])}</em>`;
      } else if (/^https?:\/\//i.test(tok)) {
        const clean = tok.replace(/\.+$/, '');
        const trail = tok.slice(clean.length);
        out += `<a class="sgz-inline-link" href="${escHtml(clean)}" target="_blank" rel="noopener">${escHtml(clean)}</a>${escHtml(trail)}`;
      } else if (/^www\./i.test(tok)) {
        const clean = tok.replace(/\.+$/, '');
        const trail = tok.slice(clean.length);
        out += `<a class="sgz-inline-link" href="https://${escHtml(clean)}" target="_blank" rel="noopener">${escHtml(clean)}</a>${escHtml(trail)}`;
      } else if (tok.includes('@')) {
        const clean = tok.replace(/\.+$/, '');
        const trail = tok.slice(clean.length);
        out += `<a class="sgz-inline-link" href="mailto:${escHtml(clean)}">${escHtml(clean)}</a>${escHtml(trail)}`;
      } else {
        out += escHtml(tok);
      }
      last = tokenRe.lastIndex;
    }
    if (last < text.length) out += escHtml(text.slice(last));
    return out;
  }

  function renderRichBody(rawText) {
    const blocks = String(rawText || '').replace(/\r\n/g, '\n').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
    let html = '';
    for (const block of blocks) {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const allBullets = lines.length > 0 && lines.every(l => /^[-•*]\s+/.test(l));
      const allNums = lines.length > 0 && lines.every(l => /^\d+[.)]\s+/.test(l));
      if (allBullets) {
        html += '<ul class="sgz-list">' + lines.map(l => `<li><span class="sgz-li-mark">▪</span><span>${formatInline(l.replace(/^[-•*]\s+/, ''))}</span></li>`).join('') + '</ul>';
      } else if (allNums) {
        html += '<ul class="sgz-list">' + lines.map(l => {
          const m = l.match(/^(\d+[.)])\s+(.*)$/);
          return `<li><span class="sgz-li-mark">${escHtml(m[1])}</span><span>${formatInline(m[2])}</span></li>`;
        }).join('') + '</ul>';
      } else {
        html += `<p>${lines.map(formatInline).join('<br/>')}</p>`;
      }
    }
    return html;
  }

  function categoryPillHtml(cat) {
    if (!cat) return '';
    const slug = cat.toLowerCase().replace(/[^a-z]/g, '');
    return `<span class="sgz-cat-pill cat-${slug}">${escHtml(cat)}</span>`;
  }

  // ============================================================================
  // GOOGLE AGENDA (.ICS) PARSER — ALTIJD DE KOMENDE 5 BIJEENKOMSTEN (NL TIJD)
  // ============================================================================
  function unescapeIcs(s) {
    return String(s || '').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/gi, ' ').replace(/\\\\/g, '\\').trim();
  }

  function formatShortLoc(loc) {
    const clean = unescapeIcs(loc);
    if (!clean) return '';
    if (/reeptiend|mastbos|stoomgroep zuid.*breda/i.test(clean)) return 'Clubbaan Breda';
    if (/kadans|jozefstraat|best/i.test(clean)) return 'Buurthuis Kadans, Best';
    return clean.split(',')[0].trim();
  }

  function parseIcsDate(line) {
    const m = line.match(/:(\d{8}(?:T\d{6}Z?)?)/);
    if (!m) return null;
    const v = m[1];
    const y = +v.slice(0, 4), mo = +v.slice(4, 6) - 1, d = +v.slice(6, 8);
    if (v.length === 8) {
      return { date: new Date(y, mo, d, 0, 0, 0), isAllDay: true };
    }
    const hh = +v.slice(9, 11), mm = +v.slice(11, 13), ss = +v.slice(13, 15);
    if (v.endsWith('Z')) {
      return { date: new Date(Date.UTC(y, mo, d, hh, mm, ss)), isAllDay: false };
    }
    return { date: new Date(y, mo, d, hh, mm, ss), isAllDay: false };
  }

  function formatNlParts(dateObj) {
    const fmt = new Intl.DateTimeFormat('nl-NL', {
      timeZone: 'Europe/Amsterdam',
      weekday: 'short', day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit', year: 'numeric', hour12: false
    });
    const parts = {};
    for (const p of fmt.formatToParts(dateObj)) parts[p.type] = p.value;
    const wd = (parts.weekday || '').replace('.', '').toUpperCase().slice(0, 2);
    const mo = (parts.month || '').replace('.', '').toUpperCase().slice(0, 3);
    const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(dateObj);
    return { wd, day: parts.day, mo, hhmm: `${parts.hour}:${parts.minute}`, ymd };
  }

  function parseUpcomingEvents(icsText, fromYmd, count = 5) {
    if (!icsText) return [];
    const unfolded = icsText.replace(/\r?\n[ \t]/g, '');
    const blocks = unfolded.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) || [];
    const excludeRe = /^(busy|bezet|bestuursvergadering)\b/i;
    const seen = new Set();
    const list = [];

    for (const blk of blocks) {
      const sumM = blk.match(/(?:^|\r?\n)SUMMARY[^:]*:([^\r\n]+)/);
      const sum = sumM ? unescapeIcs(sumM[1]) : '';
      if (!sum || excludeRe.test(sum)) continue;

      const stM = blk.match(/(?:^|\r?\n)(DTSTART[^\r\n]+)/);
      const enM = blk.match(/(?:^|\r?\n)(DTEND[^\r\n]+)/);
      if (!stM) continue;
      const st = parseIcsDate(stM[1]);
      if (!st) continue;
      const en = enM ? parseIcsDate(enM[1]) : null;
      const locM = blk.match(/(?:^|\r?\n)LOCATION[^:]*:([^\r\n]+)/);
      const loc = locM ? formatShortLoc(locM[1]) : '';

      const pStart = formatNlParts(st.date);
      if (pStart.ymd < fromYmd) continue;

      const dedupKey = `${pStart.ymd}|${sum.toLowerCase()}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);

      let dateBadge = `${pStart.wd} ${pStart.day} ${pStart.mo}`;
      if (en) {
        const endDate = st.isAllDay ? new Date(en.date.getTime() - 86400000) : en.date;
        const pEnd = formatNlParts(endDate);
        if (pEnd.ymd > pStart.ymd && pEnd.mo === pStart.mo) {
          dateBadge = `${pStart.day}&${pEnd.day} ${pStart.mo}`;
        }
      }

      list.push({
        sortTs: st.date.getTime(),
        dateBadge,
        timeLabel: st.isAllDay ? '' : `${pStart.hhmm} uur`,
        title: sum,
        location: loc
      });
    }

    list.sort((a, b) => a.sortTs - b.sortTs);
    return list.slice(0, count);
  }

  async function loadAgendaIcs(tryLiveRemote = false) {
    const statusEl = $('agendaInfoStatus');
    const fromYmd = state.issueDate || new Date().toISOString().slice(0, 10);
    const count = state.club.agendaCount || 5;

    if (tryLiveRemote && state.club.calendarIcsUrl) {
      statusEl.textContent = 'Bezig met ophalen uit Google Agenda...';
      const urls = [
        `https://corsproxy.io/?${encodeURIComponent(state.club.calendarIcsUrl)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(state.club.calendarIcsUrl)}`
      ];
      for (const u of urls) {
        try {
          const r = await fetch(u, { cache: 'no-store' });
          if (r.ok) {
            const txt = await r.text();
            if (txt.includes('BEGIN:VCALENDAR')) {
              icsRawText = txt;
              upcomingEvents = parseUpcomingEvents(icsRawText, fromYmd, count);
              statusEl.textContent = `Live ververst uit Google Agenda (${upcomingEvents.length} komende bijeenkomsten vanaf ${fromYmd}).`;
              renderAgendaTabList();
              renderPreview();
              showToast('Google Agenda live ververst!');
              return;
            }
          }
        } catch (_) {}
      }
    }

    // Probeer lokale agenda_cache.ics uit de GitHub Pages repo
    try {
      const res = await fetch(`agenda_cache.ics?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const txt = await res.text();
        if (txt.includes('BEGIN:VCALENDAR')) {
          icsRawText = txt;
          upcomingEvents = parseUpcomingEvents(icsRawText, fromYmd, count);
          statusEl.textContent = `Geladen uit agenda_cache.ics (${upcomingEvents.length} komende bijeenkomsten vanaf ${fromYmd}).`;
          renderAgendaTabList();
          renderPreview();
          return;
        }
      }
    } catch (_) {}

    if (!icsRawText) {
      statusEl.textContent = 'agenda_cache.ics kon niet automatisch worden gelezen (bijv. bij openen als los bestand). Upload een .ics of zet de studio op GitHub Pages.';
      renderAgendaTabList();
    }
  }

  function recomputeAgenda() {
    const fromYmd = state.issueDate || new Date().toISOString().slice(0, 10);
    const count = state.club.agendaCount || 5;
    if (icsRawText) {
      upcomingEvents = parseUpcomingEvents(icsRawText, fromYmd, count);
      $('agendaInfoStatus').textContent = `Toont de komende ${upcomingEvents.length} bijeenkomsten vanaf ${fromYmd}.`;
      renderAgendaTabList();
    }
  }

  function renderAgendaTabList() {
    const host = $('agendaPreviewList');
    if (!upcomingEvents.length) {
      host.innerHTML = '<div class="field-hint">Nog geen toekomstige activiteiten geladen voor deze datum.</div>';
      return;
    }
    host.innerHTML = upcomingEvents.map((ev, i) => `
      <div class="sgz-agenda-item ${i === 0 ? 'is-next' : ''}">
        <div class="sgz-ag-top">
          <span class="sgz-ag-pill">${escHtml(ev.dateBadge)}</span>
          ${ev.timeLabel ? `<span class="sgz-ag-time">• ${escHtml(ev.timeLabel)}</span>` : ''}
        </div>
        <div class="sgz-ag-title">${escHtml(ev.title)}</div>
        ${ev.location ? `<div class="sgz-ag-loc">${escHtml(ev.location)}</div>` : ''}
      </div>
    `).join('');
  }

  // ============================================================================
  // LOGO ALS DATA-URI LADEN (VOOR 100% ZELFSTANDIGE HTML-DOWNLOAD)
  // ============================================================================
  async function preloadLogoDataUri() {
    try {
      const r = await fetch('assets/sgz-logo-rond.png');
      if (r.ok) {
        const blob = await r.blob();
        logoDataUri = await new Promise((resolve) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.readAsDataURL(blob);
        });
        renderPreview();
      }
    } catch (_) {
      // Fallback via canvas op geladen <img>
      const img = $('appLogo');
      if (img && img.complete && img.naturalWidth > 0) {
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          c.getContext('2d').drawImage(img, 0, 0);
          logoDataUri = c.toDataURL('image/png');
        } catch (_) {}
      }
    }
  }

  // ============================================================================
  // FOTO-UPLOAD & CLIENT-SIDE COMPRESSIE (MAX 1400PX, SCHERP JPEG 88%)
  // ============================================================================
  function compressImageFile(file, maxWidth = 1400, quality = 0.88) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (w > maxWidth) {
            h = Math.round(h * (maxWidth / w));
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          const ratio = w / Math.max(1, h);
          const aspect = ratio >= 1.25 ? 'wide' : (ratio <= 0.88 ? 'tall' : 'square');
          resolve({ dataUrl, width: w, height: h, aspect });
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // ============================================================================
  // AUTOMATISCH FOTO-BIJSCHRIFT (OFFLINE + OPTIONELE GEMINI VISION AI)
  // ============================================================================
  function cleanFilenameForCaption(fileName) {
    if (!fileName) return '';
    let base = String(fileName).replace(/\.[^.]+$/, '').trim();
    // Herken nietszeggende camera/telefoon/WhatsApp bestandsnamen
    if (/^(img|dsc|dscn|dscf|pxl|mvimg|vid|whatsapp|wa|photo|foto|image|media|screenshot|schermafbeelding|signal|received|fb_img|snapchat)?[\s_-]*[\d_-]{3,}$/i.test(base)) {
      return '';
    }
    base = base
      .replace(/^(img|dsc|pxl|whatsapp\s*image|foto|media)[\s_-]+/i, '')
      .replace(/\b20\d{2}[-_]?\d{2}[-_]?\d{2}\b/g, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (base.length < 4 || /^\d+$/.test(base)) return '';
    return base.charAt(0).toUpperCase() + base.slice(1);
  }

  function generateOfflinePhotoCaption(art, ph, variantIdx = 0) {
    const cleanName = cleanFilenameForCaption(ph.origName);
    const title = (art?.title || '').trim();
    const cat = art?.category || 'Clubnieuws';
    const isTall = ph.aspect === 'tall';

    const pool = [];
    if (cleanName) {
      pool.push(`${cleanName} — Stoomgroep Zuid`);
      if (title) pool.push(`${cleanName} (${title})`);
    }

    const catTemplates = {
      Rijdag: [
        title ? `Impressie op de clubbaan tijdens: ${title}.` : 'Sfeerbeeld tijdens de rijdag op de clubbaan in Breda.',
        isTall ? 'Detailbeeld langs het spoor tijdens de rijdag in Breda.' : 'Volop bedrijvigheid op de clubbaan van Stoomgroep Zuid in het Mastbos.',
        'Modellen onder stoom tijdens een gezellige rijdag op onze clubbaan.'
      ],
      Werkdag: [
        title ? `Samen aan de slag tijdens: ${title}.` : 'Leden van de baanwerkgroep aan het werk op ons terrein in Breda.',
        'Onderhoud aan de clubbaan en het terrein tijdens de werkdag.',
        'Vele handen maken licht werk rondom het clubhuis en het spoor.'
      ],
      Evenement: [
        title ? `Sfeerimpressie tijdens: ${title}.` : 'Sfeerbeeld tijdens het evenement van Stoomgroep Zuid.',
        'Modellen en publiek in actie tijdens deze bijzondere stoomdag.',
        'Mooie techniek van dichtbij te bewonderen tijdens het evenement.'
      ],
      Clubavond: [
        title ? `Tijdens de clubavond: ${title}.` : 'Gezellig bijpraten en techniek delen tijdens de clubavond in Best.',
        'Onderdelen, tekeningen en bouwprojecten op tafel tijdens de clubavond.',
        'Impressie van onze clubavond in De Kadans te Best.'
      ],
      Bezoek: [
        title ? `Impressie van ons bezoek: ${title}.` : 'Sfeerbeeld tijdens een gastbezoek met Stoomgroep Zuid.',
        'Mooie modellen en inspiratie opgedaan tijdens het bezoek.',
        'Op pad met leden van Stoomgroep Zuid.'
      ],
      Clubnieuws: [
        title ? `Beeld bij: ${title}.` : 'Impressie vanuit de werkplaats en clubbaan van Stoomgroep Zuid.',
        isTall ? 'Detailfoto uit de werkplaats van een van onze leden.' : 'Een kijkje in de hobby en werkplaats binnen Stoomgroep Zuid.',
        'Vakmanschap en modelstoomtechniek bij Stoomgroep Zuid.'
      ]
    };

    const list = catTemplates[cat] || catTemplates.Clubnieuws;
    pool.push(...list);
    return pool[variantIdx % pool.length];
  }

  const GEMINI_DEFAULT_MODELS = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-3-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite'
  ];
  let cachedGeminiModel = '';

  async function discoverAvailableGeminiModels() {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(aiGeminiKey)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      const models = (data.models || [])
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(name => /^gemini-/i.test(name) && !/embedding|tts|image-generation|imagen|veo|audio/i.test(name));
      // Sorteer zodat nieuwste Flash-modellen bovenaan staan
      models.sort((a, b) => {
        const score = (n) => {
          const ver = parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/i) || [])[1] || '0');
          const flashBonus = /flash/i.test(n) ? 10 : 0;
          const litePenalty = /lite/i.test(n) ? -0.5 : 0;
          const expPenalty = /exp|preview|001|002/i.test(n) ? -1 : 0;
          return ver * 20 + flashBonus + litePenalty + expPenalty;
        };
        return score(b) - score(a);
      });
      return models;
    } catch (_) {
      return [];
    }
  }

  async function tryGeminiModel(model, parts, temperature) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiGeminiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature }
      })
    });
    if (res.ok) {
      const data = await res.json();
      const out = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (out) return { ok: true, text: out, model };
      return { ok: false, fatal: false, error: `${model}: Leeg antwoord van Gemini AI.` };
    }
    const errData = await res.json().catch(() => ({}));
    const msg = errData?.error?.message || `HTTP ${res.status}`;
    const isAuthErr = res.status === 401 || res.status === 403 || /api.?key|invalid.*key|permission/i.test(msg);
    return { ok: false, fatal: isAuthErr, error: `${model}: ${msg}` };
  }

  async function fetchGeminiGenerate(parts, temperature = 0.5) {
    if (!aiGeminiKey) throw new Error('Nog geen Gemini API-sleutel ingevuld.');
    const tried = new Set();
    let lastErr = '';

    // 1. Probeer eerst het laatst werkende model + de nieuwste Gemini 3.5/3/2.5 Flash lijst
    const initialQueue = cachedGeminiModel
      ? [cachedGeminiModel, ...GEMINI_DEFAULT_MODELS]
      : [...GEMINI_DEFAULT_MODELS];

    for (const model of initialQueue) {
      if (tried.has(model)) continue;
      tried.add(model);
      const r = await tryGeminiModel(model, parts, temperature);
      if (r.ok) {
        cachedGeminiModel = model;
        return { text: r.text, model };
      }
      if (r.fatal) throw new Error(`API-sleutel geweigerd (${r.error})`);
      lastErr = r.error;
    }

    // 2. Toekomstbestendige fallback: vraag rechtstreeks bij Google op welke modellen voor deze sleutel actief zijn
    const discovered = await discoverAvailableGeminiModels();
    for (const model of discovered) {
      if (tried.has(model)) continue;
      tried.add(model);
      const r = await tryGeminiModel(model, parts, temperature);
      if (r.ok) {
        cachedGeminiModel = model;
        return { text: r.text, model };
      }
      if (r.fatal) throw new Error(`API-sleutel geweigerd (${r.error})`);
      lastErr = r.error;
    }

    throw new Error(lastErr || 'Gemini AI reageerde niet.');
  }

  async function generateGeminiPhotoCaption(art, ph) {
    const commaIdx = (ph.dataUrl || '').indexOf(',');
    if (commaIdx < 0) throw new Error('Ongeldige afbeelding');
    const b64 = ph.dataUrl.slice(commaIdx + 1);
    const mimeMatch = ph.dataUrl.match(/^data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const prompt = [
      'Je bent eindredacteur van S.G.Z. Nieuws, het clubblad van modelstoom- en modelspoorvereniging N.V.M. Stoomgroep Zuid (Breda/Best).',
      'Schrijf één kort, natuurlijk en aantrekkelijk Nederlands fotobijschrift (maximaal 12–18 woorden) dat precies beschrijft wat er op deze foto te zien is, passend bij onderstaand artikel.',
      'Geef UITSLUITEND het bijschrift terug (geen aanhalingstekens, geen voorvoegsel zoals "Bijschrift:").',
      `Artikeltitel: ${art?.title || '(onbekend)'}`,
      `Categorie: ${art?.category || 'Clubnieuws'}`
    ].join('\n');

    const { text } = await fetchGeminiGenerate([
      { text: prompt },
      { inline_data: { mime_type: mimeType, data: b64 } }
    ], 0.4);
    return text.replace(/^["'“„]+|["'”]+$/g, '');
  }

  // ============================================================================
  // PAGINA-OPBOUW & NIEUWSBRIEF RENDERER (ZOWEL LIVE PREVIEW ALS EXPORT HTML!)
  // ============================================================================
  function isInlinePhoto(ph) {
    return ph && ['top', 'below', 'float_left', 'float_right'].includes(ph.position);
  }

  function renderPhotoFigure(ph, defaultHeightMm, extraClass = '') {
    const cutout = ph.cutout || (ph.fit === 'contain' ? 'contain' : 'rounded');
    const h = ph.heightMm || defaultHeightMm || 48;
    const fit = (cutout === 'contain' || ph.fit === 'contain') ? 'contain' : 'cover';
    const bias = Math.round((ph.cropBiasY ?? 0.45) * 100);
    const padStyle = fit === 'contain' ? 'background:#FFFFFF; padding:3px;' : '';
    const isCircle = cutout === 'circle';
    const capPrefix = (cutout === 'polaroid' || isCircle) ? '' : '— ';
    const cap = ph.caption ? `<figcaption class="sgz-photo-cap">${capPrefix}${escHtml(ph.caption)}</figcaption>` : '';
    const cls = ['sgz-photo-block', `cutout-${cutout}`, isCircle ? 'is-circle' : '', extraClass].filter(Boolean).join(' ');
    return `
      <figure class="${cls}" data-preview-photo-id="${escHtml(ph.id)}" title="Klik op de foto om het onderschrift aan te passen">
        <div class="sgz-photo-frame" style="height:${h}mm; ${padStyle}">
          <img src="${ph.dataUrl}" alt="${escHtml(ph.caption || 'Foto')}" draggable="false" style="object-fit:${fit}; object-position:center ${bias}%;" />
        </div>
        ${cap}
      </figure>
    `;
  }

  function visiblePhotosOf(art) {
    return (art?.photos || []).filter(p => !layoutWarnings.hiddenPhotoIds.has(p.id));
  }

  function renderArticleBlock(art, opts = {}) {
    const showAllPhotos = opts.showPhotos !== false;
    const renderInlineOnly = !!opts.renderInlinePhotos;
    const photos = visiblePhotosOf(art);
    const kickerBits = [];
    if (art.kicker) kickerBits.push(escHtml(art.kicker));
    if (art.author) kickerBits.push(`DOOR ${escHtml(art.author.toUpperCase())}`);
    const kickerLine = (art.category || kickerBits.length)
      ? `<div class="sgz-kicker">${categoryPillHtml(art.category)}${kickerBits.length ? `<span>${kickerBits.join(' • ')}</span>` : ''}</div>`
      : '';

    // Verdeel foto's die binnen het artikel zelf gerenderd moeten worden op basis van gekozen positie
    const topPhotos = [];
    const floatPhotos = [];
    const belowPhotos = [];

    for (const p of photos) {
      const pos = p.position || 'auto';
      if (pos === 'top' && (showAllPhotos || renderInlineOnly)) {
        topPhotos.push(p);
      } else if ((pos === 'float_right' || pos === 'float_left') && (showAllPhotos || renderInlineOnly)) {
        floatPhotos.push(p);
      } else if (pos === 'below' && (showAllPhotos || renderInlineOnly)) {
        belowPhotos.push(p);
      } else if (pos === 'sidebar' && showAllPhotos && !renderInlineOnly) {
        // Op een pagina zonder eigen fotostrook (bijv. voorpagina) valt 'sidebar' netjes terug op rechts naast tekst
        floatPhotos.push(Object.assign({}, p, { position: 'float_right' }));
      } else if (pos === 'auto' && showAllPhotos) {
        belowPhotos.push(p);
      }
    }

    const defH = opts.defaultPhotoMm || 50;
    let topHtml = '';
    if (topPhotos.length === 1) {
      topHtml = `<div class="sgz-photo-top">${renderPhotoFigure(topPhotos[0], defH)}</div>`;
    } else if (topPhotos.length >= 2) {
      topHtml = `<div class="sgz-photo-pair sgz-photo-top">${topPhotos.slice(0, 2).map(p => renderPhotoFigure(p, Math.min(defH, 44))).join('')}</div>`;
    }

    const floatHtml = floatPhotos.slice(0, 2).map(p => {
      const fCls = p.position === 'float_left' ? 'sgz-photo-float-left' : 'sgz-photo-float-right';
      return renderPhotoFigure(p, Math.min(p.heightMm || 44, 48), fCls);
    }).join('');

    const bodyHtml = renderRichBody(art.body);
    let contentHtml = '';
    if (art.sideBox && art.sideBox.enabled && art.sideBox.items.trim()) {
      const itemsHtml = renderRichBody(art.sideBox.items);
      contentHtml = `
        <div class="sgz-split-sidebox">
          <div class="sgz-art-text sgz-art-flow">${floatHtml}${bodyHtml}</div>
          <div class="sgz-card-sidebox">
            ${art.sideBox.title ? `<div class="sgz-sidebox-title">${escHtml(art.sideBox.title)}</div>` : ''}
            <div class="sgz-art-text">${itemsHtml}</div>
          </div>
        </div>
      `;
    } else if (opts.twoCols && floatPhotos.length === 0) {
      contentHtml = `<div class="sgz-two-col-text sgz-art-text">${bodyHtml}</div>`;
    } else {
      contentHtml = `<div class="sgz-art-text sgz-art-flow">${floatHtml}${bodyHtml}</div>`;
    }

    let belowHtml = '';
    if (belowPhotos.length === 1) {
      belowHtml = `<div class="sgz-photo-below">${renderPhotoFigure(belowPhotos[0], defH)}</div>`;
    } else if (belowPhotos.length >= 2) {
      belowHtml = `<div class="sgz-photo-pair sgz-photo-below">${belowPhotos.slice(0, 2).map(p => renderPhotoFigure(p, Math.min(defH, 46))).join('')}</div>`;
    }

    return `
      <article class="sgz-article-block" data-preview-art-id="${escHtml(art.id)}" draggable="true">
        ${kickerLine}
        <h2 class="sgz-art-title">${escHtml(art.title || 'Zonder titel')}</h2>
        ${topHtml}
        ${contentHtml}
        ${belowHtml}
      </article>
    `;
  }

  function analyzeArticle(art) {
    const body = (art.body || '').trim();
    const chars = body.length;
    const paras = body ? body.split(/\n\n+/).length : 0;
    const photos = (art.photos || []).length;
    const hasSideBox = !!(art.sideBox && art.sideBox.enabled);
    return { chars, paras, photos, hasSideBox };
  }

  function pickAutoInnerLayout(art) {
    const info = analyzeArticle(art);
    const photos = art.photos || [];
    const stripOrGridPhotos = photos.filter(p => !isInlinePhoto(p));
    const hasExplicitSidebar = photos.some(p => p.position === 'sidebar');
    const hasInline = photos.some(isInlinePhoto);
    if (!hasExplicitSidebar && !hasInline && info.chars <= 680 && stripOrGridPhotos.length >= 3) {
      return 'page_photogrid';
    }
    if (stripOrGridPhotos.length >= 1) return 'page_sidebar';
    if (info.chars >= 820 && info.photos === 0) return 'page_twocol';
    return 'page_stacked';
  }

  function calcInnerPageLayout(articles) {
    const manual = articles.find(a => a.placement && a.placement !== 'auto' && !['front_main', 'front_bottom'].includes(a.placement));
    if (manual) return manual.placement;
    const allPhotos = articles.flatMap(a => a.photos || []);
    const stripPhotos = allPhotos.filter(p => !isInlinePhoto(p));
    const hasExplicitSidebar = allPhotos.some(p => p.position === 'sidebar');
    const hasInline = allPhotos.some(isInlinePhoto);
    const totalChars = articles.reduce((s, a) => s + analyzeArticle(a).chars, 0);
    if (articles.length === 1 && !hasExplicitSidebar && !hasInline && totalChars <= 680 && stripPhotos.length >= 3) {
      return 'page_photogrid';
    }
    if (stripPhotos.length >= 1) return 'page_sidebar';
    if (articles.length === 1 && totalChars >= 820 && allPhotos.length === 0) return 'page_twocol';
    return 'page_stacked';
  }

  function estimateCombinedInnerPct(articles) {
    const layout = calcInnerPageLayout(articles);
    if (layout === 'page_photogrid') return 86;
    const totalStripPhotos = articles.reduce((s, a) => s + (a.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
    if (layout === 'page_sidebar') {
      const leftTextPct = articles.reduce((s, a) => {
        const info = analyzeArticle(a);
        const inlineP = (a.photos || []).filter(isInlinePhoto).length;
        return s + 11 + info.chars / 20 + (info.hasSideBox ? 18 : 0) + inlineP * 22;
      }, 0);
      const rightPhotoPct = 10 + Math.min(totalStripPhotos, 3) * 23;
      return Math.round(Math.max(leftTextPct, rightPhotoPct));
    }
    return Math.round(articles.reduce((s, a) => {
      const info = analyzeArticle(a);
      return s + 11 + info.chars / 30 + (info.hasSideBox ? 18 : 0) + info.photos * 23;
    }, 0));
  }

  function makeInnerPageTitle(articles) {
    if (articles.length === 1) {
      return {
        sectionTitle: articles[0].sectionTitle || articles[0].title || 'Verenigingsnieuws',
        kicker: articles[0].kicker || articles[0].category || 'S.G.Z. NIEUWS',
        tocTitle: articles[0].sectionTitle || articles[0].title || 'Verenigingsnieuws'
      };
    }
    const customSec = articles.find(a => a.sectionTitle)?.sectionTitle;
    const cats = [...new Set(articles.map(a => a.category).filter(Boolean))];
    const secTitle = customSec || (cats.length === 1 ? `${cats[0]} & verslagen` : 'Verenigingsnieuws & verslagen');
    let toc = customSec || articles.map(a => a.title).filter(Boolean).slice(0, 2).join(' & ');
    if (toc.length > 52) toc = secTitle;
    return {
      sectionTitle: secTitle,
      kicker: cats.join(' • ') || 'S.G.Z. NIEUWS',
      tocTitle: toc
    };
  }

  const AUTO_ROLE_SHORT = {
    front_main: 'Voorpagina',
    front_bottom: 'Voorpagina (onder)',
    page_sidebar: 'Fotostrook',
    page_twocol: '2-koloms',
    page_photogrid: 'Fotoreportage',
    page_stacked: 'Artikel'
  };

  function buildPagesModel(opts = {}) {
    autoLayoutInfo = {};
    const all = state.articles || [];
    const assigned = new Set();

    const isAuto = (a) => !a.placement || a.placement === 'auto';
    let frontMain = [];
    let frontBottomArt = null;

    if (state.frontPageLocked) {
      // Pagina 1 staat op slot: houd exact dezelfde vergrendelde artikelen op pagina 1!
      frontMain = all.filter(a => a.lockedFrontRole === 'main');
      frontMain.forEach(a => assigned.add(a.id));
      frontBottomArt = all.find(a => a.lockedFrontRole === 'bottom' && !assigned.has(a.id)) || null;
      if (frontBottomArt) assigned.add(frontBottomArt.id);
      if (frontMain.length === 0) {
        const fallback = all.find(a => !a.lockedPageId && !assigned.has(a.id)) || all[0] || null;
        if (fallback) { frontMain.push(fallback); assigned.add(fallback.id); }
      }
    } else {
      // 1. Eerst handmatige Expert-plaatsingen voor pagina 1 respecteren
      frontMain = all.filter(a => a.placement === 'front_main' && !a.lockedPageId);
      frontMain.forEach(a => assigned.add(a.id));

      const manualFrontBottom = all.filter(a => a.placement === 'front_bottom' && !a.lockedPageId && !assigned.has(a.id));
      frontBottomArt = manualFrontBottom[0] || null;
      if (frontBottomArt) assigned.add(frontBottomArt.id);

      // 2. Automatisch het eerste geschikte artikel voor pagina 1 kiezen (indien niet handmatig gezet)
      if (frontMain.length === 0) {
        const autoPool = all.filter(a => isAuto(a) && !a.lockedPageId && !assigned.has(a.id));
        let lead = autoPool.find(a => (a.photos?.length || 0) <= 2)
          || autoPool[0]
          || null;
        if (lead) {
          frontMain.push(lead);
          assigned.add(lead.id);
        }
      }

      // 3. Automatisch een compact tweede artikel kiezen voor de onderbalk van pagina 1 (als daar mooi ruimte voor is)
      if (!frontBottomArt) {
        const leadChars = frontMain.reduce((s, a) => s + analyzeArticle(a).chars, 0);
        const leadPhotos = frontMain.reduce((s, a) => s + analyzeArticle(a).photos, 0);
        const leadHasBox = frontMain.some(a => a.sideBox && a.sideBox.enabled);
        const roomOnFront = leadChars < 1050 && leadPhotos <= 1 && !leadHasBox;

        if (roomOnFront) {
          const autoRest = all.filter(a => isAuto(a) && !a.lockedPageId && !assigned.has(a.id) && !a.newPage && !a.noFrontBottom);
          const fitsBottom = (a) => {
            const st = analyzeArticle(a);
            return st.chars <= 700 && st.photos <= 1 && !st.hasSideBox;
          };
          const chosenBottom = autoRest.find(a => fitsBottom(a)) || null;
          if (chosenBottom) {
            frontBottomArt = chosenBottom;
            assigned.add(chosenBottom.id);
          }
        }
      }
    }

    const pages = [{ type: 'frontpage', main: frontMain, bottom: frontBottomArt, isLocked: !!state.frontPageLocked }];
    frontMain.forEach(a => {
      autoLayoutInfo[a.id] = { pageNum: 1, effLayout: 'front_main', roleLabel: 'P1 • Voorpagina', isAuto: isAuto(a) };
    });
    if (frontBottomArt) {
      autoLayoutInfo[frontBottomArt.id] = { pageNum: 1, effLayout: 'front_bottom', roleLabel: 'P1 • Onderbalk', isAuto: isAuto(frontBottomArt) };
    }

    // 4. Alle overige artikelen slim combineren op binnenpagina's (respecteer vergrendelde pagina's & handmatige groepen!)
    const remaining = all.filter(a => !assigned.has(a.id));

    let current = null;
    for (const art of remaining) {
      const artIsAuto = isAuto(art);
      const artSoloLayout = art.lockedLayout
        || (artIsAuto ? pickAutoInnerLayout(art) : (art.placement === 'front_bottom' ? pickAutoInnerLayout(art) : art.placement));

      const canStackOnCurrent = (() => {
        if (!current) return false;
        // Vergrendelde binnenpagina's blijven altijd exact bij elkaar en mengen nooit met onvergrendelde artikelen!
        if (art.lockedPageId || current.lockedPageId) {
          return !!(art.lockedPageId && art.lockedPageId === current.lockedPageId);
        }
        if (art.newPage) return false;
        // Als 'Slim indelen' of handmatig slepen deze artikelen expliciet in dezelfde paginagroep zette: altijd samen houden!
        if (art.autoPageGroup && current.autoPageGroup) {
          return art.autoPageGroup === current.autoPageGroup;
        }
        if (art.autoPageGroup || current.autoPageGroup) return false;
        if (artSoloLayout === 'page_photogrid' || current.layout === 'page_photogrid') return false;
        // Respecteer een handmatige Expert-plaatsing als die botst met de huidige pagina
        if (!artIsAuto && art.placement !== current.layout) return false;
        const candidateArts = current.articles.concat([art]);
        const totalStripPhotos = candidateArts.reduce((s, x) => s + (x.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
        if (totalStripPhotos > 3) return false;
        return estimateCombinedInnerPct(candidateArts) <= 84;
      })();

      if (!canStackOnCurrent) {
        const hdr = makeInnerPageTitle([art]);
        current = {
          type: 'inner',
          layout: artSoloLayout,
          autoPageGroup: art.autoPageGroup || null,
          lockedPageId: art.lockedPageId || null,
          isLocked: !!art.lockedPageId,
          sectionTitle: hdr.sectionTitle,
          kicker: hdr.kicker,
          tocTitle: hdr.tocTitle,
          articles: [art]
        };
        pages.push(current);
      } else {
        current.articles.push(art);
        current.layout = current.isLocked && art.lockedLayout ? art.lockedLayout : calcInnerPageLayout(current.articles);
        const hdr = makeInnerPageTitle(current.articles);
        current.sectionTitle = hdr.sectionTitle;
        current.kicker = hdr.kicker;
        current.tocTitle = hdr.tocTitle;
      }

      const pageNum = pages.length;
      const roleShort = AUTO_ROLE_SHORT[current.layout] || 'Binnenpagina';
      // Werk de badge van alle artikelen op deze pagina bij (bijv. als pagina upgrade van Artikel naar Fotostrook)
      current.articles.forEach(a => {
        autoLayoutInfo[a.id] = {
          pageNum,
          effLayout: current.layout,
          roleLabel: `P${pageNum} • ${roleShort}`,
          isAuto: isAuto(a)
        };
      });
    }

    // Colofon altijd op de laatste pagina
    pages[pages.length - 1].includeColophon = true;
    return pages;
  }

  function buildMastheadHtml() {
    const c = state.club;
    const edPad = String(state.editionNumber || 1).padStart(2, '0');
    const lbl = state.issueLabel || `Jaargang ${state.year}`;
    return `
      <header class="sgz-masthead">
        <div class="sgz-masthead-left">
          <img class="sgz-brand-logo" src="${logoDataUri}" alt="SGZ Logo" />
          <div>
            <div class="sgz-masthead-title">${escHtml(c.publicationTitle || 'S.G.Z. Nieuws')}</div>
            <div class="sgz-masthead-sub">
              <span class="sgz-masthead-kicker">${escHtml(c.kicker || 'N.V.M. STOOMGROEP ZUID • SINDS 1980')}</span>
              <span class="sgz-masthead-dot">•</span>
              <a class="sgz-masthead-link" href="${escHtml(c.websiteUrl)}" target="_blank" rel="noopener">${escHtml(c.websiteLabel)}</a>
            </div>
          </div>
        </div>
        <div class="sgz-masthead-badge">
          <div class="sgz-badge-ed">EDITIE ${edPad} / ${escHtml(state.year)}</div>
          <div class="sgz-badge-date">${escHtml(lbl)}</div>
        </div>
      </header>
    `;
  }

  function buildSidebarHtml(pages) {
    const c = state.club;
    const ci = c.clubInfo || DEFAULT_CLUBINFO.clubInfo;
    const evHtml = upcomingEvents.length
      ? upcomingEvents.map((ev, i) => `
          <div class="sgz-agenda-item ${i === 0 ? 'is-next' : ''}">
            <div class="sgz-ag-top">
              <span class="sgz-ag-pill">${escHtml(ev.dateBadge)}</span>
              ${ev.timeLabel ? `<span class="sgz-ag-time">• ${escHtml(ev.timeLabel)}</span>` : ''}
            </div>
            <div class="sgz-ag-title">${escHtml(ev.title)}</div>
            ${ev.location ? `<div class="sgz-ag-loc">${escHtml(ev.location)}</div>` : ''}
          </div>
        `).join('')
      : '<div style="font-size:7.6pt; color:var(--ink-muted);">Bekijk www.stoomgroepzuid.nl voor de actuele clubdata.</div>';

    const tocRows = pages.slice(1).map((p, idx) =>
      `<div class="sgz-toc-row"><span class="sgz-toc-num">${String(idx + 2).padStart(2, '0')}</span><span>${escHtml(p.tocTitle)}</span></div>`
    ).join('');

    const tocCard = tocRows ? `
      <div class="sgz-card sgz-card-toc">
        <div class="sgz-kicker">IN DEZE EDITIE</div>
        <div class="sgz-toc-list">${tocRows}</div>
      </div>
    ` : '';

    return `
      <aside class="sgz-sidebar">
        <div class="sgz-card">
          <div class="sgz-card-bar sgz-bar-brass"></div>
          <div class="sgz-card-body">
            <div class="sgz-kicker">AGENDA &amp; PLANNING</div>
            <div class="sgz-card-title">Komende ${c.agendaCount || 5} bijeenkomsten</div>
            <div class="sgz-agenda-list">${evHtml}</div>
            <a class="sgz-card-link" href="${escHtml(c.agendaFullUrl)}" target="_blank" rel="noopener">${escHtml(c.agendaFullLabel || 'Bekijk volledige Google Agenda')} →</a>
          </div>
        </div>
        ${tocCard}
        <div class="sgz-card">
          <div class="sgz-card-bar sgz-bar-gradient"></div>
          <div class="sgz-card-body">
            <div class="sgz-kicker">LOCATIES &amp; INFO</div>
            <div class="sgz-card-title">${escHtml(c.clubName || 'Stoomgroep Zuid')}</div>
            <div class="sgz-loc-item">
              <div class="sgz-loc-title">${escHtml(ci.clubbaanTitle)}</div>
              <div class="sgz-loc-addr">${escHtml(ci.clubbaanAddress)}</div>
            </div>
            <div class="sgz-loc-item">
              <div class="sgz-loc-title">${escHtml(ci.clubavondenTitle)}</div>
              <div class="sgz-loc-addr">${escHtml(ci.clubavondenAddress)}</div>
            </div>
            <div class="sgz-iban-box">
              <span class="sgz-iban-lbl">Bankrekeningnummer</span>
              <span class="sgz-iban-val">${escHtml(ci.iban)}</span>
            </div>
            <a class="sgz-card-link" href="${escHtml(ci.archiveUrl)}" target="_blank" rel="noopener">${escHtml(ci.archiveLabel || 'SGZ Nieuws archief')} →</a>
            ${ci.archiveNote ? `<div class="sgz-info-note">${escHtml(ci.archiveNote)}</div>` : ''}
          </div>
        </div>
      </aside>
    `;
  }

  function buildColophonHtml() {
    const rows = (state.club.board || []).map(m => `
      <tr>
        <td class="sgz-col-role">${escHtml(m.role)}</td>
        <td>${escHtml(m.name)}</td>
        <td><a class="sgz-inline-link" href="mailto:${escHtml(m.email)}">${escHtml(m.email)}</a></td>
      </tr>
    `).join('');
    return `
      <div class="sgz-colophon-wrap">
        <table class="sgz-colophon">
          <thead><tr><th>Bestuursfunctie</th><th>Naam</th><th>E-mail</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function buildFooterHtml(pageNum, totalPages) {
    const c = state.club;
    return `
      <footer class="sgz-page-footer">
        <span>${escHtml(c.publicationTitle)} • Editie ${escHtml(state.editionNumber)}, jaargang ${escHtml(state.year)} • <a href="${escHtml(c.websiteUrl)}" target="_blank" rel="noopener">${escHtml(c.websiteLabel)}</a></span>
        <span class="sgz-page-num">Pagina <strong>${pageNum}</strong> / ${totalPages}</span>
      </footer>
    `;
  }

  function buildPageControlsHtml(pg, pageNum) {
    const locked = !!pg.isLocked;
    return `
      <div class="sgz-page-controls">
        <span class="sgz-page-over-pill" title="De inhoud past net niet op deze A4 — kort de tekst iets in of sleep een artikel naar een andere pagina">⚠️ Past niet</span>
        <button class="sgz-lock-btn${locked ? ' is-locked' : ''}" type="button" data-toggle-lock-page="${pageNum - 1}" title="${locked ? 'Pagina staat op slot — Slim indelen laat deze pagina met rust (klik om slotje te openen)' : 'Zet pagina op slot zodat Slim indelen deze pagina met rust laat'}">${locked ? '🔒 Op slot' : '🔓 Slot'}</button>
      </div>
    `;
  }

  function renderSinglePageHtml(pg, pageNum, total, pages) {
    const edPad = String(state.editionNumber || 1).padStart(2, '0');
    const issueLbl = (state.issueLabel || `Jaargang ${state.year}`).toUpperCase();
    const colHtml = pg.includeColophon ? buildColophonHtml() : '';
    const lockedCls = pg.isLocked ? ' is-locked' : '';
    const lockedAttr = pg.isLocked ? '1' : '0';
    const controlsHtml = buildPageControlsHtml(pg, pageNum);

    if (pg.type === 'frontpage') {
      const edBox = (state.editorial && state.editorial.enabled) ? `
        <div class="sgz-callout">
          <div class="sgz-kicker">${escHtml(state.editorial.title || 'VAN DE REDACTIE')}</div>
          <div class="sgz-callout-text">${renderRichBody(state.editorial.body)}</div>
        </div>
      ` : '';

      const mainHtml = pg.main.map(a => renderArticleBlock(a, { defaultPhotoMm: 50 })).join('');

      let bottomHtml = '';
      if (pg.bottom) {
        const b = pg.bottom;
        const bPhotos = visiblePhotosOf(b);
        const bKicker = (b.category || b.kicker || b.author)
          ? `<div class="sgz-kicker">${categoryPillHtml(b.category)}<span>${[b.kicker, b.author ? `DOOR ${b.author.toUpperCase()}` : ''].filter(Boolean).map(escHtml).join(' • ')}</span></div>`
          : '';
        if (bPhotos.length > 0 && (!bPhotos[0].position || bPhotos[0].position === 'auto' || bPhotos[0].position === 'sidebar')) {
          bottomHtml = `
            <div class="sgz-bottom-band split-article" data-preview-art-id="${escHtml(b.id)}" draggable="true">
              <div>
                ${bKicker}
                <h2 class="sgz-art-title">${escHtml(b.title)}</h2>
                <div class="sgz-art-text">${renderRichBody(b.body)}</div>
              </div>
              <div>${renderPhotoFigure(bPhotos[0], 50)}</div>
            </div>
          `;
        } else if (bPhotos.length > 0) {
          bottomHtml = `<div class="sgz-bottom-band">${renderArticleBlock(b, { defaultPhotoMm: 46 })}</div>`;
        } else {
          bottomHtml = `
            <div class="sgz-bottom-band" data-preview-art-id="${escHtml(b.id)}" draggable="true">
              ${bKicker}
              <h2 class="sgz-art-title">${escHtml(b.title)}</h2>
              <div class="sgz-two-col-text sgz-art-text">${renderRichBody(b.body)}</div>
            </div>
          `;
        }
      }

      const frontArtIds = [
        ...pg.main.map(a => a.id),
        ...(pg.bottom ? [pg.bottom.id] : [])
      ];

      return `
        <section class="sgz-page${lockedCls}" data-page="${pageNum}" data-page-idx="${pageNum - 1}" data-locked="${lockedAttr}" data-art-ids="${escHtml(frontArtIds.join(','))}">
          ${controlsHtml}
          ${buildMastheadHtml()}
          <div class="sgz-page-content">
            <div class="sgz-front-grid">
              <div class="sgz-front-main">${edBox}${mainHtml}</div>
              ${buildSidebarHtml(pages)}
            </div>
            ${bottomHtml}
            ${colHtml}
          </div>
          ${buildFooterHtml(pageNum, total)}
        </section>
      `;
    }

    // Binnenpagina
    const runHdr = `
      <div class="sgz-running-header">
        <span>${escHtml(state.club.publicationTitle)}</span>
        <span>EDITIE ${edPad} • ${escHtml(issueLbl)}</span>
      </div>
      <div class="sgz-section-header">
        <div class="sgz-kicker">— ${escHtml(pg.kicker)}</div>
        <h1 class="sgz-section-title">${escHtml(pg.sectionTitle)}</h1>
        <div class="sgz-section-rule"><span class="sgz-rule-navy"></span><span class="sgz-rule-brass"></span></div>
      </div>
    `;

    // Vervolg-fotopagina (indien de redacteur een extra pagina heeft toegevoegd voor overgebleven foto's)
    if (pg.type === 'photo_continuation') {
      const pList = pg.photos || [];
      const gridHtml = pList.length === 1
        ? `<div>${renderPhotoFigure(pList[0], 82)}</div>`
        : `<div class="sgz-photo-grid-2">${pList.slice(0, 6).map(p => renderPhotoFigure(p, pList.length > 4 ? 46 : 62)).join('')}</div>`;
      return `
        <section class="sgz-page" data-page="${pageNum}" data-art-ids="${escHtml(pg.sourceArtId || '')}">
          ${runHdr}
          <div class="sgz-page-content">
            ${gridHtml}
            ${colHtml}
          </div>
          ${buildFooterHtml(pageNum, total)}
        </section>
      `;
    }

    let innerBody = '';
    if (pg.layout === 'page_sidebar') {
      const allPhotos = pg.articles.flatMap(a => visiblePhotosOf(a).filter(p => !isInlinePhoto(p)));
      let stripPhotos = allPhotos;
      let leftInlinePhotos = [];
      let bottomHero = null;

      if (allPhotos.length >= 5) {
        leftInlinePhotos = allPhotos.slice(0, 2);
        stripPhotos = allPhotos.slice(2, 5);
      } else if (allPhotos.length === 4 && pg.articles.length === 1 && (pg.articles[0].body || '').length < 950) {
        leftInlinePhotos = [allPhotos[3]];
        stripPhotos = allPhotos.slice(0, 3);
      } else if (allPhotos.length === 3 && pg.articles.length === 1 && (pg.articles[0].body || '').length < 900) {
        // Bij 1 kort artikel past de 3e foto mooi breed onder de tekst, anders netjes in de fotostrook rechts!
        stripPhotos = allPhotos.slice(0, 2);
        bottomHero = allPhotos[2];
      }

      const leftHtml = pg.articles.map((a, aIdx) => {
        let html = renderArticleBlock(a, { showPhotos: false, renderInlinePhotos: true });
        if (aIdx === pg.articles.length - 1 && leftInlinePhotos.length > 0) {
          html += `<div class="sgz-photo-pair">${leftInlinePhotos.map(p => renderPhotoFigure(p, 52)).join('')}</div>`;
        }
        return html;
      }).join('');

      const stripDefH = stripPhotos.length >= 4 ? 34 : (stripPhotos.length >= 3 ? 44 : 50);
      if (stripPhotos.length > 0) {
        const stripCard = `
          <aside class="sgz-card-strip">
            <div class="sgz-card-bar sgz-bar-gradient"></div>
            <div class="sgz-strip-body">${stripPhotos.map(p => renderPhotoFigure(p, stripDefH)).join('')}</div>
          </aside>
        `;
        const heroHtml = bottomHero ? `<div>${renderPhotoFigure(bottomHero, 55)}</div>` : '';
        innerBody = `
          <div class="sgz-report-grid">
            <div class="sgz-report-main">${leftHtml}</div>
            ${stripCard}
          </div>
          ${heroHtml}
        `;
      } else {
        innerBody = `<div class="sgz-stacked-list">${pg.articles.map(a => `<div class="sgz-stacked-item">${renderArticleBlock(a, { showPhotos: true, twoCols: pg.articles.length === 1 && !visiblePhotosOf(a).length })}</div>`).join('')}</div>`;
      }
    } else if (pg.layout === 'page_stacked') {
      if (pg.articles.length === 1) {
        const a = pg.articles[0];
        const hasPhotos = visiblePhotosOf(a).length > 0;
        innerBody = renderArticleBlock(a, { showPhotos: hasPhotos, twoCols: !hasPhotos });
      } else {
        innerBody = `
          <div class="sgz-stacked-list">
            ${pg.articles.map(a => {
              const hasPhotos = visiblePhotosOf(a).length > 0;
              const useTwoCols = !hasPhotos && (a.body || '').length > 360;
              return `<div class="sgz-stacked-item">${renderArticleBlock(a, { showPhotos: hasPhotos, twoCols: useTwoCols })}</div>`;
            }).join('')}
          </div>
        `;
      }
    } else if (pg.layout === 'page_twocol') {
      const a = pg.articles[0];
      const galleryPhotos = visiblePhotosOf(a).filter(p => !isInlinePhoto(p));
      const hero = galleryPhotos.length ? `<div>${renderPhotoFigure(galleryPhotos[0], 68)}</div>` : '';
      const pair = galleryPhotos.length >= 2
        ? `<div class="sgz-photo-pair">${galleryPhotos.slice(0, 2).map(p => renderPhotoFigure(p, 56)).join('')}</div>`
        : hero;
      innerBody = `${renderArticleBlock(a, { showPhotos: false, renderInlinePhotos: true, twoCols: true })}${pair}`;
    } else {
      const a = pg.articles[0];
      const galleryPhotos = visiblePhotosOf(a).filter(p => !isInlinePhoto(p));
      const grid = galleryPhotos.length
        ? `<div class="sgz-photo-grid-2">${galleryPhotos.slice(0, 4).map(p => renderPhotoFigure(p, 58)).join('')}</div>`
        : '';
      innerBody = `${renderArticleBlock(a, { showPhotos: false, renderInlinePhotos: true })}${grid}`;
    }

    const innerArtIds = pg.articles.map(a => a.id);

    return `
      <section class="sgz-page${lockedCls}" data-page="${pageNum}" data-page-idx="${pageNum - 1}" data-locked="${lockedAttr}" data-art-ids="${escHtml(innerArtIds.join(','))}">
        ${controlsHtml}
        ${runHdr}
        <div class="sgz-page-content">
          ${innerBody}
          ${colHtml}
        </div>
        ${buildFooterHtml(pageNum, total)}
      </section>
    `;
  }

  function buildAllPagesHtml(opts = {}) {
    const pages = buildPagesModel(opts);
    const total = pages.length;
    return pages.map((pg, idx) => renderSinglePageHtml(pg, idx + 1, total, pages)).join('');
  }

  // ============================================================================
  // ✨ SLIM INDELEN — ECHTE A4 BIN-PACKING OPTIMIZER (LIVE DOM-METING + BALANS)
  // ============================================================================
  function measureSinglePageDom(pg, pageNum, total, allPages) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed; left:-9999px; top:0; visibility:hidden; pointer-events:none; z-index:-1;';
    host.innerHTML = renderSinglePageHtml(pg, pageNum, total, allPages);
    document.body.appendChild(host);
    const pageEl = host.firstElementChild;
    const content = pageEl?.querySelector('.sgz-page-content');
    const footer = pageEl?.querySelector('.sgz-page-footer');
    let overflowPx = 0;
    let usedPct = 0;
    let imbalance = 0;
    if (pageEl && content && footer) {
      overflowPx = Math.max(0, pageEl.scrollHeight - pageEl.clientHeight, content.scrollHeight - content.clientHeight);
      const cs = getComputedStyle(content);
      const gapPx = parseFloat(cs.rowGap || cs.gap) || 0;
      const padTop = parseFloat(cs.paddingTop) || 0;
      const padBot = parseFloat(cs.paddingBottom) || 0;
      let kidsH = padTop + padBot;
      Array.from(content.children).forEach((ch, idx) => {
        kidsH += ch.offsetHeight + (idx > 0 ? gapPx : 0);
      });
      usedPct = Math.round(((content.offsetTop + kidsH) / Math.max(1, footer.offsetTop)) * 100);

      // Meet zijbalk-balans op pagina's met fotostrook (voorkomt een halflege zijbalk naast een volle tekstkolom)
      const repGrid = content.querySelector('.sgz-report-grid');
      const repMain = content.querySelector('.sgz-report-main');
      const stripBody = content.querySelector('.sgz-strip-body');
      if (repGrid && repMain && stripBody && repGrid.offsetHeight > 40) {
        const leftH = Array.from(repMain.children).reduce((s, el) => s + el.offsetHeight, 0);
        const rightH = Array.from(stripBody.children).reduce((s, el) => s + el.offsetHeight + 8, 0);
        const leftPct = Math.round((leftH / repGrid.offsetHeight) * 100);
        const rightPct = Math.round((rightH / repGrid.offsetHeight) * 100);
        imbalance = Math.abs(leftPct - rightPct);
      }
    }
    document.body.removeChild(host);
    return { overflowPx, fits: overflowPx <= 2, usedPct, imbalance };
  }

  function scoreMeasuredPages(pages) {
    let score = 0;
    let overflowCount = 0;
    const total = pages.length;
    pages.forEach((pg, idx) => {
      const m = measureSinglePageDom(pg, idx + 1, total, pages);
      if (!m.fits) {
        overflowCount++;
        score -= 10000 + m.overflowPx * 5;
      } else {
        // Beloon goed gevulde pagina's (70-96%), bestraf heel lege pagina's (<50%)
        score += Math.min(95, m.usedPct);
        if (m.usedPct < 55) score -= (55 - m.usedPct) * 1.6;
        // Bestraf scheve fotostrook-balans (bijv. 1 klein fotootje in een lange lege zijbalk)
        if (m.imbalance > 28) score -= (m.imbalance - 28) * 1.4;
      }
    });
    // Minder pagina's = sterker (maar NOOIT ten koste van overloop!)
    score -= total * 135;
    return { score, overflowCount, total };
  }

  function clearAutoPageGroups() {
    (state.articles || []).forEach(a => {
      if (a.lockedPageId || a.lockedFrontRole) return; // Vergrendelde pagina's altijd met rust laten!
      delete a.autoPageGroup;
      delete a.noFrontBottom;
    });
  }

  function togglePageLock(pageIdx) {
    const pages = buildPagesModel();
    const pg = pages[pageIdx];
    if (!pg) return;

    if (pageIdx === 0 || pg.type === 'frontpage') {
      const nextLocked = !state.frontPageLocked;
      state.frontPageLocked = nextLocked;
      (state.articles || []).forEach(a => { delete a.lockedFrontRole; });
      if (nextLocked) {
        (pg.main || []).forEach(a => {
          const ref = state.articles.find(x => x.id === a.id);
          if (ref) ref.lockedFrontRole = 'main';
        });
        if (pg.bottom) {
          const refB = state.articles.find(x => x.id === pg.bottom.id);
          if (refB) refB.lockedFrontRole = 'bottom';
        }
      }
      saveState({ immediate: true });
      renderArticleList();
      renderPreview();
      showToast(nextLocked
        ? 'Pagina 1 staat nu op slot 🔒 — Slim indelen laat deze pagina met rust!'
        : 'Slot van pagina 1 gehaald 🔓.');
      return;
    }

    const artsOnPage = (pg.articles || []).map(a => state.articles.find(x => x.id === a.id)).filter(Boolean);
    if (!artsOnPage.length) return;

    if (pg.isLocked) {
      artsOnPage.forEach(a => {
        delete a.lockedPageId;
        delete a.lockedPageOrder;
        delete a.lockedLayout;
      });
      saveState({ immediate: true });
      renderArticleList();
      renderPreview();
      showToast(`Slot van pagina ${pageIdx + 1} gehaald 🔓.`);
    } else {
      const lockId = makeId('lock');
      artsOnPage.forEach(a => {
        a.lockedPageId = lockId;
        a.autoPageGroup = lockId;
        a.lockedPageOrder = pageIdx;
        a.lockedLayout = pg.layout;
        a.newPage = false;
      });
      saveState({ immediate: true });
      renderArticleList();
      renderPreview();
      showToast(`Pagina ${pageIdx + 1} staat nu op slot 🔒 — Slim indelen laat deze pagina met rust!`);
    }
  }

  function moveArticleToPage(artId, targetPageIdx) {
    const dragArt = (state.articles || []).find(a => a.id === artId);
    if (!dragArt) return;

    const pages = buildPagesModel();
    const srcIdx = pages.findIndex(pg => {
      const ids = pg.type === 'frontpage'
        ? [...(pg.main || []).map(a => a.id), ...(pg.bottom ? [pg.bottom.id] : [])]
        : (pg.articles || []).map(a => a.id);
      return ids.includes(artId);
    });

    if (srcIdx >= 0 && pages[srcIdx]?.isLocked) {
      showToast(`Dit artikel staat op een vergrendelde pagina (pagina ${srcIdx + 1} 🔒). Open eerst het slotje om het te verplaatsen.`);
      return;
    }
    if (targetPageIdx !== 'new' && pages[targetPageIdx]?.isLocked) {
      showToast(`Pagina ${targetPageIdx + 1} staat op slot 🔒 — klik eerst op het slotje om daar een artikel te plaatsen.`);
      return;
    }
    if (srcIdx === targetPageIdx) return;

    // 1. Zet eerst alle bestaande pagina's vast in stabiele groepen zodat andere pagina's niet verschuiven
    const stamp = Date.now().toString(36);
    const pageGroups = [];
    pages.forEach((pg, idx) => {
      if (idx === 0) {
        (pg.main || []).forEach(a => {
          const ref = state.articles.find(x => x.id === a.id);
          if (ref && ref.id !== artId) {
            ref.placement = 'front_main';
            delete ref.autoPageGroup;
          }
        });
        if (pg.bottom && pg.bottom.id !== artId) {
          const refB = state.articles.find(x => x.id === pg.bottom.id);
          if (refB) {
            refB.placement = 'front_bottom';
            delete refB.autoPageGroup;
          }
        }
        pageGroups.push({ idx: 0, gid: null, artIds: [] });
      } else {
        const gid = pg.lockedPageId || pg.autoPageGroup || `man_${stamp}_${idx}`;
        const ids = [];
        (pg.articles || []).forEach(a => {
          const ref = state.articles.find(x => x.id === a.id);
          if (ref && ref.id !== artId) {
            if (!ref.lockedPageId) {
              ref.placement = 'auto';
              ref.newPage = false;
              ref.noFrontBottom = true;
              ref.autoPageGroup = gid;
            }
            ids.push(ref.id);
          }
        });
        pageGroups.push({ idx, gid, artIds: ids });
      }
    });

    // 2. Verplaats dragArt naar de gekozen doelpagina
    state.articles = state.articles.filter(a => a.id !== artId);
    delete dragArt.lockedFrontRole;
    delete dragArt.lockedPageId;
    delete dragArt.lockedPageOrder;
    delete dragArt.lockedLayout;

    let targetLabel = '';
    if (targetPageIdx === 'new') {
      dragArt.placement = 'auto';
      dragArt.newPage = false;
      dragArt.noFrontBottom = true;
      dragArt.autoPageGroup = `man_${stamp}_new`;
      state.articles.push(dragArt);
      targetLabel = 'een nieuwe pagina';
    } else if (targetPageIdx === 0) {
      const hasMain = state.articles.some(a => a.placement === 'front_main' || a.lockedFrontRole === 'main');
      const existingBottom = state.articles.find(a => a.placement === 'front_bottom');
      if (!hasMain) {
        dragArt.placement = 'front_main';
        delete dragArt.autoPageGroup;
        delete dragArt.noFrontBottom;
        state.articles.unshift(dragArt);
      } else {
        // Als pagina 1 al een onderbalk-artikel had, schuif dat netjes door naar een eigen binnenpagina
        if (existingBottom) {
          existingBottom.placement = 'auto';
          existingBottom.noFrontBottom = true;
          existingBottom.autoPageGroup = `man_${stamp}_fromp1`;
        }
        dragArt.placement = 'front_bottom';
        delete dragArt.autoPageGroup;
        delete dragArt.noFrontBottom;
        const firstNonFrontIdx = state.articles.findIndex(a => a.placement !== 'front_main' && a.lockedFrontRole !== 'main');
        if (firstNonFrontIdx >= 0) state.articles.splice(firstNonFrontIdx, 0, dragArt);
        else state.articles.push(dragArt);
      }
      targetLabel = 'pagina 1';
    } else {
      const targetInfo = pageGroups[targetPageIdx];
      const targetGid = targetInfo?.gid || `man_${stamp}_${targetPageIdx}`;
      dragArt.placement = 'auto';
      dragArt.newPage = false;
      dragArt.noFrontBottom = true;
      dragArt.autoPageGroup = targetGid;

      // Plaats direct na het laatste artikel van die doelpagina in state.articles
      let insertAt = state.articles.length;
      if (targetInfo && targetInfo.artIds.length > 0) {
        const lastTargetId = targetInfo.artIds[targetInfo.artIds.length - 1];
        const pos = state.articles.findIndex(a => a.id === lastTargetId);
        if (pos >= 0) insertAt = pos + 1;
      }
      state.articles.splice(insertAt, 0, dragArt);
      targetLabel = `pagina ${targetPageIdx + 1}`;
    }

    suggestedPhotoSlots = [];
    selectedArticleId = artId;
    saveState({ immediate: true });
    renderArticleList();
    renderSelectedArticleForm();
    renderPreview();

    requestAnimationFrame(() => {
      measurePageFills();
      scrollPreviewToArticle(artId, true);
      const destPage = Array.from(elPreviewStage.querySelectorAll('.sgz-page'))
        .find(el => (el.dataset.artIds || '').split(',').includes(artId));
      const destNum = destPage ? destPage.dataset.page : '';
      if (destPage && destPage.classList.contains('is-overflowing')) {
        showToast(`Verplaatst naar ${destNum ? `pagina ${destNum}` : targetLabel} — past net niet (rood kader): kort tekst/foto iets in of klik ↶ Ongedaan maken.`);
      } else {
        showToast(`"${dragArt.title || 'Artikel'}" verplaatst naar ${destNum ? `pagina ${destNum}` : targetLabel}!`);
      }
    });
  }

  function canCropPhoto(ph) {
    return !!(ph && ph.cutout !== 'contain' && ph.fit !== 'contain');
  }

  function buildPackedCandidate(allClones, strategy) {
    allClones.forEach(a => {
      if (a.placement === 'front_main') a.frontpageWorthy = true;
      a.placement = 'auto';
      a.newPage = false; // Zet 'Start nieuwe A4-pagina' altijd netjes uit bij slim indelen
      delete a.autoPageGroup;
      delete a.noFrontBottom;
    });

    // 1. Hoofdartikel Pagina 1 (bovenste geschikte artikel)
    const lead = allClones.find(a => (a.photos?.length || 0) <= 2)
      || allClones[0];

    const pool = allClones.filter(a => a.id !== lead.id);

    // 2. Onderbalk Pagina 1 (alleen als het echt zonder overloop past!)
    let bottomArt = null;
    const dummyPagesForFront = [{ type: 'frontpage', main: [lead], bottom: null }, { type: 'inner', tocTitle: 'Verenigingsnieuws' }];
    const bottomCandidates = [...pool];

    let bestBottomScore = -1;
    for (const cand of bottomCandidates) {
      if ((cand.photos?.length || 0) > 1 || (cand.sideBox && cand.sideBox.enabled)) continue;
      const includeCol = (pool.length === 1);
      const testFront = { type: 'frontpage', main: [lead], bottom: cand, includeColophon: includeCol };
      const res = measureSinglePageDom(testFront, 1, includeCol ? 1 : 2, dummyPagesForFront);
      if (res.fits) {
        const bonus = cand.frontpageWorthy ? 1000 : 0;
        const score = bonus + res.usedPct;
        if (score > bestBottomScore) {
          bestBottomScore = score;
          bottomArt = cand;
        }
      }
    }

    const innerPool = pool.filter(a => !bottomArt || a.id !== bottomArt.id);
    let orderedInner = [...innerPool];

    if (strategy === 'grouped') {
      // Groepeer zwaardere/foto-artikelen slim vooraan en bewaar onderlinge leesvolgorde
      const origIdx = new Map(innerPool.map((a, i) => [a.id, i]));
      orderedInner.sort((a, b) => {
        const pa = (a.photos || []).filter(p => !isInlinePhoto(p)).length;
        const pb = (b.photos || []).filter(p => !isInlinePhoto(p)).length;
        // Grote artikelen (>= 4 foto's of > 1100 tekens) eerst als anker
        const bigA = (pa >= 3 || analyzeArticle(a).chars >= 1100) ? 2 : (pa >= 1 ? 1 : 0);
        const bigB = (pb >= 3 || analyzeArticle(b).chars >= 1100) ? 2 : (pb >= 1 ? 1 : 0);
        if (bigA !== bigB) return bigB - bigA;
        return origIdx.get(a.id) - origIdx.get(b.id);
      });
    }

    const innerBins = []; // [{ articles: [], layout }]
    for (const art of orderedInner) {
      const artSoloLayout = pickAutoInnerLayout(art);
      const artStripPhotos = (art.photos || []).filter(p => !isInlinePhoto(p)).length;
      let bestBinIdx = -1;
      let bestBinScore = -Infinity;
      let bestNudgedHeights = null;

      if (artSoloLayout !== 'page_photogrid') {
        // In 'order' strategie: probeer eerst de laatst geopende pagina; in 'grouped': probeer alle pagina's
        const startIdx = (strategy === 'order') ? Math.max(0, innerBins.length - 1) : 0;
        for (let bIdx = startIdx; bIdx < innerBins.length; bIdx++) {
          const bin = innerBins[bIdx];
          if (bin.layout === 'page_photogrid') continue;
          const candArts = bin.articles.concat([art]);
          const totalStripPhotos = candArts.reduce((s, x) => s + (x.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
          if (totalStripPhotos > 4) continue;
          // Combineer geen los artikel op een pagina die al 4 zijbalk-foto's heeft
          const existingStripPhotos = bin.articles.reduce((s, x) => s + (x.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
          if (existingStripPhotos >= 4) continue;

          const candLayout = calcInnerPageLayout(candArts);
          const hdr = makeInnerPageTitle(candArts);
          const testPg = {
            type: 'inner',
            layout: candLayout,
            sectionTitle: hdr.sectionTitle,
            kicker: hdr.kicker,
            tocTitle: hdr.tocTitle,
            articles: candArts,
            includeColophon: false
          };
          let m = measureSinglePageDom(testPg, bIdx + 2, innerBins.length + 2, []);
          let nudged = null;

          if (!m.fits && m.overflowPx <= 95) {
            const cropPhotos = candArts.flatMap(x => x.photos || []).filter(canCropPhoto);
            if (cropPhotos.length > 0) {
              const saved = cropPhotos.map(p => ({ h: p.heightMm || 48, c: p.cutout || 'rounded' }));
              // Probeer foto's stapsgewijs compacter bij te snijden (tot min 28mm)
              for (const step of [6, 12, 18]) {
                cropPhotos.forEach((p, idx) => {
                  p.heightMm = Math.max(28, saved[idx].h - step);
                  if (step >= 12 && ['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
                });
                m = measureSinglePageDom(testPg, bIdx + 2, innerBins.length + 2, []);
                if (m.fits && m.usedPct <= 95) {
                  nudged = cropPhotos.map(p => ({ p, h: p.heightMm, c: p.cutout }));
                  break;
                }
              }
              cropPhotos.forEach((p, idx) => { p.heightMm = saved[idx].h; p.cutout = saved[idx].c; });
            }
          }

          if (m.fits && m.usedPct <= 95) {
            // Voorkom een extreem scheve zijbalk (bijv. 1 klein fotootje naast 3 lange tekst-artikelen)
            if (candLayout === 'page_sidebar' && totalStripPhotos === 1 && m.imbalance > 48 && artStripPhotos === 0) {
              continue;
            }
            // Beloon hoge vulling én een mooie balans (zeker als een 2e foto de zijbalk mooi aanvult!)
            const photoPairBonus = (candLayout === 'page_sidebar' && existingStripPhotos >= 1 && artStripPhotos >= 1) ? 28 : 0;
            const binScore = m.usedPct + photoPairBonus - m.imbalance * 0.9;
            if (binScore > bestBinScore) {
              bestBinScore = binScore;
              bestBinIdx = bIdx;
              bestNudgedHeights = nudged;
            }
          }
        }
      }

      if (bestBinIdx >= 0) {
        if (bestNudgedHeights) {
          bestNudgedHeights.forEach(({ p, h, c }) => {
            p.heightMm = h;
            if (c) p.cutout = c;
          });
        }
        innerBins[bestBinIdx].articles.push(art);
        innerBins[bestBinIdx].layout = calcInnerPageLayout(innerBins[bestBinIdx].articles);
      } else {
        innerBins.push({ articles: [art], layout: artSoloLayout });
      }
    }

    // 3. Controleer herhaaldelijk of het Colofon (bestuurstabel) netjes op de laatste pagina past zonder overloop!
    for (let guard = 0; guard < 4 && innerBins.length > 0; guard++) {
      const lastBin = innerBins[innerBins.length - 1];
      const hdr = makeInnerPageTitle(lastBin.articles);
      const testLast = {
        type: 'inner',
        layout: calcInnerPageLayout(lastBin.articles),
        sectionTitle: hdr.sectionTitle,
        kicker: hdr.kicker,
        tocTitle: hdr.tocTitle,
        articles: lastBin.articles,
        includeColophon: true
      };
      let mLast = measureSinglePageDom(testLast, innerBins.length + 1, innerBins.length + 1, []);
      if (mLast.fits && mLast.usedPct <= 97) break;

      const lastPhotos = lastBin.articles.flatMap(x => x.photos || []);
      if (lastPhotos.some(p => (p.heightMm || 48) > 34)) {
        lastPhotos.forEach(p => { p.heightMm = Math.max(32, (p.heightMm || 48) - 6); });
        mLast = measureSinglePageDom(testLast, innerBins.length + 1, innerBins.length + 1, []);
        if (mLast.fits && mLast.usedPct <= 97) break;
      }
      if (lastBin.articles.length >= 2) {
        const popped = lastBin.articles.pop();
        lastBin.layout = calcInnerPageLayout(lastBin.articles);
        innerBins.push({ articles: [popped], layout: pickAutoInnerLayout(popped) });
      } else {
        break;
      }
    }

    // 4. Hercontroleer Pagina 1 met de ECHTE inhoudsopgave (IN DEZE EDITIE) zodat de langere zijbalk geen overloop veroorzaakt!
    const buildCandidatePages = () => {
      const list = [{ type: 'frontpage', main: [lead], bottom: bottomArt, includeColophon: innerBins.length === 0 }];
      innerBins.forEach((bin, bIdx) => {
        const hdr = makeInnerPageTitle(bin.articles);
        list.push({
          type: 'inner',
          layout: calcInnerPageLayout(bin.articles),
          sectionTitle: hdr.sectionTitle,
          kicker: hdr.kicker,
          tocTitle: hdr.tocTitle,
          articles: bin.articles,
          includeColophon: bIdx === innerBins.length - 1
        });
      });
      return list;
    };

    let pages = buildCandidatePages();
    const mFrontReal = measureSinglePageDom(pages[0], 1, pages.length, pages);
    if (!mFrontReal.fits && bottomArt) {
      // Verplaats onderbalk-artikel netjes naar binnenpagina zodat Pagina 1 nooit overloopt
      const moved = bottomArt;
      bottomArt = null;
      innerBins.unshift({ articles: [moved], layout: pickAutoInnerLayout(moved) });
      pages = buildCandidatePages();
    }

    // 5. Bouw de paginavoorstelling + artikelvolgorde voor score-vergelijking
    const stamp = Date.now().toString(36);
    const newOrder = [lead];
    if (bottomArt) newOrder.push(bottomArt);
    innerBins.forEach((bin, bIdx) => {
      const gid = `opt_${stamp}_${bIdx}`;
      bin.articles.forEach(a => {
        a.autoPageGroup = gid;
        newOrder.push(a);
      });
      if (pages[bIdx + 1]) pages[bIdx + 1].autoPageGroup = gid;
    });

    const evalRes = scoreMeasuredPages(pages);
    return { newOrder, pages, ...evalRes };
  }

  function enforceZeroOverflowOnLivePreview() {
    // Harde garantie-lus rechtstreeks op het echte #previewStage DOM:
    // blijft corrigeren totdat GEEN ENKELE pagina meer overloopt (zonder newPage aan te zetten!).
    const stamp = Date.now().toString(36);
    for (let pass = 0; pass < 16; pass++) {
      elPreviewStage.innerHTML = buildAllPagesHtml();
      applyZoom();
      const pageEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));
      let fixedSomething = false;

      for (let i = 0; i < pageEls.length; i++) {
        const el = pageEls[i];
        if (el.dataset.locked === '1') continue; // Vergrendelde pagina nooit aanpassen!
        const content = el.querySelector('.sgz-page-content');
        if (!content) continue;
        const isOver = el.scrollHeight > el.clientHeight + 1 || content.scrollHeight > content.clientHeight + 1;
        if (!isOver) continue;

        const artIds = (el.dataset.artIds || '').split(',').filter(Boolean);
        const pageArts = artIds.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
        if (!pageArts.length) continue;

        // Stap A0: Staat een 'auto' foto in een te hoge fotostrook terwijl er ONDER de tekst nog ruimte is? Zet hem dan netjes onder de tekst!
        const repMain = content.querySelector('.sgz-report-main');
        const stripBody = content.querySelector('.sgz-strip-body');
        if (repMain && stripBody) {
          const leftH = Array.from(repMain.children).reduce((s, c) => s + c.offsetHeight, 0);
          const rightH = Array.from(stripBody.children).reduce((s, c) => s + c.offsetHeight + 8, 0);
          if (rightH > leftH + 28) {
            const movable = pageArts.flatMap(a => a.photos || []).filter(p => !p.position || p.position === 'auto');
            if (movable.length >= 2) {
              const cand = movable[movable.length - 1];
              cand.position = 'below';
              cand.heightMm = Math.min(cand.heightMm || 44, 42);
              fixedSomething = true;
              break;
            }
          }
        }

        // Stap A: Snijd foto's op deze overlopende pagina compacter bij (tot min 26mm; flyers blijven heel)
        const shrinkable = pageArts.flatMap(a => a.photos || []).filter(p => canCropPhoto(p) && ((p.heightMm || 48) > 26 || ['wide', 'square', 'circle'].includes(p.cutout)));
        if (shrinkable.length > 0) {
          shrinkable.forEach(p => {
            if (['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
            p.heightMm = Math.max(26, (p.heightMm || 48) - 4);
          });
          fixedSomething = true;
          break;
        }

        // Stap B: Als pagina 1 een onderbalk-artikel heeft dat net overloopt → schuif dat door naar pagina 2
        if (i === 0 && pageArts.length >= 2) {
          const bottomArt = pageArts[pageArts.length - 1];
          bottomArt.placement = 'auto';
          bottomArt.newPage = false;
          bottomArt.noFrontBottom = true;
          bottomArt.autoPageGroup = `fix_${stamp}_${pass}`;
          fixedSomething = true;
          break;
        }

        // Stap C: Als een binnenpagina >= 2 artikelen bevat → splits het laatste artikel af naar een nieuwe groep (newPage blijft uit!)
        if (i > 0 && pageArts.length >= 2) {
          const lastArt = pageArts[pageArts.length - 1];
          lastArt.newPage = false;
          lastArt.autoPageGroup = `fix_${stamp}_${pass}`;
          fixedSomething = true;
          break;
        }

        // Stap D: Enkel artikel loopt nog over door foto's → wissel naar compactere fotostrook of verklein foto's tot 22mm
        const solo = pageArts[0];
        const anyPhotos = (solo.photos || []).filter(p => (p.heightMm || 48) > 22);
        if (anyPhotos.length > 0) {
          anyPhotos.forEach(p => {
            if (canCropPhoto(p) && ['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
            p.heightMm = Math.max(22, (p.heightMm || 48) - 4);
          });
          if (solo.placement === 'page_photogrid' || solo.placement === 'page_twocol') {
            solo.placement = 'page_sidebar';
          }
          fixedSomething = true;
          break;
        }
      }

      if (!fixedSomething) break;
    }

    // Definitieve live meting teruggeven
    elPreviewStage.innerHTML = buildAllPagesHtml();
    applyZoom();
    measurePageFills();
    const stillOver = Array.from(elPreviewStage.querySelectorAll('.sgz-page')).filter(el => {
      const content = el.querySelector('.sgz-page-content');
      return content && (el.scrollHeight > el.clientHeight + 1 || content.scrollHeight > content.clientHeight + 1);
    }).length;
    return stillOver;
  }

  function autoCropPhotosToFillPages() {
    // Vergroot/snijd foto's (nooit flyers met 'contain') voorzichtig bij zodat halflege pagina's & zijbalken strak (~86–93%) gevuld zijn!
    let adjustedCount = 0;
    elPreviewStage.innerHTML = buildAllPagesHtml();
    applyZoom();
    const pageCount = elPreviewStage.querySelectorAll('.sgz-page').length;

    for (let pIdx = 0; pIdx < pageCount; pIdx++) {
      for (let step = 0; step < 8; step++) {
        elPreviewStage.innerHTML = buildAllPagesHtml();
        applyZoom();
        const el = elPreviewStage.querySelectorAll('.sgz-page')[pIdx];
        if (!el || el.dataset.locked === '1') break; // Vergrendelde pagina met rust laten!
        const content = el.querySelector('.sgz-page-content');
        const footer = el.querySelector('.sgz-page-footer');
        if (!content || !footer) break;
        const isOver = el.scrollHeight > el.clientHeight + 1 || content.scrollHeight > content.clientHeight + 1;
        if (isOver) break;

        const cs = getComputedStyle(content);
        const gapPx = parseFloat(cs.rowGap || cs.gap) || 0;
        const padTop = parseFloat(cs.paddingTop) || 0;
        const padBot = parseFloat(cs.paddingBottom) || 0;
        let kidsH = padTop + padBot;
        Array.from(content.children).forEach((ch, idx) => { kidsH += ch.offsetHeight + (idx > 0 ? gapPx : 0); });
        const usedPct = Math.round(((content.offsetTop + kidsH) / Math.max(1, footer.offsetTop)) * 100);

        // Check zijbalk-balans op fotostrook-pagina's
        const repMain = content.querySelector('.sgz-report-main');
        const stripBody = content.querySelector('.sgz-strip-body');
        let sidebarShort = false;
        if (repMain && stripBody) {
          const leftH = Array.from(repMain.children).reduce((s, c) => s + c.offsetHeight, 0);
          const rightH = Array.from(stripBody.children).reduce((s, c) => s + c.offsetHeight + 8, 0);
          if (rightH < leftH - 22) sidebarShort = true;
        }

        if (usedPct >= 91 && !sidebarShort) break;

        const artIds = (el.dataset.artIds || '').split(',').filter(Boolean);
        const pageArts = artIds.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
        const allCroppable = pageArts.flatMap(a => a.photos || []).filter(canCropPhoto);
        if (!allCroppable.length) break;

        // Geef voorrang aan zijbalkfoto's als de zijbalk korter is dan de linker tekstkolom
        const stripCroppable = allCroppable.filter(p => !isInlinePhoto(p));
        const targets = (sidebarShort && stripCroppable.length > 0) ? stripCroppable : allCroppable;
        const maxCap = targets.length >= 4 ? 42 : (targets.length === 3 ? 58 : 78);
        const growable = targets.filter(p => (p.heightMm || 48) < maxCap);
        if (!growable.length) break;

        const snap = growable.map(p => ({ p, h: p.heightMm || 48, c: p.cutout || 'rounded' }));
        growable.forEach(p => {
          if (p.cutout === 'wide') p.cutout = 'rounded';
          p.heightMm = Math.min(maxCap, (p.heightMm || 48) + 4);
        });

        // Test live of het nog steeds ruim binnen A4 past (<= 94% en nul overloop)
        elPreviewStage.innerHTML = buildAllPagesHtml();
        applyZoom();
        const elAfter = elPreviewStage.querySelectorAll('.sgz-page')[pIdx];
        const cAfter = elAfter?.querySelector('.sgz-page-content');
        const fAfter = elAfter?.querySelector('.sgz-page-footer');
        const overAfter = !elAfter || !cAfter || !fAfter || elAfter.scrollHeight > elAfter.clientHeight + 1 || cAfter.scrollHeight > cAfter.clientHeight + 1;
        let pctAfter = 100;
        if (!overAfter) {
          const cs2 = getComputedStyle(cAfter);
          const g2 = parseFloat(cs2.rowGap || cs2.gap) || 0;
          let k2 = (parseFloat(cs2.paddingTop) || 0) + (parseFloat(cs2.paddingBottom) || 0);
          Array.from(cAfter.children).forEach((ch, idx) => { k2 += ch.offsetHeight + (idx > 0 ? g2 : 0); });
          pctAfter = Math.round(((cAfter.offsetTop + k2) / Math.max(1, fAfter.offsetTop)) * 100);
        }
        if (overAfter || pctAfter > 94) {
          // Net iets te ver → draai deze laatste +4mm stap terug en stop voor deze pagina
          snap.forEach(({ p, h, c }) => { p.heightMm = h; p.cutout = c; });
          break;
        }
        adjustedCount++;
      }
    }
    return adjustedCount;
  }

  async function callGeminiSmartLayoutPlan(articles, maxPages) {
    const summary = articles.map(a => ({
      id: a.id,
      title: a.title || '',
      category: a.category || 'Clubnieuws',
      words: (a.body || '').trim().split(/\s+/).filter(Boolean).length,
      photoCount: (a.photos || []).length,
      frontpageWorthy: !!a.frontpageWorthy,
      hasSideBox: !!(a.sideBox && a.sideBox.enabled)
    }));

    const prompt = [
      'Je bent bladenmaker en eindredacteur van S.G.Z. Nieuws (clubblad van N.V.M. Stoomgroep Zuid).',
      `Ontwerp de best mogelijke pagina-indeling over maximaal ${maxPages || 5} A4-pagina's zodat elke pagina mooi gevuld en thematisch logisch is, zonder onnodige witte ruimte.`,
      'REGELS:',
      '- Gebruik ELK artikel-ID precies één keer.',
      '- Pagina 1 (index 0) krijgt het hoofdartikel (bij voorkeur met frontpageWorthy=true) en eventueel een kort tweede artikel in de onderbalk als het hoofdartikel geen sideBox heeft en kort genoeg is.',
      '- Zet maximaal 4 zijbalkfoto\'s op één binnenpagina.',
      '- Geef per pagina een korte, concrete Nederlandse "photoTip" (max 10 woorden) voor wat voor sfeerfoto mooi zou passen als er op die pagina nog witte ruimte overblijft.',
      '- Geef daarnaast 2 tot 4 concrete verbetervoorstellen in "suggestions" (actie: "shorten", "lengthen" of "photo") met telkens het artikel-ID en een korte vriendelijke Nederlandse reden (1 zin).',
      '- Geef UITSLUITEND geldig JSON terug in precies dit formaat:',
      '{"rationale":"korte uitleg in 1 zin","pages":[{"articleIds":["id1"],"photoTip":"Sfeerfoto van ..."}],"suggestions":[{"artId":"id1","action":"lengthen","reason":"Als je dit stukje iets langer maakt, vult pagina 3 mooier aan."}]}',
      '',
      JSON.stringify({ maxPages: maxPages || 5, articles: summary })
    ].join('\n');

    const { text, model } = await fetchGeminiGenerate([{ text: prompt }], 0.3);
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const s = cleaned.indexOf('{');
    const e = cleaned.lastIndexOf('}');
    const parsed = JSON.parse((s >= 0 && e > s) ? cleaned.slice(s, e + 1) : cleaned);
    if (!parsed || !Array.isArray(parsed.pages)) throw new Error('Ongeldig AI-indelingsplan.');
    return { plan: parsed, model };
  }

  function buildCandidateFromAiPlan(allClones, aiPlan) {
    const byId = new Map(allClones.map(a => [a.id, a]));
    const used = new Set();
    const stamp = Date.now().toString(36);
    const newOrder = [];
    const pageTipsByArtId = {};
    let frontMain = [];
    let frontBottom = null;
    const innerBins = [];

    (aiPlan.pages || []).forEach((pgSpec, pIdx) => {
      const arts = (pgSpec.articleIds || [])
        .map(id => byId.get(id))
        .filter(a => a && !used.has(a.id));
      if (!arts.length) return;
      arts.forEach(a => {
        used.add(a.id);
        a.placement = 'auto';
        a.newPage = false;
        delete a.autoPageGroup;
        delete a.noFrontBottom;
        if (pgSpec.photoTip) pageTipsByArtId[a.id] = String(pgSpec.photoTip).trim();
      });

      if (pIdx === 0) {
        frontMain = [arts[0]];
        frontMain[0].frontpageWorthy = true;
        if (arts.length >= 2 && !(frontMain[0].sideBox && frontMain[0].sideBox.enabled)) {
          frontBottom = arts[1];
          arts.slice(2).forEach(extra => innerBins.push({ articles: [extra] }));
        } else if (arts.length >= 2) {
          innerBins.push({ articles: arts.slice(1) });
        }
      } else {
        innerBins.push({ articles: arts });
      }
    });

    // Voeg eventuele door AI vergeten artikelen netjes toe zodat nooit iets verdwijnt
    allClones.forEach(a => {
      if (!used.has(a.id)) {
        a.placement = 'auto';
        a.newPage = false;
        delete a.autoPageGroup;
        delete a.noFrontBottom;
        if (!frontMain.length) frontMain.push(a);
        else innerBins.push({ articles: [a] });
      }
    });

    if (!frontMain.length) return null;
    newOrder.push(frontMain[0]);
    if (frontBottom) newOrder.push(frontBottom);

    const pages = [{ type: 'frontpage', main: frontMain, bottom: frontBottom, includeColophon: innerBins.length === 0 }];
    innerBins.forEach((bin, bIdx) => {
      const gid = `ai_${stamp}_${bIdx}`;
      bin.articles.forEach(a => {
        a.autoPageGroup = gid;
        newOrder.push(a);
      });
      const hdr = makeInnerPageTitle(bin.articles);
      pages.push({
        type: 'inner',
        layout: calcInnerPageLayout(bin.articles),
        autoPageGroup: gid,
        sectionTitle: hdr.sectionTitle,
        kicker: hdr.kicker,
        tocTitle: hdr.tocTitle,
        articles: bin.articles,
        includeColophon: bIdx === innerBins.length - 1
      });
    });

    const evalRes = scoreMeasuredPages(pages);
    return { newOrder, pages, pageTipsByArtId, rationale: aiPlan.rationale || '', ...evalRes };
  }

  function computeSuggestedPhotoSlots(aiTipsByArtId = {}) {
    const slots = [];
    const pageEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));

    pageEls.forEach((el, pIdx) => {
      if (el.dataset.locked === '1') return; // Geen voorstelvakken op vergrendelde pagina's
      const content = el.querySelector('.sgz-page-content');
      const footer = el.querySelector('.sgz-page-footer');
      if (!content || !footer) return;
      const isOver = el.scrollHeight > el.clientHeight + 2 || content.scrollHeight > content.clientHeight + 2;
      if (isOver) return;

      const pxPerMm = Math.max(2.5, el.offsetHeight / 297);
      const artIds = (el.dataset.artIds || '').split(',').filter(Boolean);
      const pageArts = artIds.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
      if (!pageArts.length) return;

      const pickArtForSlot = () => pageArts.find(a => (a.photos?.length || 0) === 0) || pageArts[pageArts.length - 1];
      const makeHint = (art) => {
        const aiTip = aiTipsByArtId[art.id];
        if (aiTip) return `${aiTip} • Klik om een foto te kiezen`;
        return `Klik om een foto toe te voegen bij "${art.title || 'dit artikel'}" voor een mooiere vulling`;
      };

      // Geval A: Pagina 1 linker hoofdkolom heeft nog >= 38mm witte ruimte naast de zijbalk
      const frontGrid = content.querySelector('.sgz-front-grid');
      const frontMain = content.querySelector('.sgz-front-main');
      if (pIdx === 0 && frontGrid && frontMain) {
        const fmKids = Array.from(frontMain.children).filter(c => !c.classList.contains('sgz-photo-slot'));
        const fmGap = parseFloat(getComputedStyle(frontMain).rowGap || getComputedStyle(frontMain).gap) || 8;
        const fmH = fmKids.reduce((s, c, i) => s + c.offsetHeight + (i > 0 ? fmGap : 0), 0);
        const freeColMm = (frontGrid.offsetHeight - fmH) / pxPerMm;
        if (freeColMm >= 38) {
          const art = pageArts[0];
          slots.push({
            id: makeId('slot'),
            pageIdx: pIdx,
            location: 'front_main',
            position: 'below',
            artId: art.id,
            artTitle: art.title || '',
            heightMm: Math.max(34, Math.min(54, Math.floor(freeColMm - 8))),
            hint: makeHint(art)
          });
          return;
        }
      }

      // Geval B: Binnenpagina met fotostrook — check zowel de rechter fotostrook als open ruimte ONDER de tekst links!
      const stripBody = content.querySelector('.sgz-strip-body');
      const repGrid = content.querySelector('.sgz-report-grid');
      const repMain = content.querySelector('.sgz-report-main');
      if (stripBody && repGrid) {
        const curStripFigs = Array.from(stripBody.children).filter(c => !c.classList.contains('sgz-photo-slot'));
        const stripUsedH = curStripFigs.reduce((s, c) => s + c.offsetHeight + 10, 0);
        const colophon = content.querySelector('.sgz-colophon-wrap');
        const colH = colophon ? colophon.offsetHeight + 14 : 0;
        const maxStripH = Math.max(repGrid.offsetHeight, (footer.offsetTop - content.offsetTop - colH - 16));
        const freeStripMm = (maxStripH - stripUsedH) / pxPerMm;

        // Meet ook of er onder de tekst links veel ruimte vrij is naast de fotostrook
        let freeMainMm = 0;
        if (repMain) {
          const leftKids = Array.from(repMain.children).filter(c => !c.classList.contains('sgz-photo-slot'));
          const leftGap = parseFloat(getComputedStyle(repMain).rowGap || getComputedStyle(repMain).gap) || 8;
          const leftH = leftKids.reduce((s, c, i) => s + c.offsetHeight + (i > 0 ? leftGap : 0), 0);
          freeMainMm = (maxStripH - leftH) / pxPerMm;
        }

        if (freeMainMm >= 42 && freeMainMm >= freeStripMm + 12) {
          const art = pickArtForSlot();
          slots.push({
            id: makeId('slot'),
            pageIdx: pIdx,
            location: 'report_main',
            position: 'below',
            artId: art.id,
            artTitle: art.title || '',
            heightMm: Math.max(34, Math.min(54, Math.floor(freeMainMm - 10))),
            hint: makeHint(art)
          });
          return;
        }
        if (curStripFigs.length < 4 && freeStripMm >= 34) {
          const art = pickArtForSlot();
          slots.push({
            id: makeId('slot'),
            pageIdx: pIdx,
            location: 'strip',
            position: 'sidebar',
            artId: art.id,
            artTitle: art.title || '',
            heightMm: Math.max(34, Math.min(54, Math.floor(freeStripMm - 10))),
            hint: makeHint(art)
          });
          return;
        }
      }

      // Geval C: Overige binnenpagina met >= 40mm lege ruimte boven colofon/voettekst
      const cs = getComputedStyle(content);
      const gapPx = parseFloat(cs.rowGap || cs.gap) || 0;
      const kids = Array.from(content.children).filter(c => !c.classList.contains('sgz-photo-slot'));
      let kidsH = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      kids.forEach((ch, idx) => { kidsH += ch.offsetHeight + (idx > 0 ? gapPx : 0); });
      const freePagePx = (footer.offsetTop - content.offsetTop) - kidsH;
      const freePageMm = freePagePx / pxPerMm;
      const usedPct = Math.round(((content.offsetTop + kidsH) / Math.max(1, footer.offsetTop)) * 100);

      if (pIdx > 0 && usedPct < 86 && freePageMm >= 40) {
        const art = pickArtForSlot();
        slots.push({
          id: makeId('slot'),
          pageIdx: pIdx,
          location: 'content',
          position: 'below',
          artId: art.id,
          artTitle: art.title || '',
          heightMm: Math.max(36, Math.min(56, Math.floor(freePageMm - 12))),
          hint: makeHint(art)
        });
      }
    });

    return slots;
  }

  function injectPhotoSuggestionSlotsIntoPreview() {
    elPreviewStage.querySelectorAll('.sgz-photo-slot').forEach(n => n.remove());
    if (!suggestedPhotoSlots.length) return;
    const pageEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));

    const validSlots = [];
    for (const slot of suggestedPhotoSlots) {
      const pageEl = pageEls[slot.pageIdx];
      if (!pageEl) continue;
      const content = pageEl.querySelector('.sgz-page-content');
      if (!content) continue;
      // Verberg het voorstel als de pagina intussen zelf al vol is of overloopt
      if (pageEl.scrollHeight > pageEl.clientHeight + 2 || content.scrollHeight > content.clientHeight + 2) continue;

      const el = document.createElement('div');
      el.className = 'sgz-photo-slot';
      el.dataset.slotId = slot.id;
      el.style.height = `${slot.heightMm}mm`;
      el.title = 'Klik om hier direct een foto te uploaden';
      el.innerHTML = `
        <button class="sgz-photo-slot-dismiss" type="button" data-slot-dismiss="${escHtml(slot.id)}" title="Verberg voorstel">✕</button>
        <span class="sgz-photo-slot-plus">+</span>
        <div class="sgz-photo-slot-title">Hier past nog een foto</div>
        <div class="sgz-photo-slot-sub">${escHtml(slot.hint)}</div>
      `;

      let parent = null;
      let beforeNode = null;
      if (slot.location === 'strip') {
        parent = pageEl.querySelector('.sgz-strip-body');
      } else if (slot.location === 'report_main') {
        parent = pageEl.querySelector('.sgz-report-main');
      } else if (slot.location === 'front_main') {
        parent = pageEl.querySelector('.sgz-front-main');
      } else {
        parent = content;
        beforeNode = content.querySelector('.sgz-colophon-wrap');
      }
      if (!parent) continue;

      if (beforeNode) parent.insertBefore(el, beforeNode);
      else parent.appendChild(el);

      // Veiligheidscheck: als het voorstelvak zelf overloop veroorzaakt, maak hem iets lager of laat hem weg
      if (pageEl.scrollHeight > pageEl.clientHeight + 2 || content.scrollHeight > content.clientHeight + 2) {
        const smaller = Math.max(28, slot.heightMm - 10);
        el.style.height = `${smaller}mm`;
        if (pageEl.scrollHeight > pageEl.clientHeight + 2 || content.scrollHeight > content.clientHeight + 2) {
          el.remove();
          continue;
        }
        slot.heightMm = smaller;
      }
      validSlots.push(slot);
    }
    suggestedPhotoSlots = validSlots;
  }

  function autoFitArticlePhotosOnLivePreview(artId, newPhotoIds = []) {
    // Past nieuw toegevoegde foto's slim aan zodat ze direct passen in open ruimte onder tekst of in de fotostrook (0 overloop!)
    const art = state.articles.find(a => a.id === artId);
    if (!art || !art.photos?.length) return false;

    const getPageState = () => {
      elPreviewStage.innerHTML = buildAllPagesHtml();
      applyZoom();
      const pageEl = Array.from(elPreviewStage.querySelectorAll('.sgz-page'))
        .find(pg => (pg.dataset.artIds || '').split(',').includes(artId));
      if (!pageEl) return { overPx: 0, pageEl: null, pageArts: [] };
      const content = pageEl.querySelector('.sgz-page-content');
      const overPx = content ? Math.max(0, pageEl.scrollHeight - pageEl.clientHeight, content.scrollHeight - content.clientHeight) : 0;
      const ids = (pageEl.dataset.artIds || '').split(',').filter(Boolean);
      const pageArts = ids.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
      return { overPx, pageEl, content, pageArts };
    };

    const newPhotos = newPhotoIds.length
      ? art.photos.filter(p => newPhotoIds.includes(p.id))
      : [art.photos[art.photos.length - 1]];

    let st = getPageState();
    let adjusted = false;

    // 1. Op een fotostrook-pagina waar de rechter zijbalk voller is dan de tekstkolom links:
    //    plaats een 'auto' foto liever direct ONDER de tekst waar volop ruimte is!
    if (st.content) {
      const repMain = st.content.querySelector('.sgz-report-main');
      const stripBody = st.content.querySelector('.sgz-strip-body');
      if (repMain && stripBody) {
        const leftH = Array.from(repMain.children).reduce((s, c) => s + c.offsetHeight, 0);
        const rightH = Array.from(stripBody.children).reduce((s, c) => s + c.offsetHeight + 8, 0);
        const autoNew = newPhotos.filter(p => !p.position || p.position === 'auto');
        if (autoNew.length > 0 && (st.overPx > 1 || rightH > leftH + 45)) {
          const prevSnap = autoNew.map(p => ({ p, pos: p.position }));
          autoNew.forEach(p => { p.position = 'below'; });
          const nextSt = getPageState();
          if (nextSt.overPx <= st.overPx) {
            st = nextSt;
            adjusted = true;
          } else {
            prevSnap.forEach(({ p, pos }) => { p.position = pos; });
            st = getPageState();
          }
        }
      }
    }

    // 2. Loopt de pagina nog iets over? Schaal eerst de nieuwe foto('s) voorzichtig bij (tot min 28mm) zodat hij strak onder de tekst past!
    for (let step = 0; step < 6 && st.overPx > 1; step++) {
      const shrinkNew = newPhotos.filter(p => canCropPhoto(p) && ((p.heightMm || 48) > 28 || ['wide', 'square', 'circle'].includes(p.cutout)));
      if (!shrinkNew.length) break;
      shrinkNew.forEach(p => {
        if (['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
        p.heightMm = Math.max(28, (p.heightMm || 48) - 4);
      });
      adjusted = true;
      st = getPageState();
    }

    // 3. Nog steeds overloop omdat eerdere foto's op dezelfde pagina erg hoog stonden? Maak die ook iets compacter (tot min 32mm).
    for (let step = 0; step < 6 && st.overPx > 1; step++) {
      const shrinkAll = st.pageArts.flatMap(a => a.photos || []).filter(p => canCropPhoto(p) && (p.heightMm || 48) > 32);
      if (!shrinkAll.length) break;
      shrinkAll.forEach(p => { p.heightMm = Math.max(32, (p.heightMm || 48) - 4); });
      adjusted = true;
      st = getPageState();
    }

    return adjusted;
  }

  async function handleSlotPhotoUpload(file) {
    if (!file || !activeSlotUpload) return;
    const slot = activeSlotUpload;
    activeSlotUpload = null;
    const art = state.articles.find(a => a.id === slot.artId);
    if (!art) return;

    showToast('Foto verwerken en plaatsen...');
    try {
      const res = await compressImageFile(file, 1400, 0.88);
      const newPh = {
        id: makeId('ph'),
        dataUrl: res.dataUrl,
        origName: file.name || '',
        aspect: res.aspect || 'wide',
        position: slot.position || 'auto',
        cutout: 'rounded',
        caption: '',
        _capVariant: 0,
        heightMm: slot.heightMm || 46,
        cropBiasY: 0.45,
        fit: 'cover'
      };
      newPh.caption = generateOfflinePhotoCaption(art, newPh, (art.photos || []).length);
      if (!art.photos) art.photos = [];
      art.photos.push(newPh);
      const photoIdx = art.photos.length - 1;
      art.updatedAt = new Date().toISOString();

      // Pas de nieuwe foto automatisch strak passend in op deze pagina
      autoFitArticlePhotosOnLivePreview(art.id, [newPh.id]);

      // Verwijder het gebruikte grijze voorstelvak en werk evt. het AI-voorstelvenster bij
      suggestedPhotoSlots = suggestedPhotoSlots.filter(s => s.id !== slot.id);
      const matchedSugg = layoutSuggestions.find(s =>
        (activeSuggestionPhotoId && s.id === activeSuggestionPhotoId)
        || (s.type === 'photo' && (s.slotId === slot.id || s.artId === art.id))
      );
      activeSuggestionPhotoId = null;
      if (matchedSugg) {
        matchedSugg.applied = true;
        matchedSugg.resultNote = 'Foto geplaatst op de pagina';
        matchedSugg.undoSnap = { artId: art.id, addedPhotoId: newPh.id, slotBackup: { ...slot } };
      }

      selectedArticleId = art.id;
      saveState();
      renderArticleList();
      renderSelectedArticleForm();
      renderPreview();
      renderAiSuggestionsWindow();
      requestAnimationFrame(() => scrollPreviewToArticle(art.id, true));

      showToast(`Foto geplaatst bij "${art.title}"! Je kunt het bijschrift en de uitsnede links nog aanpassen.`);

      if (aiGeminiKey) {
        regeneratePhotoCaption(photoIdx, { silent: true, geminiOnly: true, onlyIfUnchanged: true });
      }
    } catch (err) {
      console.error(err);
      showToast('Kon deze foto niet verwerken.');
    }
  }

  // ============================================================================
  // 💡 BEGELEID AI-VOORSTELVENSTER NA SLIM INDELEN (KORTER / LANGER / FOTO)
  // ============================================================================
  function countWords(str) {
    return String(str || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function offlineLengthenTextVisibly(art, prevBody) {
    const base = String(prevBody || '').trim();
    const baseWords = countWords(base);
    const cands = getFillCandidates(art);
    const fallbackPool = [
      ...cands,
      `Ben je er de volgende keer ook graag bij of heb je vragen over dit onderwerp? Spreek het bestuur of een van de leden gerust even aan tijdens de komende clubavond of rijdag.`,
      `De gezellige sfeer langs het spoor en het onderling uitwisselen van tips en bouwverhalen maken dit soort bijeenkomsten elke keer weer de moeite waard voor jong en oud.`,
      `Meer foto's, details en het laatste verenigingsnieuws van **Stoomgroep Zuid** zijn zoals altijd terug te vinden op [${state.club.websiteLabel || 'www.stoomgroepzuid.nl'} →](${state.club.websiteUrl || 'https://www.stoomgroepzuid.nl'}).`
    ];
    const lowerBase = base.toLowerCase();
    for (const para of fallbackPool) {
      const probe = para.replace(/[*[\]()]/g, '').slice(0, 36).toLowerCase();
      if (lowerBase.includes(probe)) continue;
      // Probeer eerst de volledige alinea
      const tryFull = base ? `${base}\n\n${para}` : para;
      art.body = tryFull;
      renderAndMeasureSync();
      if (articlePageMetrics[art.id] && !articlePageMetrics[art.id].overflow && countWords(tryFull) > baseWords) {
        return tryFull;
      }
      // Past een hele alinea nét niet? Probeer dan alleen de eerste zin!
      const firstSent = (para.match(/^[^.!?]+[.!?]/) || [''])[0].trim();
      if (firstSent && firstSent.length < para.length - 8) {
        const tryShort = base ? `${base} ${firstSent}` : firstSent;
        art.body = tryShort;
        renderAndMeasureSync();
        if (articlePageMetrics[art.id] && !articlePageMetrics[art.id].overflow && countWords(tryShort) > baseWords) {
          return tryShort;
        }
      }
    }
    // Laatste veilige uitbreiding (korte 1-zins aanvulling) — NOOIT korter dan base!
    const shortAdd = 'Alle leden zijn van harte welkom om aan te sluiten of mee te denken tijdens de komende bijeenkomst.';
    if (!lowerBase.includes('van harte welkom om aan te sluiten')) {
      const tryTiny = base ? `${base} ${shortAdd}` : shortAdd;
      art.body = tryTiny;
      renderAndMeasureSync();
      if (!articlePageMetrics[art.id]?.overflow) return tryTiny;
    }
    art.body = base;
    return base;
  }

  function offlineShortenTextVisibly(prevBody) {
    const base = String(prevBody || '').trim();
    const baseWords = countWords(base);
    if (baseWords <= 14) return base;
    const targetWords = Math.max(12, Math.round(baseWords * 0.80));
    let cur = shortenDutchProse(base);

    // Zorg dat er daadwerkelijk zichtbaar wordt ingekort (richting ~15-22% korter), zonder links of kernfeiten weg te gooien
    for (let step = 0; step < 3 && countWords(cur) > targetWords; step++) {
      const paras = cur.split(/\n\n+/).filter(Boolean);
      let trimmedOne = false;
      for (let p = paras.length - 1; p >= 0; p--) {
        const sents = paras[p].match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [];
        if (sents.length >= 2) {
          // Kies liever een zin zonder URL/link om te schrappen
          let dropIdx = -1;
          for (let s = sents.length - 1; s >= 1; s--) {
            if (!/https?:\/\/|www\.|\[[^\]]+\]\(/.test(sents[s])) {
              dropIdx = s;
              break;
            }
          }
          if (dropIdx >= 1) {
            sents.splice(dropIdx, 1);
            paras[p] = sents.join('').trim();
            cur = paras.join('\n\n').trim();
            trimmedOne = true;
            break;
          }
        }
      }
      if (!trimmedOne) break;
    }
    return (countWords(cur) < baseWords) ? cur : base;
  }

  async function callGeminiSmallAdjust(art, direction, pageInfo, strictRetryNote = '') {
    const curWords = countWords(art.body);
    const isShorten = direction === 'shorten';
    const targetShort = Math.max(18, Math.round(curWords * 0.78));
    const targetLongMin = curWords + 28;
    const targetLongMax = curWords + 55;
    const targetNote = isShorten
      ? `DOEL: Kort de tekst DUIDELIJK in van ${curWords} naar circa ${targetShort} woorden (minimaal 15% korter; het resultaat MOET strikt minder woorden hebben dan ${curWords} woorden!).`
      : `DOEL: Maak de tekst DUIDELIJK LANGER! BEHOUD de volledige bestaande tekst en breid deze natuurlijk uit met 2 à 3 warme zinnen (totaal tussen ${targetLongMin} en ${targetLongMax} woorden). HET RESULTAAT MAG ABSOLUUT NIET KORTER ZIJN DAN ${curWords} WOORDEN!`;

    const prompt = [
      'Je bent eindredacteur van S.G.Z. Nieuws (clubblad van modelstoomvereniging N.V.M. Stoomgroep Zuid).',
      'Schrijf in warm, toegankelijk, hedendaags Nederlands.',
      targetNote,
      strictRetryNote || '',
      'REGELS:',
      '- Behoud ALLE feiten, namen, data, tijden, locaties en markdown-links ([tekst](url)).',
      '- Verzin GEEN valse feiten, namen of data.',
      '- Geef UITSLUITEND de nieuwe artikeltekst terug (géén titel, géén toelichting, géén aanhalingstekens).',
      '',
      `Titel: ${art.title || '(zonder titel)'}`,
      `Categorie: ${art.category || 'Clubnieuws'}`,
      `Huidig aantal woorden: ${curWords}`,
      'Huidige tekst:',
      art.body || ''
    ].filter(Boolean).join('\n');

    const { text } = await fetchGeminiGenerate([{ text: prompt }], 0.45);
    return text.trim();
  }

  function buildLayoutSuggestions(aiPlanSuggestions = []) {
    const suggestions = [];
    const usedKey = new Set();
    const aiReasonByArtAction = new Map();
    for (const s of (aiPlanSuggestions || [])) {
      if (s && s.artId && s.action && s.reason) {
        aiReasonByArtAction.set(`${s.artId}:${s.action}`, String(s.reason).trim());
      }
    }

    const pageEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));
    const pagesModel = buildPagesModel();

    // 1. Fotovoorstellen (direct gekoppeld aan de grijze '+' vakken op lege plekken)
    suggestedPhotoSlots.slice(0, 2).forEach((slot) => {
      const key = `photo:${slot.artId}`;
      if (usedKey.has(key)) return;
      usedKey.add(key);
      const aiReason = aiReasonByArtAction.get(`${slot.artId}:photo`);
      suggestions.push({
        id: makeId('sugg'),
        type: 'photo',
        pageNum: slot.pageIdx + 1,
        artId: slot.artId,
        artTitle: slot.artTitle || 'Artikel',
        slotId: slot.id,
        title: `Foto toevoegen bij "${slot.artTitle || 'dit artikel'}"`,
        desc: aiReason || `Op pagina ${slot.pageIdx + 1} is nog mooie ruimte vrij. Als je hier een foto toevoegt, oogt de pagina veel completer.`,
        btnLabel: '📷 Upload foto',
        applied: false,
        resultNote: '',
        undoSnap: null
      });
    });

    // 2. Analyseer elke echte A4-pagina voor tekst-langer & tekst-korter kansen
    const lengthenCands = [];
    const shortenCands = [];

    pageEls.forEach((el, pIdx) => {
      if (el.dataset.locked === '1') return; // Vergrendelde pagina's overslaan in voorstellen
      const pageNum = pIdx + 1;
      const content = el.querySelector('.sgz-page-content');
      const footer = el.querySelector('.sgz-page-footer');
      if (!content || !footer) return;
      const pxPerMm = Math.max(2.5, el.offsetHeight / 297);
      const isOver = el.scrollHeight > el.clientHeight + 2 || content.scrollHeight > content.clientHeight + 2;

      const cs = getComputedStyle(content);
      const gapPx = parseFloat(cs.rowGap || cs.gap) || 0;
      const kids = Array.from(content.children).filter(c => !c.classList.contains('sgz-photo-slot'));
      let kidsH = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      kids.forEach((ch, idx) => { kidsH += ch.offsetHeight + (idx > 0 ? gapPx : 0); });
      const usedPct = Math.round(((content.offsetTop + kidsH) / Math.max(1, footer.offsetTop)) * 100);

      const artIds = (el.dataset.artIds || '').split(',').filter(Boolean);
      const pageArts = artIds.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
      if (!pageArts.length) return;

      // Check ook de linker tekstkolom op pagina's met fotostrook of voorpagina-agenda!
      let leftFreeMm = 0;
      const repGrid = content.querySelector('.sgz-report-grid');
      const repMain = content.querySelector('.sgz-report-main');
      if (repGrid && repMain) {
        const leftKids = Array.from(repMain.children).filter(c => !c.classList.contains('sgz-photo-slot'));
        const leftGap = parseFloat(getComputedStyle(repMain).rowGap || getComputedStyle(repMain).gap) || 8;
        const leftH = leftKids.reduce((s, c, i) => s + c.offsetHeight + (i > 0 ? leftGap : 0), 0);
        leftFreeMm = Math.max(0, (repGrid.offsetHeight - leftH) / pxPerMm);
      } else if (pIdx === 0) {
        const fg = content.querySelector('.sgz-front-grid');
        const fm = content.querySelector('.sgz-front-main');
        if (fg && fm) {
          const fmKids = Array.from(fm.children).filter(c => !c.classList.contains('sgz-photo-slot'));
          const fmH = fmKids.reduce((s, c) => s + c.offsetHeight + 8, 0);
          leftFreeMm = Math.max(0, (fg.offsetHeight - fmH) / pxPerMm);
        }
      }
      const pageFreeMm = Math.max(0, ((footer.offsetTop - content.offsetTop) - kidsH) / pxPerMm);
      const roomMm = Math.max(leftFreeMm, pageFreeMm);

      // Kandidaat voor "iets langer maken"
      if (!isOver && (usedPct < 89 || leftFreeMm >= 20)) {
        const bestShortArt = [...pageArts]
          .filter(a => (a.body || '').trim().split(/\s+/).filter(Boolean).length < 220)
          .sort((a, b) => (a.body || '').length - (b.body || '').length)[0] || pageArts[pageArts.length - 1];
        if (bestShortArt) {
          const score = (100 - usedPct) + leftFreeMm * 1.4;
          lengthenCands.push({ art: bestShortArt, pageNum, usedPct, roomMm: Math.round(roomMm), leftFreeMm: Math.round(leftFreeMm), score });
        }
      }

      // Kandidaat voor "iets korter maken" (overloop, verborgen foto's, of heel krappe pagina >= 93%)
      const hasHiddenPhoto = pageArts.some(a => (a.photos || []).some(p => layoutWarnings.hiddenPhotoIds.has(p.id)));
      if (isOver || hasHiddenPhoto || usedPct >= 93) {
        const bestLongArt = [...pageArts]
          .filter(a => (a.body || '').trim().split(/\s+/).filter(Boolean).length >= 55)
          .sort((a, b) => (b.body || '').length - (a.body || '').length)[0];
        if (bestLongArt) {
          const score = (isOver ? 500 : 0) + (hasHiddenPhoto ? 300 : 0) + usedPct;
          shortenCands.push({ art: bestLongArt, pageNum, usedPct, isOver, hasHiddenPhoto, score });
        }
      }
    });

    // Voeg tot 2 beste "iets langer maken" voorstellen toe
    lengthenCands.sort((a, b) => b.score - a.score);
    for (const c of lengthenCands) {
      if (suggestions.filter(s => s.type === 'lengthen').length >= 2) break;
      const key = `lengthen:${c.art.id}`;
      if (usedKey.has(key)) continue;
      usedKey.add(key);
      const aiReason = aiReasonByArtAction.get(`${c.art.id}:lengthen`);
      const detail = c.leftFreeMm >= 20
        ? `De tekstkolom op pagina ${c.pageNum} houdt onderaan nog ca. ${c.leftFreeMm} mm witruimte over naast de foto's. Als je "${c.art.title}" een klein beetje langer maakt, sluiten tekst en foto's mooi op elkaar aan.`
        : `Pagina ${c.pageNum} is nu ${c.usedPct}% gevuld. Als je "${c.art.title}" een klein beetje langer maakt, oogt de pagina nog evenwichtiger.`;
      suggestions.push({
        id: makeId('sugg'),
        type: 'lengthen',
        pageNum: c.pageNum,
        artId: c.art.id,
        artTitle: c.art.title || 'Artikel',
        title: `"${c.art.title}" iets langer maken`,
        desc: aiReason || detail,
        btnLabel: '✨ Maak iets langer met AI',
        applied: false,
        resultNote: '',
        undoSnap: null
      });
    }

    // Voeg beste "iets korter maken" of "samen op 1 pagina" voorstel toe
    shortenCands.sort((a, b) => b.score - a.score);
    if (shortenCands.length) {
      const top = shortenCands[0];
      const aiReason = aiReasonByArtAction.get(`${top.art.id}:shorten`);
      const detail = top.isOver || top.hasHiddenPhoto
        ? `Pagina ${top.pageNum} zit erg vol. Als je "${top.art.title}" een klein beetje korter maakt, past alles ruimer op de pagina.`
        : `Pagina ${top.pageNum} is al ${top.usedPct}% vol. Als je "${top.art.title}" een klein beetje inkort, krijgt de pagina net wat meer ademruimte.`;
      suggestions.push({
        id: makeId('sugg'),
        type: 'shorten',
        pageNum: top.pageNum,
        artId: top.art.id,
        artTitle: top.art.title || 'Artikel',
        title: `"${top.art.title}" iets korter maken`,
        desc: aiReason || detail,
        btnLabel: '✂️ Maak iets korter met AI',
        applied: false,
        resultNote: '',
        undoSnap: null
      });
    }

    // Check of twee aangrenzende binnenpagina's samen op 1 A4 kunnen door iets in te korten
    if (pagesModel.length >= 3) {
      let mergeCand = null;
      for (let i = 1; i < pagesModel.length - 1; i++) {
        const combined = [...(pagesModel[i].articles || []), ...(pagesModel[i + 1].articles || [])];
        if (!combined.length) continue;
        const stripPhotos = combined.flatMap(a => a.photos || []).filter(p => !isInlinePhoto(p)).length;
        if (stripPhotos > 4) continue;
        const hdr = makeInnerPageTitle(combined);
        const testPg = {
          type: 'inner',
          layout: calcInnerPageLayout(combined),
          sectionTitle: hdr.sectionTitle,
          kicker: hdr.kicker,
          tocTitle: hdr.tocTitle,
          articles: combined,
          includeColophon: !!pagesModel[i + 1].includeColophon
        };
        const m = measureSinglePageDom(testPg, i + 1, pagesModel.length - 1, []);
        if (m.overflowPx <= 280 && (!mergeCand || m.overflowPx < mergeCand.overflowPx)) {
          mergeCand = { pageNumA: i + 1, pageNumB: i + 2, firstArt: combined[0], overflowPx: m.overflowPx };
        }
      }
      if (mergeCand) {
        suggestions.push({
          id: makeId('sugg'),
          type: 'shorten_merge',
          pageNum: mergeCand.pageNumA,
          pageRangeLabel: `Pagina ${mergeCand.pageNumA} + ${mergeCand.pageNumB}`,
          artId: mergeCand.firstArt?.id || '',
          artTitle: `Pagina ${mergeCand.pageNumA} & ${mergeCand.pageNumB}`,
          title: `Pagina ${mergeCand.pageNumA} & ${mergeCand.pageNumB} samenvoegen`,
          desc: `Als je de teksten op pagina ${mergeCand.pageNumA} en ${mergeCand.pageNumB} met AI iets inkort, passen ze samen op één A4-pagina (1 pagina minder!).`,
          btnLabel: '✂️ Kort in & voeg samen met AI',
          applied: false,
          resultNote: '',
          undoSnap: null
        });
      }
    }

    return suggestions.slice(0, 5);
  }

  function updateAiSuggestionsBadge() {
    const pill = $('btnOpenAiSuggestions');
    if (!pill) return;
    if (!layoutSuggestions.length) {
      pill.style.display = 'none';
      return;
    }
    const openCount = layoutSuggestions.filter(s => !s.applied).length;
    pill.style.display = 'inline-flex';
    pill.textContent = openCount > 0 ? `💡 Voorstellen (${openCount})` : '💡 Voorstellen ✓';
  }

  function renderAiSuggestionsWindow() {
    const win = $('aiSuggestionsWin');
    const list = $('aiSuggestionsList');
    const intro = $('aiSuggestionsIntro');
    const btnAll = $('btnApplyAllAiSugg');
    const btnReset = $('btnResetAiWin');
    if (!win || !list) return;

    updateAiSuggestionsBadge();

    if (intro) {
      const modeHint = aiGeminiKey
        ? 'Gemini AI is actief'
        : 'Offline slimme modus (stel evt. gratis Gemini AI in bij 4. Word & AI)';
      intro.innerHTML = layoutSuggestionsIntroHtml
        || `<strong>Slim ingedeeld!</strong> Kies hieronder wat je wilt aanpassen. <span style="opacity:0.85;">(${modeHint})</span>`;
    }

    if (!layoutSuggestions.length) {
      list.innerHTML = '<div class="sgz-ai-win-empty">Alle pagina\'s zijn al prachtig in balans — er zijn op dit moment geen extra aanpassingen nodig!</div>';
    } else {
      list.innerHTML = layoutSuggestions.map(s => {
        const tagClass = s.type === 'photo' ? 'tag-photo' : (s.type === 'lengthen' ? 'tag-lengthen' : 'tag-shorten');
        const tagLabel = s.type === 'photo'
          ? '📷 Foto'
          : (s.type === 'lengthen' ? '✨ Tekst langer' : '✂️ Tekst korter');
        const pgLbl = s.pageRangeLabel || `Pagina ${s.pageNum}`;
        const btnClass = s.type === 'photo' ? 'ai-sugg-btn btn-photo-sugg' : 'ai-sugg-btn';

        const actionHtml = s.applied
          ? `<span class="ai-sugg-done">✓ ${escHtml(s.resultNote || 'Toegepast')}</span>
             ${s.undoSnap ? `<button class="ai-sugg-undo" type="button" data-sugg-undo="${escHtml(s.id)}">↶ Ongedaan</button>` : ''}`
          : `<button class="${btnClass}" type="button" data-sugg-run="${escHtml(s.id)}">${escHtml(s.btnLabel)}</button>`;

        return `
          <div class="ai-sugg-card${s.applied ? ' applied' : ''}" data-sugg-card="${escHtml(s.id)}">
            <div class="ai-sugg-top">
              <span class="ai-sugg-tag ${tagClass}">${tagLabel}</span>
              <span class="ai-sugg-page">${escHtml(pgLbl)}</span>
            </div>
            <div class="ai-sugg-title">${escHtml(s.title)}</div>
            <div class="ai-sugg-desc">${escHtml(s.desc)}</div>
            <div class="ai-sugg-actions">${actionHtml}</div>
          </div>
        `;
      }).join('');
    }

    const pendingTextCount = layoutSuggestions.filter(s => !s.applied && (s.type === 'lengthen' || s.type === 'shorten')).length;
    if (btnAll) {
      btnAll.style.display = pendingTextCount > 0 ? 'inline-flex' : 'none';
      btnAll.textContent = pendingTextCount === 1
        ? '✨ Pas tekstvoorstel toe'
        : `✨ Pas ${pendingTextCount} tekstvoorstellen toe`;
    }
    if (btnReset) {
      btnReset.style.display = compactPageUndoSnap ? 'inline-flex' : 'none';
    }
  }

  function openAiSuggestionsWindow() {
    const win = $('aiSuggestionsWin');
    if (!win) return;
    renderAiSuggestionsWindow();
    win.hidden = false;
    requestAnimationFrame(() => applyZoom());
  }

  function closeAiSuggestionsWindow() {
    const win = $('aiSuggestionsWin');
    if (win) win.hidden = true;
    updateAiSuggestionsBadge();
    requestAnimationFrame(() => applyZoom());
  }

  async function executeLayoutSuggestion(suggId) {
    const sugg = layoutSuggestions.find(s => s.id === suggId);
    if (!sugg || sugg.applied) return;

    if (sugg.type === 'photo') {
      const slot = suggestedPhotoSlots.find(x => x.id === sugg.slotId)
        || suggestedPhotoSlots.find(x => x.artId === sugg.artId)
        || { id: sugg.slotId || makeId('slot'), pageIdx: Math.max(0, (sugg.pageNum || 1) - 1), location: 'content', position: 'auto', artId: sugg.artId, artTitle: sugg.artTitle, heightMm: 46, hint: '' };
      activeSlotUpload = slot;
      activeSuggestionPhotoId = sugg.id;
      if (sugg.artId) scrollPreviewToArticle(sugg.artId, true);
      const inp = $('slotPhotoInput');
      if (inp) { inp.value = ''; inp.click(); }
      return;
    }

    if (sugg.type === 'shorten_merge') {
      const beforeP = buildPagesModel().length;
      await compactOnePageWithAi();
      const afterP = buildPagesModel().length;
      if (afterP < beforeP) {
        sugg.applied = true;
        sugg.resultNote = `Samengevoegd (${beforeP} → ${afterP} pagina's)`;
        renderAiSuggestionsWindow();
      }
      return;
    }

    if (aiBusy) return;
    const art = state.articles.find(a => a.id === sugg.artId);
    if (!art) return;

    const btn = document.querySelector(`[data-sugg-run="${CSS.escape(sugg.id)}"]`);
    if (btn) {
      btn.disabled = true;
      btn.textContent = aiGeminiKey ? '✨ AI past aan...' : '✨ Bezig...';
    }

    aiBusy = true;
    const prevBody = art.body || '';
    const beforeWords = countWords(prevBody);
    let usedGemini = false;

    try {
      if (aiGeminiKey) {
        try {
          let aiText = await callGeminiSmallAdjust(art, sugg.type, { pageNum: sugg.pageNum });
          let aiW = countWords(aiText);

          // Strikte richting-bewaking: "langer" mag NOOIT korter worden, en "korter" mag NOOIT langer worden!
          if (sugg.type === 'lengthen' && aiW <= beforeWords + 5) {
            aiText = await callGeminiSmallAdjust(
              art,
              'lengthen',
              { pageNum: sugg.pageNum },
              `LET OP: Je vorige poging had maar ${aiW} woorden (niet langer dan de ${beforeWords} woorden van het origineel). Voeg echt 30 tot 50 woorden toe zonder bestaande zinnen te schrappen!`
            );
            aiW = countWords(aiText);
          } else if (sugg.type === 'shorten' && aiW >= beforeWords - 3) {
            aiText = await callGeminiSmallAdjust(
              art,
              'shorten',
              { pageNum: sugg.pageNum },
              `LET OP: Je vorige poging had nog ${aiW} woorden (origineel: ${beforeWords}). Kort echt zichtbaar in tot maximaal ${Math.max(16, Math.round(beforeWords * 0.80))} woorden!`
            );
            aiW = countWords(aiText);
          }

          const validDir = (sugg.type === 'lengthen' && aiW > beforeWords)
            || (sugg.type === 'shorten' && aiW < beforeWords);

          if (aiText && validDir) {
            art.body = aiText;
            usedGemini = true;
          }
        } catch (err) {
          console.warn('Gemini kleine aanpassing fallback naar offline:', err);
        }
      }

      if (!usedGemini) {
        if (sugg.type === 'lengthen') {
          art.body = offlineLengthenTextVisibly(art, prevBody);
        } else if (sugg.type === 'shorten') {
          art.body = offlineShortenTextVisibly(prevBody);
        }
      } else {
        // Controleer dat een Gemini-uitbreiding nul overloop geeft, maar snoei NOOIT terug onder beforeWords!
        renderAndMeasureSync();
        const m = articlePageMetrics[art.id];
        if (sugg.type === 'lengthen' && m && m.overflow) {
          const sents = (art.body || '').match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [];
          let fixedWithoutShrinking = false;
          while (sents.length > 2) {
            sents.pop();
            const candidate = sents.join('').trim();
            if (countWords(candidate) <= beforeWords) break;
            art.body = candidate;
            renderAndMeasureSync();
            if (!articlePageMetrics[art.id]?.overflow) {
              fixedWithoutShrinking = true;
              break;
            }
          }
          if (!fixedWithoutShrinking) {
            // Val veilig terug op subtiele 1-zins uitbreiding zodat het gegarandeerd LANGER én zonder overloop blijft!
            art.body = offlineLengthenTextVisibly(art, prevBody);
          }
        }
      }

      // Ultieme veiligheidscheck op richting
      if (sugg.type === 'lengthen' && countWords(art.body) < beforeWords) {
        art.body = prevBody;
      } else if (sugg.type === 'shorten' && countWords(art.body) > beforeWords) {
        art.body = offlineShortenTextVisibly(prevBody);
      }

      const afterWords = countWords(art.body);
      const diff = afterWords - beforeWords;
      art.updatedAt = new Date().toISOString();
      sugg.undoSnap = { artId: art.id, body: prevBody };
      sugg.applied = true;
      const via = usedGemini ? 'Gemini AI' : 'slimme teksthulp';
      sugg.resultNote = diff === 0
        ? (sugg.type === 'lengthen' ? 'Pagina zit al strak vol (niet ingekort)' : `Tekst opgeschoond (${via})`)
        : `${diff > 0 ? `+${diff}` : diff} woorden (${via})`;

      selectedArticleId = art.id;
      saveState();
      renderArticleList();
      renderSelectedArticleForm();
      renderPreview();
      renderAiSuggestionsWindow();
      requestAnimationFrame(() => scrollPreviewToArticle(art.id, true));
      showToast(`"${art.title}" bijgewerkt (${sugg.resultNote})!`);
    } finally {
      aiBusy = false;
    }
  }

  function undoLayoutSuggestion(suggId) {
    const sugg = layoutSuggestions.find(s => s.id === suggId);
    if (!sugg || !sugg.undoSnap) return;
    const art = state.articles.find(a => a.id === sugg.undoSnap.artId);
    if (art) {
      if (sugg.undoSnap.addedPhotoId) {
        art.photos = (art.photos || []).filter(p => p.id !== sugg.undoSnap.addedPhotoId);
        if (sugg.undoSnap.slotBackup && !suggestedPhotoSlots.some(x => x.id === sugg.undoSnap.slotBackup.id)) {
          suggestedPhotoSlots.push(sugg.undoSnap.slotBackup);
        }
      } else if (typeof sugg.undoSnap.body === 'string') {
        art.body = sugg.undoSnap.body;
      }
      art.updatedAt = new Date().toISOString();
    }
    sugg.applied = false;
    sugg.resultNote = '';
    sugg.undoSnap = null;
    saveState();
    renderArticleList();
    renderSelectedArticleForm();
    renderPreview();
    renderAiSuggestionsWindow();
    showToast('Voorstel ongedaan gemaakt!');
  }

  async function applyAllTextSuggestions() {
    const pending = layoutSuggestions.filter(s => !s.applied && (s.type === 'lengthen' || s.type === 'shorten'));
    if (!pending.length || aiBusy) return;
    const btnAll = $('btnApplyAllAiSugg');
    if (btnAll) { btnAll.disabled = true; btnAll.textContent = '✨ Bezig met toepassen...'; }
    try {
      for (const s of pending) {
        await executeLayoutSuggestion(s.id);
      }
    } finally {
      if (btnAll) btnAll.disabled = false;
      renderAiSuggestionsWindow();
    }
  }

  function packInnerBinsFromClones(innerClones, strategy) {
    let orderedInner = [...innerClones];
    if (strategy === 'grouped') {
      const origIdx = new Map(innerClones.map((a, i) => [a.id, i]));
      orderedInner.sort((a, b) => {
        const pa = (a.photos || []).filter(p => !isInlinePhoto(p)).length;
        const pb = (b.photos || []).filter(p => !isInlinePhoto(p)).length;
        const bigA = (pa >= 3 || analyzeArticle(a).chars >= 1100) ? 2 : (pa >= 1 ? 1 : 0);
        const bigB = (pb >= 3 || analyzeArticle(b).chars >= 1100) ? 2 : (pb >= 1 ? 1 : 0);
        if (bigA !== bigB) return bigB - bigA;
        return origIdx.get(a.id) - origIdx.get(b.id);
      });
    }

    const innerBins = [];
    for (const art of orderedInner) {
      art.placement = 'auto';
      art.newPage = false;
      art.noFrontBottom = true;
      delete art.autoPageGroup;
      const artSoloLayout = pickAutoInnerLayout(art);
      const artStripPhotos = (art.photos || []).filter(p => !isInlinePhoto(p)).length;
      let bestBinIdx = -1;
      let bestBinScore = -Infinity;
      let bestNudgedHeights = null;

      if (artSoloLayout !== 'page_photogrid') {
        const startIdx = (strategy === 'order') ? Math.max(0, innerBins.length - 1) : 0;
        for (let bIdx = startIdx; bIdx < innerBins.length; bIdx++) {
          const bin = innerBins[bIdx];
          if (bin.layout === 'page_photogrid') continue;
          const candArts = bin.articles.concat([art]);
          const totalStripPhotos = candArts.reduce((s, x) => s + (x.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
          if (totalStripPhotos > 4) continue;
          const existingStripPhotos = bin.articles.reduce((s, x) => s + (x.photos || []).filter(p => !isInlinePhoto(p)).length, 0);
          if (existingStripPhotos >= 4) continue;

          const candLayout = calcInnerPageLayout(candArts);
          const hdr = makeInnerPageTitle(candArts);
          const testPg = {
            type: 'inner',
            layout: candLayout,
            sectionTitle: hdr.sectionTitle,
            kicker: hdr.kicker,
            tocTitle: hdr.tocTitle,
            articles: candArts,
            includeColophon: false
          };
          let m = measureSinglePageDom(testPg, bIdx + 2, innerBins.length + 2, []);
          let nudged = null;

          if (!m.fits && m.overflowPx <= 95) {
            const cropPhotos = candArts.flatMap(x => x.photos || []).filter(canCropPhoto);
            if (cropPhotos.length > 0) {
              const saved = cropPhotos.map(p => ({ h: p.heightMm || 48, c: p.cutout || 'rounded' }));
              for (const step of [6, 12, 18]) {
                cropPhotos.forEach((p, idx) => {
                  p.heightMm = Math.max(28, saved[idx].h - step);
                  if (step >= 12 && ['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
                });
                m = measureSinglePageDom(testPg, bIdx + 2, innerBins.length + 2, []);
                if (m.fits && m.usedPct <= 95) {
                  nudged = cropPhotos.map(p => ({ p, h: p.heightMm, c: p.cutout }));
                  break;
                }
              }
              cropPhotos.forEach((p, idx) => { p.heightMm = saved[idx].h; p.cutout = saved[idx].c; });
            }
          }

          if (m.fits && m.usedPct <= 95) {
            if (candLayout === 'page_sidebar' && totalStripPhotos === 1 && m.imbalance > 48 && artStripPhotos === 0) {
              continue;
            }
            const photoPairBonus = (candLayout === 'page_sidebar' && existingStripPhotos >= 1 && artStripPhotos >= 1) ? 28 : 0;
            const binScore = m.usedPct + photoPairBonus - m.imbalance * 0.9;
            if (binScore > bestBinScore) {
              bestBinScore = binScore;
              bestBinIdx = bIdx;
              bestNudgedHeights = nudged;
            }
          }
        }
      }

      if (bestBinIdx >= 0) {
        if (bestNudgedHeights) bestNudgedHeights.forEach(({ p, h, c }) => { p.heightMm = h; p.cutout = c; });
        innerBins[bestBinIdx].articles.push(art);
        innerBins[bestBinIdx].layout = calcInnerPageLayout(innerBins[bestBinIdx].articles);
      } else {
        innerBins.push({ articles: [art], layout: artSoloLayout });
      }
    }

    const stamp = Date.now().toString(36);
    innerBins.forEach((bin, bIdx) => {
      const gid = `ulk_${stamp}_${bIdx}`;
      bin.articles.forEach(a => { a.autoPageGroup = gid; });
    });
    return innerBins;
  }

  function mergeLockedPagesIntoOrder(unlockedOrder, lockedFrontArts, lockedInnerGroups) {
    // Splits unlockedOrder in eventuele voorpagina-artikelen + onvergrendelde binnenpagina-groepen
    const frontPart = [];
    const unlockedInnerBins = [];
    const binByGid = new Map();

    if (lockedFrontArts.length > 0) {
      frontPart.push(...lockedFrontArts);
      for (const a of unlockedOrder) {
        const key = a.autoPageGroup || `solo_${a.id}`;
        if (!binByGid.has(key)) {
          const b = { articles: [] };
          binByGid.set(key, b);
          unlockedInnerBins.push(b);
        }
        binByGid.get(key).articles.push(a);
      }
    } else {
      // Eerste artikel(en) zonder autoPageGroup horen op Pagina 1
      for (const a of unlockedOrder) {
        if (!a.autoPageGroup && (a.placement === 'front_main' || a.placement === 'front_bottom' || frontPart.length === 0)) {
          frontPart.push(a);
        } else {
          const key = a.autoPageGroup || `solo_${a.id}`;
          if (!binByGid.has(key)) {
            const b = { articles: [] };
            binByGid.set(key, b);
            unlockedInnerBins.push(b);
          }
          binByGid.get(key).articles.push(a);
        }
      }
    }

    // Voeg vergrendelde binnenpagina's weer exact op hun vergrendelde paginaplek in (1-based inner index)
    const combinedInner = [...unlockedInnerBins];
    const sortedLocks = [...lockedInnerGroups].sort((a, b) => a.order - b.order);
    for (const lg of sortedLocks) {
      const targetIdx = Math.max(0, Math.min(combinedInner.length, (lg.order || 1) - 1));
      combinedInner.splice(targetIdx, 0, { articles: lg.articles });
    }

    return [...frontPart, ...combinedInner.flatMap(b => b.articles)];
  }

  async function optimizeLayoutToFitPages() {
    const all = state.articles || [];
    if (!all.length) {
      showToast('Voeg eerst een of meer artikelen toe.');
      return;
    }
    if (aiBusy) return;

    // Verzamel eventuele vergrendelde pagina's (🔒) zodat Slim indelen die 100% met rust laat!
    const currentPages = buildPagesModel({ ignoreBudget: true });
    const lockedFrontIds = new Set();
    const lockedFrontArts = [];
    if (state.frontPageLocked && currentPages[0]) {
      [...(currentPages[0].main || []), ...(currentPages[0].bottom ? [currentPages[0].bottom] : [])].forEach(a => {
        const ref = all.find(x => x.id === a.id);
        if (ref) {
          lockedFrontIds.add(ref.id);
          lockedFrontArts.push(JSON.parse(JSON.stringify(ref)));
        }
      });
    }

    const lockedInnerIds = new Set();
    const lockedInnerGroups = [];
    currentPages.forEach((pg, pIdx) => {
      if (pIdx === 0 || !pg.isLocked) return;
      const arts = (pg.articles || []).map(a => all.find(x => x.id === a.id)).filter(Boolean);
      if (!arts.length) return;
      arts.forEach(a => lockedInnerIds.add(a.id));
      lockedInnerGroups.push({
        lockId: pg.lockedPageId || arts[0].lockedPageId,
        order: pIdx,
        articles: JSON.parse(JSON.stringify(arts))
      });
    });

    const unlockedArts = all.filter(a => !lockedFrontIds.has(a.id) && !lockedInnerIds.has(a.id));
    const lockedPageCount = (state.frontPageLocked ? 1 : 0) + lockedInnerGroups.length;

    if (unlockedArts.length === 0) {
      showToast('Alle pagina\'s staan op slot 🔒 — open eerst een slotje om slim in te delen.');
      return;
    }

    const btn = $('btnAutoLayout');
    const prevBtnHtml = btn ? btn.innerHTML : '✨ Slim indelen';
    const prevSnapshot = JSON.stringify({ articles: state.articles, frontPageLocked: !!state.frontPageLocked });
    const hadNewPages = unlockedArts.some(a => a.newPage);

    aiBusy = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = aiGeminiKey ? '✨ AI deelt in...' : '✨ Bezig...';
    }

    try {
      const currentEval = scoreMeasuredPages(currentPages);
      let aiTipsByArtId = {};
      let aiRationale = '';
      let aiPlanSuggestions = [];
      let usedAiPlan = false;

      if (lockedPageCount > 0) {
        // Slim indelen met respect voor vergrendelde pagina's!
        let packedUnlockedOrder = [];
        if (state.frontPageLocked) {
          const binsOrder = packInnerBinsFromClones(JSON.parse(JSON.stringify(unlockedArts)), 'order');
          const binsGrouped = packInnerBinsFromClones(JSON.parse(JSON.stringify(unlockedArts)), 'grouped');
          const chosenBins = (binsGrouped.length < binsOrder.length) ? binsGrouped : binsOrder;
          packedUnlockedOrder = chosenBins.flatMap(b => b.articles);
        } else {
          const candOrder = buildPackedCandidate(JSON.parse(JSON.stringify(unlockedArts)), 'order');
          const candGrouped = buildPackedCandidate(JSON.parse(JSON.stringify(unlockedArts)), 'grouped');
          let bestCand = (candGrouped.score > candOrder.score + 18) ? candGrouped : candOrder;
          if (aiGeminiKey) {
            try {
              const { plan } = await callGeminiSmartLayoutPlan(unlockedArts, Math.max(1, currentPages.length - lockedPageCount));
              if (Array.isArray(plan.suggestions)) aiPlanSuggestions = plan.suggestions;
              const candAi = buildCandidateFromAiPlan(JSON.parse(JSON.stringify(unlockedArts)), plan);
              if (candAi && candAi.overflowCount === 0 && candAi.total <= bestCand.total && candAi.score >= bestCand.score - 25) {
                aiTipsByArtId = candAi.pageTipsByArtId || {};
                aiRationale = candAi.rationale || '';
                bestCand = candAi;
                usedAiPlan = true;
              }
            } catch (err) {
              console.warn('Gemini Slim Indelen fallback naar lokaal algoritme:', err);
            }
          }
          packedUnlockedOrder = bestCand.newOrder;
        }
        state.articles = mergeLockedPagesIntoOrder(packedUnlockedOrder, lockedFrontArts, lockedInnerGroups);
      } else {
        const candOrder = buildPackedCandidate(JSON.parse(JSON.stringify(all)), 'order');
        const candGrouped = buildPackedCandidate(JSON.parse(JSON.stringify(all)), 'grouped');
        let bestCand = (candGrouped.score > candOrder.score + 18) ? candGrouped : candOrder;

        // Als Google Gemini AI actief is: vraag Gemini als bladenmaker om een doordacht indelingsplan + fotosuggesties!
        if (aiGeminiKey) {
          try {
            const { plan } = await callGeminiSmartLayoutPlan(all, currentPages.length);
            if (Array.isArray(plan.suggestions)) aiPlanSuggestions = plan.suggestions;
            const candAi = buildCandidateFromAiPlan(JSON.parse(JSON.stringify(all)), plan);
            if (candAi) {
              aiTipsByArtId = candAi.pageTipsByArtId || {};
              aiRationale = candAi.rationale || '';
              if (candAi.overflowCount === 0 && candAi.total <= bestCand.total && candAi.score >= bestCand.score - 25) {
                bestCand = candAi;
                usedAiPlan = true;
              }
            }
          } catch (err) {
            console.warn('Gemini Slim Indelen fallback naar lokaal algoritme:', err);
          }
        }

        const currentIsClean = currentEval.overflowCount === 0;
        const candIsBetter = (bestCand.overflowCount < currentEval.overflowCount)
          || (bestCand.overflowCount === 0 && bestCand.total < currentEval.total)
          || (bestCand.overflowCount === 0 && bestCand.total === currentEval.total && bestCand.score > currentEval.score + 18)
          || usedAiPlan;

        if (candIsBetter || !currentIsClean) {
          state.articles = bestCand.newOrder;
        } else {
          const stamp = Date.now().toString(36);
          currentPages.slice(1).forEach((pg, idx) => {
            const gid = `keep_${stamp}_${idx}`;
            (pg.articles || []).forEach(a => {
              a.newPage = false;
              a.autoPageGroup = gid;
            });
          });
          state.articles.forEach(a => { a.newPage = false; });
        }
      }

      // 1. Garandeer nul overloop op onvergrendelde pagina's (incl. foto's compacter bijsnijden)
      const remainingOverflows = enforceZeroOverflowOnLivePreview();
      // 2. Snijd/vergroot foto's op onvergrendelde halflege pagina's & zijbalken voorzichtig bij (~88–94%)
      const croppedSteps = (remainingOverflows === 0) ? autoCropPhotosToFillPages() : 0;
      // 3. Definitieve live herrender & nul-overloop garantie
      const finalOverflows = enforceZeroOverflowOnLivePreview();

      const afterPages = buildPagesModel().length;

      // 4. Bereken klikbare grijze foto-voorstelvakken (+) op onvergrendelde pagina's waar nog mooie lege ruimte is!
      suggestedPhotoSlots = (finalOverflows === 0) ? computeSuggestedPhotoSlots(aiTipsByArtId) : [];

      compactPageUndoSnap = prevSnapshot;
      if ($('btnAiCompactUndo')) $('btnAiCompactUndo').style.display = 'inline-flex';

      saveState({ immediate: true });
      renderPreview();
      renderSelectedArticleForm();

      // 5. Bouw het begeleide AI-voorstelvenster (tekst iets korter, iets langer of foto toevoegen) en open het direct!
      layoutSuggestions = buildLayoutSuggestions(aiPlanSuggestions);
      const lockInfo = lockedPageCount > 0
        ? ` (${lockedPageCount} vergrendelde pagina${lockedPageCount === 1 ? '' : '\'s'} 🔒 met rust gelaten)`
        : '';
      const modeBadge = aiGeminiKey ? 'met Gemini AI' : 'lokaal — stel evt. gratis Gemini AI in bij 4. Word & AI';
      layoutSuggestionsIntroHtml = aiRationale
        ? `<strong>${afterPages} A4-pagina's (0 overloop)${lockInfo}:</strong> ${escHtml(aiRationale)}`
        : `<strong>Indeling klaar over ${afterPages} A4-pagina's${finalOverflows === 0 ? ' (0 overloop)' : ''}${lockInfo}.</strong> Wil je één of meer van deze voorstellen uitvoeren? <span style="opacity:0.85;">(${modeBadge})</span>`;
      openAiSuggestionsWindow();

      const slotNote = suggestedPhotoSlots.length
        ? ` + ${suggestedPhotoSlots.length} foto-voorstelvak${suggestedPhotoSlots.length === 1 ? '' : 'ken'} (+) geplaatst op lege plekken!`
        : '!';

      if (finalOverflows > 0) {
        showToast(`Zo strak mogelijk ingedeeld op ${afterPages} pagina's${lockInfo} — één pagina loopt nog over (rood kader).`);
      } else if (usedAiPlan && aiRationale) {
        showToast(`AI Slim ingedeeld (${afterPages} pagina's)${lockInfo}: ${aiRationale}${slotNote}`);
      } else if (afterPages < currentEval.total) {
        showToast(`Slim ingedeeld: van ${currentEval.total} naar ${afterPages} strakke A4-pagina's${lockInfo}${slotNote}`);
      } else if (croppedSteps > 0 || hadNewPages || suggestedPhotoSlots.length > 0 || lockedPageCount > 0) {
        showToast(`Slim ingedeeld over ${afterPages} A4-pagina's (0 overloop)${lockInfo}${slotNote}`);
      } else {
        showToast(`Je indeling staat al optimaal (${afterPages} strakke A4-pagina's zonder overloop)!`);
      }
    } finally {
      aiBusy = false;
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = prevBtnHtml;
      }
    }
  }

  // ============================================================================
  // ✂️ AI: 1 PAGINA MINDER (KORT ARTIKELEN SUBTIEL IN ZODAT 2 PAGINA'S OP 1 A4 PASSEN)
  // ============================================================================
  async function callGeminiBatchShorten(articles, keepPct, passNum = 1) {
    const items = articles.map(a => {
      const words = (a.body || '').trim().split(/\s+/).filter(Boolean).length;
      const targetWords = Math.max(24, Math.round(words * (keepPct / 100)));
      return { id: a.id, title: a.title || '', currentWords: words, targetWords, body: a.body || '' };
    });

    const prompt = [
      'Je bent eindredacteur van S.G.Z. Nieuws (clubblad van modelstoomvereniging N.V.M. Stoomgroep Zuid).',
      `We willen onderstaande artikelen samen op ÉÉN A4-pagina laten passen (ronde ${passNum}).`,
      'Kort elk artikel netjes in richting het opgegeven "targetWords", in warm en vlot Nederlands.',
      'REGELS:',
      '- Behoud ALLE belangrijke feiten, data, tijden, namen, locaties en markdown-links ([tekst](url)).',
      '- Verwijder alleen herhaling, overbodige bijwoorden en te lange aanloopjes.',
      '- Geef UITSLUITEND geldig JSON terug in precies dit formaat (geen uitleg of markdown eromheen):',
      '{"articles":[{"id":"...","body":"..."}]}',
      '',
      JSON.stringify({ articles: items })
    ].join('\n');

    const { text, model } = await fetchGeminiGenerate([{ text: prompt }], 0.35);
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const startBrace = cleaned.indexOf('{');
    const endBrace = cleaned.lastIndexOf('}');
    const jsonSlice = (startBrace >= 0 && endBrace > startBrace) ? cleaned.slice(startBrace, endBrace + 1) : cleaned;
    const parsed = JSON.parse(jsonSlice);
    if (!parsed || !Array.isArray(parsed.articles)) {
      throw new Error('Onverwacht JSON-formaat van Gemini AI.');
    }
    return { map: new Map(parsed.articles.map(x => [x.id, x.body])), model };
  }

  function offlineTrimArticlesSlightly(articles, passNum) {
    let changed = false;
    articles.forEach(a => {
      const before = a.body || '';
      let next = shortenDutchProse(before);
      if (passNum >= 2) {
        // Verwijder eventueel de laatste minder essentiële afrondingszin bij artikelen met >= 4 zinnen
        const paras = next.split(/\n\n+/).filter(Boolean);
        if (paras.length >= 2) {
          const lastP = paras[paras.length - 1];
          const sents = lastP.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [];
          if (sents.length >= 2) {
            paras[paras.length - 1] = sents.slice(0, -1).join('').trim();
            next = paras.join('\n\n');
          } else if (paras.length >= 3 && !/https?:\/\/|www\.|\[[^\]]+\]\(/.test(lastP)) {
            paras.pop();
            next = paras.join('\n\n');
          }
        }
      }
      if (next && next !== before) {
        a.body = next;
        changed = true;
      }
    });
    return changed;
  }

  async function compactOnePageWithAi() {
    if (aiBusy) return;
    const pages = buildPagesModel();
    if (pages.length < 2) {
      showToast('Je nieuwsbrief past al op 1 A4-pagina!');
      return;
    }

    // 1. Vind het beste aangrenzende paginapaar om samen te voegen (laagste overloop / minste tekst te schrappen)
    let bestPair = null;
    for (let i = 1; i < pages.length - 1; i++) {
      const pgA = pages[i];
      const pgB = pages[i + 1];
      if (pgA.isLocked || pgB.isLocked) continue; // Sla vergrendelde pagina's over!
      const combined = [...(pgA.articles || []), ...(pgB.articles || [])];
      if (!combined.length) continue;
      const stripPhotos = combined.flatMap(a => a.photos || []).filter(p => !isInlinePhoto(p)).length;
      if (stripPhotos > 4) continue;

      const hdr = makeInnerPageTitle(combined);
      const testPg = {
        type: 'inner',
        layout: calcInnerPageLayout(combined),
        sectionTitle: hdr.sectionTitle,
        kicker: hdr.kicker,
        tocTitle: hdr.tocTitle,
        articles: combined,
        includeColophon: !!pgB.includeColophon
      };
      const m = measureSinglePageDom(testPg, i + 1, pages.length - 1, []);
      const score = m.overflowPx + (m.usedPct * 0.25);
      if (!bestPair || score < bestPair.score) {
        bestPair = { idxA: i, idxB: i + 1, pageNumA: i + 1, pageNumB: i + 2, ids: combined.map(a => a.id), score, overflowPx: m.overflowPx, isFrontMerge: false };
      }
    }

    // Speciaal geval: maar 2 pagina's (P1 + P2) en P1 heeft nog geen onderbalk (beide onvergrendeld)
    if (!bestPair && pages.length === 2 && !pages[0].isLocked && !pages[1].isLocked && !pages[0].bottom && (pages[1].articles || []).length === 1) {
      const a2 = pages[1].articles[0];
      if ((a2.photos?.length || 0) <= 1 && !(a2.sideBox && a2.sideBox.enabled)) {
        const testFront = { type: 'frontpage', main: pages[0].main, bottom: a2, includeColophon: true };
        const m = measureSinglePageDom(testFront, 1, 1, [testFront]);
        bestPair = { idxA: 0, idxB: 1, pageNumA: 1, pageNumB: 2, ids: [...pages[0].main.map(a => a.id), a2.id], score: m.overflowPx, overflowPx: m.overflowPx, isFrontMerge: true };
      }
    }

    if (!bestPair) {
      showToast('Er zijn geen twee aangrenzende pagina\'s met weinig genoeg foto\'s om samen op één A4 te zetten.');
      return;
    }

    const btn = $('btnAiCompactPage');
    const prevBtnHtml = btn ? btn.innerHTML : '';
    const beforePages = pages.length;
    const prevSnapshot = JSON.stringify(state.articles);

    aiBusy = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = aiGeminiKey
        ? `✨ AI kort P${bestPair.pageNumA}+P${bestPair.pageNumB} in...`
        : `✂️ P${bestPair.pageNumA}+P${bestPair.pageNumB} samenvoegen...`;
    }

    try {
      // 2. Zet bestaande binnenpagina's vast in aparte groepen en voeg het gekozen paar samen in één groep
      const stamp = Date.now().toString(36);
      const mergeGid = `cmp_${stamp}_merged`;
      pages.slice(1).forEach((pg, idx) => {
        const realIdx = idx + 1;
        const gid = (realIdx === bestPair.idxA || realIdx === bestPair.idxB) ? mergeGid : `cmp_${stamp}_${realIdx}`;
        (pg.articles || []).forEach(a => {
          const ref = state.articles.find(x => x.id === a.id);
          if (ref) {
            ref.newPage = false;
            delete ref.noFrontBottom;
            if (!bestPair.isFrontMerge) ref.autoPageGroup = gid;
            else delete ref.autoPageGroup;
          }
        });
      });

      const targetArts = bestPair.ids.map(id => state.articles.find(a => a.id === id)).filter(Boolean);
      const measureMergedLive = () => {
        elPreviewStage.innerHTML = buildAllPagesHtml();
        applyZoom();
        const pEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));
        let overPx = 0;
        for (const el of pEls) {
          const c = el.querySelector('.sgz-page-content');
          if (!c) continue;
          const o = Math.max(0, el.scrollHeight - el.clientHeight, c.scrollHeight - c.clientHeight);
          if (o > overPx) overPx = o;
        }
        return { totalPages: pEls.length, overflowPx: overPx };
      };

      // 3. Eerst zachtjes foto's compacter bijsnijden (zonder flyers te raken) — misschien past het al zonder woorden te schrappen!
      let live = measureMergedLive();
      if (live.overflowPx > 1 && live.overflowPx <= 90) {
        const croppable = targetArts.flatMap(a => a.photos || []).filter(canCropPhoto);
        for (let step = 0; step < 4 && live.overflowPx > 1; step++) {
          croppable.forEach(p => {
            if (['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
            p.heightMm = Math.max(30, (p.heightMm || 48) - 5);
          });
          live = measureMergedLive();
        }
      }

      // 4. Nog steeds overloop? Kort artikelen op de samengevoegde pagina gericht in (tot 2 rondes met Gemini AI of offline)!
      let usedGemini = false;
      let geminiModel = '';
      let aiErrMsg = '';
      for (let pass = 1; pass <= 2 && live.overflowPx > 1; pass++) {
        // Bereken realistisch doelpercentage op basis van de echte gemeten overflowPx
        const cutPct = Math.min(44, Math.max(16, Math.round((live.overflowPx / 6.5) + (pass === 1 ? 10 : 14))));
        const keepPct = Math.max(48, 100 - cutPct);

        if (aiGeminiKey) {
          try {
            const res = await callGeminiBatchShorten(targetArts, keepPct, pass);
            usedGemini = true;
            geminiModel = res.model;
            targetArts.forEach(a => {
              const newBody = res.map.get(a.id);
              if (newBody && newBody.trim()) a.body = newBody.trim();
            });
          } catch (err) {
            console.warn('Gemini batch inkorten mislukt:', err);
            aiErrMsg = err.message;
            offlineTrimArticlesSlightly(targetArts, pass);
          }
        } else {
          offlineTrimArticlesSlightly(targetArts, pass);
        }

        live = measureMergedLive();
        // Indien nog net een paar pixels over: snijd foto's op die pagina nog iets compacter bij (min 28mm)
        if (live.overflowPx > 1 && live.overflowPx <= 70) {
          const croppable = targetArts.flatMap(a => a.photos || []).filter(canCropPhoto);
          croppable.forEach(p => {
            if (['wide', 'square', 'circle'].includes(p.cutout)) p.cutout = 'rounded';
            p.heightMm = Math.max(28, (p.heightMm || 48) - 5);
          });
          live = measureMergedLive();
        }
      }

      // 5. Controleer definitief of het gelukt is: echt minder pagina's én 0 overloop!
      if (live.overflowPx <= 1 && live.totalPages < beforePages) {
        autoCropPhotosToFillPages();
        const finalOver = enforceZeroOverflowOnLivePreview();
        if (finalOver === 0 && buildPagesModel().length < beforePages) {
          compactPageUndoSnap = JSON.stringify({ articles: JSON.parse(prevSnapshot) });
          if ($('btnAiCompactUndo')) $('btnAiCompactUndo').style.display = 'inline-flex';
          saveState();
          renderPreview();
          renderSelectedArticleForm();
          const afterPages = buildPagesModel().length;
          const via = usedGemini ? `via Gemini AI (${geminiModel})` : 'via tekst- & fotobalans';
          showToast(`Gelukt (${via})! Pagina ${bestPair.pageNumA} & ${bestPair.pageNumB} samengevoegd: ${beforePages} → ${afterPages} pagina's (0 overloop).`);
          return;
        }
      }

      // Mislukt om netjes zonder overloop op 1 pagina te krijgen → zet schoon terug!
      state.articles = JSON.parse(prevSnapshot);
      renderPreview();
      if (!aiGeminiKey) {
        showToast(`Net te veel tekst om offline samen te voegen — stel gratis Gemini AI in (4. Word & AI) om pagina ${bestPair.pageNumA} & ${bestPair.pageNumB} soepel in te korten!`);
      } else if (aiErrMsg) {
        showToast(`AI-inkorten mislukt (${aiErrMsg}) — originele pagina's behouden.`);
      } else {
        showToast(`Pagina ${bestPair.pageNumA} & ${bestPair.pageNumB} bevatten samen te veel tekst/foto's voor één A4 zonder belangrijke info weg te laten.`);
      }
    } finally {
      aiBusy = false;
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = prevBtnHtml || '✂️ AI: -1 pagina';
      }
    }
  }

  function undoCompactPage() {
    if (!compactPageUndoSnap) return;
    try {
      const parsed = JSON.parse(compactPageUndoSnap);
      if (Array.isArray(parsed)) {
        state.articles = parsed;
      } else if (parsed && Array.isArray(parsed.articles)) {
        state.articles = parsed.articles;
        if (parsed.maxPages) state.maxPages = parsed.maxPages;
      }
    } catch (_) {}
    compactPageUndoSnap = null;
    suggestedPhotoSlots = [];
    layoutSuggestions = [];
    closeAiSuggestionsWindow();
    if ($('btnAiCompactUndo')) $('btnAiCompactUndo').style.display = 'none';
    if (selectedArticleId && !state.articles.some(a => a.id === selectedArticleId)) {
      selectedArticleId = state.articles[0]?.id || null;
    }
    saveState();
    renderArticleList();
    renderSelectedArticleForm();
    renderPreview();
    showToast('Originele teksten en paginaindeling hersteld!');
  }

  function scrollPreviewToArticle(artId, flash = true) {
    if (!artId || !elPreviewStage || !elPreviewScroll) return;
    const allTargets = Array.from(elPreviewStage.querySelectorAll('[data-preview-art-id]'));
    let targetEl = allTargets.find(el => el.dataset.previewArtId === artId);
    if (!targetEl) {
      targetEl = Array.from(elPreviewStage.querySelectorAll('.sgz-page'))
        .find(pg => (pg.dataset.artIds || '').split(',').includes(artId));
    }
    if (!targetEl) return;

    const scRect = elPreviewScroll.getBoundingClientRect();
    const tgtRect = targetEl.getBoundingClientRect();
    const targetTop = elPreviewScroll.scrollTop + (tgtRect.top - scRect.top) - 28;
    elPreviewScroll.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });

    if (flash) {
      targetEl.classList.remove('preview-art-highlight');
      void targetEl.offsetWidth; // Force reflow zodat animatie altijd opnieuw start
      targetEl.classList.add('preview-art-highlight');
    }
  }

  function renderPreview() {
    layoutWarnings.hiddenPhotoIds.clear();
    layoutWarnings.hiddenArticleIds.clear();
    layoutWarnings.artMessages.clear();
    layoutWarnings.extraPhotoPages = [];

    const pages = buildPagesModel();
    elPreviewStage.innerHTML = pages.map((pg, idx) => renderSinglePageHtml(pg, idx + 1, pages.length, pages)).join('')
      + '<div class="sgz-new-page-dropzone" data-drop-new-page="1">+ Laat hier los om artikel op een nieuwe A4-pagina te zetten</div>';
    applyZoom();

    renderArticleList();
    injectPhotoSuggestionSlotsIntoPreview();
    requestAnimationFrame(measurePageFills);
  }

  function measurePageFills() {
    articlePageMetrics = {};
    const pageEls = Array.from(elPreviewStage.querySelectorAll('.sgz-page'));
    const badges = pageEls.map((el, i) => {
      const content = el.querySelector('.sgz-page-content');
      const footer = el.querySelector('.sgz-page-footer');
      if (!content || !footer) return '';
      const overflow = el.scrollHeight > el.clientHeight + 2 || (content.scrollHeight > content.clientHeight + 2);

      // Meet echte gevulde hoogte (zonder loze margin-top:auto ruimte boven het colofon)
      const cs = getComputedStyle(content);
      const gapPx = parseFloat(cs.rowGap || cs.gap) || 0;
      const padTop = parseFloat(cs.paddingTop) || 0;
      const padBot = parseFloat(cs.paddingBottom) || 0;
      const kids = Array.from(content.children).filter(ch => !ch.classList.contains('sgz-photo-slot'));
      let kidsH = padTop + padBot;
      kids.forEach((ch, idx) => {
        kidsH += ch.offsetHeight;
        if (idx > 0) kidsH += gapPx;
      });
      const availH = Math.max(1, footer.offsetTop);
      const occupiedH = content.offsetTop + kidsH;
      const usedPct = overflow ? 105 : Math.min(100, Math.round((occupiedH / availH) * 100));

      // Meet ook kolom-vulling voor hoofdartikel naast de zijbalk (voorpagina) of fotostrook
      let colUsedPct = usedPct;
      const frontGrid = content.querySelector('.sgz-front-grid');
      const frontMain = content.querySelector('.sgz-front-main');
      if (frontGrid && frontMain && frontGrid.offsetHeight > 40) {
        const fmKids = Array.from(frontMain.children).filter(ch => !ch.classList.contains('sgz-photo-slot'));
        const fmGap = parseFloat(getComputedStyle(frontMain).rowGap || getComputedStyle(frontMain).gap) || 8;
        const fmH = fmKids.reduce((sum, k, idx) => sum + k.offsetHeight + (idx > 0 ? fmGap : 0), 0);
        colUsedPct = Math.min(100, Math.round((fmH / frontGrid.offsetHeight) * 100));
      } else {
        const repGrid = content.querySelector('.sgz-report-grid');
        const repMain = content.querySelector('.sgz-report-main');
        if (repGrid && repMain && repGrid.offsetHeight > 40) {
          const rmKids = Array.from(repMain.children);
          const rmH = rmKids.reduce((sum, k) => sum + k.offsetHeight, 0);
          colUsedPct = Math.min(usedPct, Math.round((rmH / repGrid.offsetHeight) * 100));
        }
      }

      const ids = (el.dataset.artIds || '').split(',').filter(Boolean);
      for (const aid of ids) {
        const effL = autoLayoutInfo[aid]?.effLayout;
        const useCol = (effL === 'front_main' || effL === 'page_sidebar');
        articlePageMetrics[aid] = {
          pageNum: i + 1,
          usedPct,
          colUsedPct: useCol ? colUsedPct : usedPct,
          overflow: overflow || usedPct > 100
        };
      }

      const isOverNow = overflow || usedPct > 100;
      el.classList.toggle('is-overflowing', isOverNow);
      const lockSuffix = el.dataset.locked === '1' ? ' 🔒' : '';

      if (isOverNow) {
        return `<span class="fill-badge fill-over" title="Inhoud past net niet op A4 — klik op 'Kort iets in' of sleep een artikel weg">P${i + 1}: loopt over!${lockSuffix}</span>`;
      }
      if (usedPct < 75) {
        return `<span class="fill-badge fill-low" title="Nog ruimte vrij op deze pagina — klik op 'Vul aan tot pagina vol is', voeg een foto toe of sleep een artikel hierheen">P${i + 1}: ${usedPct}% gevuld${lockSuffix}</span>`;
      }
      return `<span class="fill-badge fill-ok">P${i + 1}: ${usedPct}% ✓${lockSuffix}</span>`;
    }).join('');

    elPreviewStats.innerHTML = `<span>${pageEls.length} A4-pagina${pageEls.length === 1 ? '' : '\'s'}</span>${badges}`;
    if (!aiBusy && !aiLastNote) updateAiStatusLine();
  }

  function applyZoom() {
    const firstPage = elPreviewStage.querySelector('.sgz-page');
    if (!firstPage) return;
    let scale = 1;
    if (currentZoom === 'fit') {
      const pad = elPreviewScroll.clientWidth < 520 ? 28 : 52;
      const availW = Math.max(220, elPreviewScroll.clientWidth - pad);
      const pageW = firstPage.offsetWidth || 794;
      scale = Math.max(0.32, Math.min(1, availW / pageW));
    } else {
      scale = parseFloat(currentZoom) || 0.85;
    }
    elPreviewStage.style.transform = `scale(${scale})`;
    // Corrigeer layout-breedte & -hoogte zodat het geschaalde A4 altijd exact gecentreerd past (geen horizontale clipping naast het voorstelpaneel!)
    const pageW = firstPage.offsetWidth || 794;
    const horizMargin = Math.round((pageW * (scale - 1)) / 2);
    elPreviewStage.style.marginLeft = `${horizMargin}px`;
    elPreviewStage.style.marginRight = `${horizMargin}px`;
    const naturalH = elPreviewStage.scrollHeight;
    elPreviewStage.style.marginBottom = `${Math.round(naturalH * (scale - 1))}px`;
  }

  // ============================================================================
  // ZELFSTANDIGE HTML-NIEUWSBRIEF GENEREREN & DOWNLOADEN
  // ============================================================================
  async function inlineRelativeAssetsInHtml(html) {
    const matches = [...html.matchAll(/src="(assets\/[^"]+)"/g)];
    if (!matches.length) return html;
    const uniquePaths = [...new Set(matches.map(m => m[1]))];
    const replacements = {};
    for (const relPath of uniquePaths) {
      try {
        const res = await fetch(relPath);
        if (!res.ok) continue;
        const blob = await res.blob();
        const dataUri = await new Promise((resolve) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = () => resolve(relPath);
          fr.readAsDataURL(blob);
        });
        replacements[relPath] = dataUri;
      } catch (_) {}
    }
    let out = html;
    for (const [relPath, uri] of Object.entries(replacements)) {
      out = out.split(`src="${relPath}"`).join(`src="${uri}"`);
    }
    return out;
  }

  async function generateStandaloneHtml() {
    // Haal actuele stylesheet-regels voor de nieuwsbrief uit sgz-studio.css
    let cssText = '';
    try {
      const r = await fetch('sgz-studio.css');
      if (r.ok) cssText = await r.text();
    } catch (_) {
      // Fallback: lees uit document.styleSheets
      try {
        for (const sheet of document.styleSheets) {
          for (const rule of sheet.cssRules) cssText += rule.cssText + '\n';
        }
      } catch (_) {}
    }

    const pagesHtml = await inlineRelativeAssetsInHtml(buildAllPagesHtml());
    const totalPages = buildPagesModel().length;
    const edPad = String(state.editionNumber || 1).padStart(2, '0');
    const title = `${state.club.publicationTitle} — Editie ${state.editionNumber}, jaargang ${state.year}`;

    const fullDoc = `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;0,8..60,700;1,8..60,500&display=swap" rel="stylesheet" />
  <style>
${cssText}
    html, body { height: auto !important; overflow: visible !important; background: #DCE3EC; }
    .export-toolbar {
      position: sticky; top: 0; z-index: 50;
      background: #24405E; border-bottom: 3px solid #E5A910; color: #FFFFFF;
      padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px;
      box-shadow: 0 3px 14px rgba(18, 34, 52, 0.25);
    }
    .export-toolbar-title { font-family: 'Source Serif 4', Georgia, serif; font-weight: 700; font-size: 1rem; }
    .export-toolbar-sub { font-size: 0.78rem; color: #FFD447; margin-left: 8px; }
    .export-pages { padding: 22px 16px 48px; display: flex; flex-direction: column; align-items: center; gap: 20px; }
    @media print {
      .export-toolbar { display: none !important; }
      .export-pages { padding: 0 !important; gap: 0 !important; background: #FFFFFF !important; }
    }
  </style>
</head>
<body>
  <div class="export-toolbar">
    <div>
      <span class="export-toolbar-title">${escHtml(state.club.publicationTitle)}</span>
      <span class="export-toolbar-sub">Editie ${edPad} / ${escHtml(state.year)} (${totalPages} pagina${totalPages === 1 ? '' : '\'s'})</span>
    </div>
    <button class="btn btn-brass" onclick="window.print()">Opslaan als PDF / Printen</button>
  </div>
  <main class="export-pages">
    ${pagesHtml}
  </main>
</body>
</html>`;

    const fileName = `${state.year}-${edPad} S.G.Z. nieuws.html`;
    downloadBlob(fullDoc, fileName, 'text/html;charset=utf-8');
    showToast(`Nieuwsbrief gedownload: ${fileName}`);
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ============================================================================
  // GITHUB PER-ARTIKEL SAMENWERKING (CONFLICTVRIJ MET MEERDERE MENSEN TEGELIJK!)
  // ============================================================================
  function getEditionFolder() {
    const edPad = String(state.editionNumber || 1).padStart(2, '0');
    return `edities/${state.year}-${edPad}`;
  }

  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64Utf8(b64) {
    const bin = atob(b64.replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function ghApi(method, apiPath, bodyObj = null) {
    if (!ghConfig.repo || !ghConfig.token) throw new Error('Vul eerst repository en token in.');
    const url = `https://api.github.com/repos/${ghConfig.repo}/${apiPath}`;
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${ghConfig.token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: bodyObj ? JSON.stringify(bodyObj) : null
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`GitHub fout (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    return await res.json();
  }

  function setSyncPill(mode, text) {
    const pill = $('syncStatusBtn');
    pill.className = `sync-pill ${mode}`;
    $('syncStatusText').textContent = text;
    const isConn = (mode === 'connected' || mode === 'syncing');
    $('btnSaveArtGithub').style.display = isConn ? 'inline-flex' : 'none';
    if ($('btnSaveClubGithub')) $('btnSaveClubGithub').style.display = isConn ? 'inline-flex' : 'none';
  }

  async function ghPullEdition(silent = false) {
    saveGhConfig();
    if (!ghConfig.repo || !ghConfig.token) {
      if (!silent) showToast('Vul eerst je GitHub repository en token in.');
      return;
    }
    setSyncPill('syncing', 'Synchroniseren...');
    const folder = getEditionFolder();
    try {
      // 1. Lees editie.json (indien aanwezig)
      const metaFile = await ghApi('GET', `contents/${folder}/editie.json?ref=${encodeURIComponent(ghConfig.branch)}`);
      if (metaFile && metaFile.content) {
        ghShas[`${folder}/editie.json`] = metaFile.sha;
        const meta = JSON.parse(fromBase64Utf8(metaFile.content));
        if (meta.issueDate) state.issueDate = meta.issueDate;
        if (meta.issueLabel) state.issueLabel = meta.issueLabel;
        if (meta.editorial) state.editorial = meta.editorial;
        if (meta.club) state.club = meta.club;
      }

      // 2. Lees alle losse artikel-bestanden in edities/<editie>/artikelen/
      const list = await ghApi('GET', `contents/${folder}/artikelen?ref=${encodeURIComponent(ghConfig.branch)}`);
      if (Array.isArray(list) && list.length > 0) {
        const remoteArts = [];
        for (const item of list) {
          if (!item.name.endsWith('.json')) continue;
          const fileObj = await ghApi('GET', `contents/${item.path}?ref=${encodeURIComponent(ghConfig.branch)}`);
          if (fileObj && fileObj.content) {
            ghShas[item.path] = fileObj.sha;
            const art = JSON.parse(fromBase64Utf8(fileObj.content));
            remoteArts.push(art);
          }
        }
        if (remoteArts.length > 0) {
          // Merge remote artikelen slim (behoud lokaal geselecteerd artikel als die nieuwer is!)
          const byId = new Map(state.articles.map(a => [a.id, a]));
          for (const ra of remoteArts) {
            const loc = byId.get(ra.id);
            if (!loc || !loc.updatedAt || (ra.updatedAt && ra.updatedAt >= loc.updatedAt)) {
              byId.set(ra.id, ra);
            }
          }
          state.articles = Array.from(byId.values()).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
          if (!state.articles.some(a => a.id === selectedArticleId)) {
            selectedArticleId = state.articles[0]?.id || null;
          }
        }
      }

      saveState();
      syncUiFromState();
      recomputeAgenda();
      renderPreview();
      const timeStr = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
      setSyncPill('connected', `GitHub actief (${timeStr})`);
      $('ghLog').textContent = `Verbonden met ${ghConfig.repo} (${folder}). Laatst gesynchroniseerd om ${timeStr}.`;
      if (!silent) showToast('Verbonden met GitHub — laatste artikelen geladen!');

      if (!ghPollTimer) {
        ghPollTimer = setInterval(() => {
          if (ghConfig.repo && ghConfig.token && document.visibilityState === 'visible') {
            ghPullEdition(true);
          }
        }, 20000);
      }
    } catch (err) {
      setSyncPill('error', 'GitHub fout');
      $('ghLog').textContent = err.message;
      if (!silent) showToast(err.message);
    }
  }

  async function ghPutFile(path, jsonObj, commitMsg) {
    // Haal eerst actuele sha op als we hem nog niet kennen (voorkomt 409 conflict)
    let sha = ghShas[path];
    if (!sha) {
      const existing = await ghApi('GET', `contents/${path}?ref=${encodeURIComponent(ghConfig.branch)}`);
      if (existing && existing.sha) sha = existing.sha;
    }
    const payload = {
      message: commitMsg,
      content: toBase64Utf8(JSON.stringify(jsonObj, null, 2)),
      branch: ghConfig.branch
    };
    if (sha) payload.sha = sha;
    const res = await ghApi('PUT', `contents/${path}`, payload);
    if (res && res.content && res.content.sha) {
      ghShas[path] = res.content.sha;
    }
  }

  async function ghSaveSingleArticle(art) {
    saveGhConfig();
    if (!ghConfig.repo || !ghConfig.token) {
      showToast('Koppel eerst GitHub in tabblad 4. Team / GitHub.');
      return;
    }
    setSyncPill('syncing', 'Artikel opslaan...');
    try {
      const folder = getEditionFolder();
      art.order = state.articles.findIndex(a => a.id === art.id);
      art.updatedAt = new Date().toISOString();
      art.updatedBy = ghConfig.author || art.author || 'Redactie';
      const path = `${folder}/artikelen/${art.id}.json`;
      await ghPutFile(path, art, `Artikel bijgewerkt: ${art.title} (${art.updatedBy})`);
      saveState();
      renderArticleList();
      const timeStr = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
      setSyncPill('connected', `GitHub actief (${timeStr})`);
      $('ghLog').textContent = `Artikel "${art.title}" opgeslagen op GitHub (${path}) om ${timeStr}.`;
      showToast(`Artikel "${art.title}" opgeslagen op GitHub!`);
    } catch (err) {
      setSyncPill('error', 'Opslaan mislukt');
      $('ghLog').textContent = err.message;
      showToast(err.message);
    }
  }

  async function ghPushAll() {
    saveGhConfig();
    if (!ghConfig.repo || !ghConfig.token) {
      showToast('Vul eerst repository en token in.');
      return;
    }
    setSyncPill('syncing', 'Alles opslaan...');
    try {
      const folder = getEditionFolder();
      const who = ghConfig.author || 'Redactie';
      const meta = {
        editionNumber: state.editionNumber,
        year: state.year,
        issueDate: state.issueDate,
        issueLabel: state.issueLabel,
        editorial: state.editorial,
        club: state.club,
        updatedBy: who,
        updatedAt: new Date().toISOString()
      };
      await ghPutFile(`${folder}/editie.json`, meta, `Editie ${state.year}-${state.editionNumber} bijgewerkt door ${who}`);
      for (let i = 0; i < state.articles.length; i++) {
        const art = state.articles[i];
        art.order = i;
        art.updatedAt = new Date().toISOString();
        art.updatedBy = who;
        await ghPutFile(`${folder}/artikelen/${art.id}.json`, art, `Artikel "${art.title}" opgeslagen door ${who}`);
      }
      const timeStr = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
      setSyncPill('connected', `GitHub actief (${timeStr})`);
      $('ghLog').textContent = `Hele editie (${state.articles.length} artikelen) opgeslagen in ${ghConfig.repo}/${folder} om ${timeStr}.`;
      showToast('Complete editie opgeslagen op GitHub!');
    } catch (err) {
      setSyncPill('error', 'Opslaan mislukt');
      $('ghLog').textContent = err.message;
      showToast(err.message);
    }
  }

  // ============================================================================
  // UI BINDINGS & RENDERERS
  // ============================================================================
  function getSelectedArticle() {
    return state.articles.find(a => a.id === selectedArticleId) || null;
  }

  function syncUiFromState() {
    $('edNumber').value = state.editionNumber;
    $('edYear').value = state.year;
    $('edDate').value = state.issueDate;
    $('edLabel').value = state.issueLabel;
    $('edEditorialEnabled').checked = !!state.editorial.enabled;
    $('editorialFields').style.display = state.editorial.enabled ? 'block' : 'none';
    $('edEditorialTitle').value = state.editorial.title || '';
    $('edEditorialBody').value = state.editorial.body || '';

    const c = state.club || DEFAULT_CLUBINFO;
    const ci = c.clubInfo || DEFAULT_CLUBINFO.clubInfo;
    $('ciAgendaCount').value = c.agendaCount || 5;
    $('ciAgendaFullUrl').value = c.agendaFullUrl || '';
    $('ciPubTitle').value = c.publicationTitle || '';
    $('ciClubName').value = c.clubName || '';
    $('ciKicker').value = c.kicker || '';
    $('ciWebLabel').value = c.websiteLabel || '';
    $('ciWebUrl').value = c.websiteUrl || '';
    $('ciBredaTitle').value = ci.clubbaanTitle || '';
    $('ciBredaAddr').value = ci.clubbaanAddress || '';
    $('ciBestTitle').value = ci.clubavondenTitle || '';
    $('ciBestAddr').value = ci.clubavondenAddress || '';
    $('ciIban').value = ci.iban || '';
    $('ciArchiveNote').value = ci.archiveNote || '';
    $('ciArchiveLabel').value = ci.archiveLabel || '';
    $('ciArchiveUrl').value = ci.archiveUrl || '';

    renderArticleList();
    renderSelectedArticleForm();
    renderBoardEditor();
  }

  const PLACEMENT_LABELS = {
    auto: 'Automatisch',
    front_main: 'Voorpagina (hoofd)',
    front_bottom: 'Voorpagina (onderbalk)',
    page_sidebar: 'Binnenpagina (fotostrook)',
    page_twocol: 'Binnenpagina (2-koloms)',
    page_photogrid: 'Binnenpagina (fotoreportage)',
    page_stacked: 'Binnenpagina (gestapeld)'
  };

  function renderArticleList() {
    $('artCountBadge').textContent = state.articles.length;
    const host = $('articleList');
    if (!state.articles.length) {
      host.innerHTML = '<div class="field-hint">Nog geen artikelen. Klik op <strong>+ Nieuw artikel</strong> om te beginnen!</div>';
      return;
    }
    host.innerHTML = state.articles.map((art, idx) => {
      const info = autoLayoutInfo[art.id];
      const isFp = !!(art.frontpageWorthy || art.placement === 'front_main');
      const autoLabel = info ? info.roleLabel : (PLACEMENT_LABELS[art.placement || 'auto'] || 'Automatisch');
      const warnMsg = layoutWarnings.artMessages.get(art.id);
      const isArtLocked = !!(art.lockedPageId || (state.frontPageLocked && art.lockedFrontRole));
      return `
      <div class="art-list-item ${art.id === selectedArticleId ? 'selected' : ''}" data-art-id="${art.id}" draggable="true" title="Klik om te bewerken — of sleep naar een pagina in het voorbeeld">
        <div class="art-list-meta">
          <div class="art-list-title" style="display:flex; align-items:center; gap:5px;">
            <span style="overflow:hidden; text-overflow:ellipsis;">${idx + 1}. ${escHtml(art.title || 'Nieuw artikel')}</span>
            ${warnMsg ? `<span class="warn-bang" title="${escHtml(warnMsg)}">!</span>` : ''}
          </div>
          <div class="art-list-sub">
            ${art.category ? categoryPillHtml(art.category) : ''}
            <span class="auto-layout-pill">${escHtml(autoLabel)}${isArtLocked ? ' 🔒' : ''}</span>
            ${art.photos?.length ? `<span>• ${art.photos.length} foto${art.photos.length === 1 ? '' : '\'s'}</span>` : ''}
            ${art.author ? `<span>• ${escHtml(art.author)}</span>` : ''}
          </div>
          ${warnMsg ? `<div style="font-size:0.69rem; color:#B45309; font-weight:600; margin-top:3px;">! ${escHtml(warnMsg)}</div>` : ''}
        </div>
        <div class="art-list-btns">
          <button class="icon-btn" type="button" data-move="-1" data-id="${art.id}" title="Omhoog">↑</button>
          <button class="icon-btn" type="button" data-move="1" data-id="${art.id}" title="Omlaag">↓</button>
          <button class="icon-btn del" type="button" data-del="${art.id}" title="Verwijderen">✕</button>
        </div>
      </div>
    `;
    }).join('');
  }

  function renderSelectedArticleForm() {
    const art = getSelectedArticle();
    const wrap = $('articleEditorWrap');
    if (!art) {
      wrap.style.display = 'none';
      return;
    }
    wrap.style.display = 'block';
    $('artTitle').value = art.title || '';
    $('artCategory').value = art.category ?? 'Clubnieuws';
    $('artKicker').value = art.kicker || '';
    $('artAuthor').value = art.author || '';
    $('artPlacement').value = art.placement || 'auto';
    $('artSectionTitle').value = art.sectionTitle || '';
    $('artNewPage').checked = !!art.newPage;
    $('artBody').value = art.body || '';
    const isInner = !['front_main', 'front_bottom'].includes(art.placement);
    $('innerPageOptions').style.display = isInner ? 'grid' : 'none';

    const sb = art.sideBox || { enabled: false, title: '', items: '' };
    $('artHasSideBox').checked = !!sb.enabled;
    $('artSideBoxFields').style.display = sb.enabled ? 'block' : 'none';
    $('artSideBoxTitle').value = sb.title || '';
    $('artSideBoxItems').value = sb.items || '';

    aiLastNote = '';
    const undoBtn = $('btnAiUndo');
    if (undoBtn) undoBtn.style.display = aiUndoMap[art.id] ? 'inline-flex' : 'none';
    updateAiStatusLine();

    renderPhotoEditorList(art);
  }

  const PHOTO_POS_OPTIONS = [
    ['auto', 'Automatisch'],
    ['top', 'Boven tekst (breed)'],
    ['float_right', 'Rechts naast tekst'],
    ['float_left', 'Links naast tekst'],
    ['below', 'Onder tekst'],
    ['sidebar', 'In fotostrook rechts']
  ];

  const PHOTO_CUTOUT_OPTIONS = [
    ['rounded', 'Afgerond (standaard)'],
    ['wide', 'Breedbeeld (16:9)'],
    ['square', 'Vierkant (1:1)'],
    ['circle', 'Rond (cirkel)'],
    ['arch', 'Boog (station)'],
    ['angled', 'Schuin kader'],
    ['polaroid', 'Fotokaart (wit kader)'],
    ['contain', 'Volledig (flyer / QR)']
  ];

  function renderPhotoEditorList(art) {
    const host = $('photoEditorList');
    const photos = art.photos || [];
    if (!photos.length) {
      host.innerHTML = '';
      return;
    }
    host.innerHTML = photos.map((ph, idx) => {
      const pos = ph.position || 'auto';
      const cutout = ph.cutout || (ph.fit === 'contain' ? 'contain' : 'rounded');
      const isUnplaced = layoutWarnings.hiddenPhotoIds.has(ph.id);
      const posOpts = PHOTO_POS_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${pos === val ? 'selected' : ''}>${lbl}</option>`).join('');
      const cutOpts = PHOTO_CUTOUT_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${cutout === val ? 'selected' : ''}>${lbl}</option>`).join('');
      return `
      <div class="photo-editor-card ${isUnplaced ? 'photo-unplaced' : ''}" data-photo-idx="${idx}">
        <div class="photo-thumb-wrap thumb-cutout-${cutout}">
          <img src="${ph.dataUrl}" alt="Thumbnail" style="object-position:center ${Math.round((ph.cropBiasY ?? 0.45) * 100)}%;" />
        </div>
        <div class="photo-controls">
          <div class="photo-cap-row">
            <input type="text" data-ph-field="caption" value="${escHtml(ph.caption || '')}" placeholder="Bijschrift (vrij aanpasbaar)..." style="font-size:0.78rem; padding:5px 7px;" />
            <button class="btn-cap-ai" type="button" data-ph-autocap="${idx}" title="Genereer automatisch een nieuw bijschrift (je kunt het daarna vrij aanpassen)">✨</button>
            <button class="icon-btn del" type="button" data-ph-del="${idx}" title="Verwijder foto">✕</button>
          </div>
          ${isUnplaced ? '<div class="photo-unplaced-tag">! Foto kan niet geplaatst worden op huidige aantal pagina\'s</div>' : ''}
          <div class="photo-opts-grid">
            <label class="photo-opt-field">
              <span>Plaatsing</span>
              <select data-ph-field="position">${posOpts}</select>
            </label>
            <label class="photo-opt-field">
              <span>Vorm / cut-out</span>
              <select data-ph-field="cutout">${cutOpts}</select>
            </label>
          </div>
          <div class="expert-only">
            <div class="slider-row">
              <span>Hoogte</span>
              <input type="range" min="30" max="90" step="2" data-ph-field="heightMm" value="${ph.heightMm || 48}" />
              <span>${ph.heightMm || 48}mm</span>
            </div>
            <div class="slider-row">
              <span>Uitsnede</span>
              <input type="range" min="0" max="100" step="5" data-ph-field="cropBiasY" value="${Math.round((ph.cropBiasY ?? 0.45) * 100)}" />
              <span>${Math.round((ph.cropBiasY ?? 0.45) * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    `;
    }).join('');
  }

  function renderBoardEditor() {
    const host = $('boardEditorList');
    host.innerHTML = (state.club.board || []).map((m, idx) => `
      <div class="mini-row" data-board-idx="${idx}">
        <input type="text" data-b-field="role" value="${escHtml(m.role)}" placeholder="Functie" />
        <input type="text" data-b-field="name" value="${escHtml(m.name)}" placeholder="Naam" />
        <input type="text" data-b-field="email" value="${escHtml(m.email)}" placeholder="E-mail" />
        <button class="icon-btn del" type="button" data-b-del="${idx}" title="Verwijderen">✕</button>
      </div>
    `).join('');
  }

  function addNewArticle() {
    const art = {
      id: makeId('art'),
      title: 'Nieuw artikel',
      category: 'Clubnieuws',
      kicker: '',
      author: ghConfig.author || '',
      frontpageWorthy: state.articles.length === 0,
      placement: 'auto',
      sectionTitle: '',
      newPage: false,
      body: 'Typ hier de tekst van je artikel. Gebruik een lege regel voor een nieuwe alinea.',
      sideBox: { enabled: false, title: '', items: '' },
      photos: [],
      updatedAt: new Date().toISOString()
    };
    state.articles.push(art);
    selectedArticleId = art.id;
    saveState();
    switchTab('artikelen');
    renderArticleList();
    renderSelectedArticleForm();
    renderPreview();
    requestAnimationFrame(() => scrollPreviewToArticle(art.id, true));
    $('artTitle').focus();
    $('artTitle').select();
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-body').forEach(b => b.classList.toggle('active', b.id === `tab-${tabName}`));
  }

  function insertFormatting(targetId, fmt) {
    const ta = $(targetId);
    if (!ta) return;
    const start = ta.selectionStart, end = ta.selectionEnd;
    const sel = ta.value.slice(start, end) || (fmt === 'link' ? 'Bekijk op de website →' : 'tekst');
    let rep = sel;
    if (fmt === 'bold') rep = `**${sel}**`;
    else if (fmt === 'italic') rep = `*${sel}*`;
    else if (fmt === 'link') {
      const url = prompt('Plak de website-URL:', 'https://www.stoomgroepzuid.nl');
      if (!url) return;
      rep = `[${sel}](${url.trim()})`;
    } else if (fmt === 'bullet') rep = `\n- ${sel}\n- Tweede punt\n`;
    else if (fmt === 'number') rep = `\n1. ${sel}\n2. Tweede punt\n`;
    ta.setRangeText(rep, start, end, 'end');
    ta.dispatchEvent(new Event('input'));
    ta.focus();
  }

  async function regeneratePhotoCaption(photoIdx, opts = {}) {
    const art = getSelectedArticle();
    if (!art || !art.photos || !art.photos[photoIdx]) return;
    const ph = art.photos[photoIdx];
    const btn = document.querySelector(`[data-ph-autocap="${photoIdx}"]`);
    if (btn) btn.disabled = true;

    let usedGemini = false;
    const prevAutoCap = ph.caption || '';

    if (aiGeminiKey) {
      try {
        const aiCap = await generateGeminiPhotoCaption(art, ph);
        // Overschrijf niet als de gebruiker intussen zelf al iets anders getypt heeft tijdens async upload
        if (!opts.onlyIfUnchanged || ph.caption === prevAutoCap) {
          ph.caption = aiCap;
          usedGemini = true;
        }
      } catch (err) {
        console.warn('Gemini Vision bijschrift mislukt, val terug op offline voorstel:', err);
      }
    }

    if (!usedGemini && !opts.geminiOnly) {
      ph._capVariant = ((ph._capVariant ?? -1) + 1);
      ph.caption = generateOfflinePhotoCaption(art, ph, ph._capVariant);
    }

    if (btn) btn.disabled = false;
    art.updatedAt = new Date().toISOString();
    saveState();

    // Werk tekstveld direct bij (zonder de rest van de kaart te laten verspringen)
    const card = document.querySelector(`#photoEditorList [data-photo-idx="${photoIdx}"]`);
    const capInput = card ? card.querySelector('[data-ph-field="caption"]') : null;
    if (capInput && document.activeElement !== capInput) {
      capInput.value = ph.caption;
    }
    renderPreview();

    if (!opts.silent) {
      showToast(usedGemini
        ? 'AI-bijschrift gegenereerd op basis van je foto — pas gerust aan!'
        : 'Bijschriftvoorstel ingevuld — je kunt het direct aanpassen!');
    }
  }

  async function handlePhotoFiles(fileList) {
    const art = getSelectedArticle();
    if (!art) return;
    const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    showToast(`Bezig met verwerken van ${files.length} foto('s)...`);
    const addedIndices = [];
    for (const f of files) {
      try {
        const res = await compressImageFile(f, 1400, 0.88);
        const newPh = {
          id: makeId('ph'),
          dataUrl: res.dataUrl,
          origName: f.name || '',
          aspect: res.aspect || 'wide',
          position: 'auto',
          cutout: 'rounded',
          caption: '',
          _capVariant: 0,
          heightMm: 48,
          cropBiasY: 0.45,
          fit: 'cover'
        };
        // Genereer direct een bewerkbaar start-bijschrift
        newPh.caption = generateOfflinePhotoCaption(art, newPh, 0);
        art.photos.push(newPh);
        addedIndices.push(art.photos.length - 1);
      } catch (err) {
        console.error(err);
      }
    }
    art.updatedAt = new Date().toISOString();
    const addedIds = addedIndices.map(i => art.photos[i]?.id).filter(Boolean);
    autoFitArticlePhotosOnLivePreview(art.id, addedIds);
    saveState();
    renderArticleList();
    renderPhotoEditorList(art);
    renderPreview();
    showToast(`${addedIndices.length} foto('s) toegevoegd en netjes passend geplaatst!`);

    // Als een Gemini API-sleutel actief is, verfijn het bijschrift automatisch door Gemini echt naar de foto te laten kijken!
    if (aiGeminiKey && addedIndices.length > 0) {
      for (const idx of addedIndices) {
        regeneratePhotoCaption(idx, { silent: true, geminiOnly: true, onlyIfUnchanged: true });
      }
    }
  }

  async function handleMergeArticleFiles(fileList) {
    const files = Array.from(fileList || []);
    let added = 0, updated = 0;
    for (const f of files) {
      try {
        const txt = await f.text();
        const obj = JSON.parse(txt);
        const list = obj.sgzArticle ? [obj.sgzArticle] : (Array.isArray(obj.articles) ? obj.articles : (obj.title ? [obj] : []));
        for (const art of list) {
          if (!art.id) art.id = makeId('art');
          const idx = state.articles.findIndex(x => x.id === art.id);
          if (idx >= 0) { state.articles[idx] = art; updated++; }
          else { state.articles.push(art); added++; }
          selectedArticleId = art.id;
        }
      } catch (err) {
        console.error(err);
      }
    }
    if (added + updated > 0) {
      saveState();
      syncUiFromState();
      renderPreview();
      showToast(`Samengevoegd: ${added} nieuw, ${updated} bijgewerkt!`);
    } else {
      showToast('Geen geldig SGZ artikelbestand herkend.');
    }
  }

  // ============================================================================
  // EENVOUDIG / EXPERT WEERGAVE
  // ============================================================================
  function setUiMode(mode) {
    uiMode = (mode === 'expert') ? 'expert' : 'simple';
    const isSimple = uiMode === 'simple';
    document.body.classList.toggle('mode-simple', isSimple);
    const btnS = $('btnModeSimple');
    const btnE = $('btnModeExpert');
    if (btnS) btnS.classList.toggle('active', isSimple);
    if (btnE) btnE.classList.toggle('active', !isSimple);
    try { localStorage.setItem(UI_MODE_KEY, uiMode); } catch (_) {}

    if (isSimple) {
      const activeBtn = document.querySelector('.tab-btn.active');
      if (activeBtn && ['agenda', 'samenwerken'].includes(activeBtn.dataset.tab)) {
        switchTab('artikelen');
      }
    }
    requestAnimationFrame(applyZoom);
  }

  // ============================================================================
  // AUTOMATISCH AANVULLEN / HERSCHRIJVEN (OFFLINE + OPTIONELE GOOGLE GEMINI AI)
  // ============================================================================
  function updateAiStatusLine(customHtml = null) {
    const el = $('aiAssistStatus');
    if (!el) return;
    if (customHtml !== null) {
      el.innerHTML = customHtml;
      return;
    }
    const art = getSelectedArticle();
    const m = art ? articlePageMetrics[art.id] : null;
    const engine = aiGeminiKey
      ? '<strong style="color:#166534;">✓ Gemini AI actief</strong>'
      : 'Offline basis-modus • <a href="#" data-open-ai-setup="1" style="color:var(--slate-deep); font-weight:700;">Gemini AI instellen (gratis) →</a>';

    if (!m) {
      el.innerHTML = engine;
      return;
    }
    if (m.overflow) {
      el.innerHTML = `Pagina ${m.pageNum} loopt net over — klik op <strong>Kort iets in</strong>. • ${engine}`;
    } else if (Math.min(m.usedPct, m.colUsedPct ?? m.usedPct) < 84) {
      const shownPct = Math.min(m.usedPct, m.colUsedPct ?? m.usedPct);
      el.innerHTML = `Pagina ${m.pageNum} heeft nog ruimte vrij (${shownPct}% gevuld) — klik op <strong>Vul aan tot pagina vol is</strong>. • ${engine}`;
    } else {
      el.innerHTML = `Pagina ${m.pageNum} is <strong>${m.usedPct}% gevuld ✓</strong> — klik op <strong>Herschrijf vlotter</strong> om de tekst extra strak te maken. • ${engine}`;
    }
  }

  function cleanDutchProse(raw) {
    let txt = String(raw || '').replace(/\r\n?/g, '\n').trim();
    if (!txt) return '';

    // Bescherm URL's en markdown-links tijdens opschonen
    const protectedTokens = [];
    txt = txt.replace(/(\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)\],;]+|www\.[^\s)\],;]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, (m) => {
      protectedTokens.push(m);
      return `@@TOK${protectedTokens.length - 1}@@`;
    });

    // Veelvoorkomende spelfouten & typografische slordigheden
    const fixes = [
      [/\bstoomgroep\s+zuid\b/gi, 'Stoomgroep Zuid'],
      [/\bs\.g\.z\.\s*nieuws\b/gi, 'S.G.Z. Nieuws'],
      [/\bclub\s+avond(en)?\b/gi, 'clubavond$1'],
      [/\brij\s+dag(en)?\b/gi, 'rijdag$1'],
      [/\bwerk\s+dag(en)?\b/gi, 'werkdag$1'],
      [/\bmodel\s+stoom\b/gi, 'modelstoom'],
      [/\bclub\s+baan\b/gi, 'clubbaan'],
      [/\bclub\s+huis\b/gi, 'clubhuis'],
      [/\bieedereen\b/gi, 'iedereen'],
      [/\bmischien\b/gi, 'misschien'],
      [/\beigenlijkk\b/gi, 'eigenlijk'],
      [/\bbedanktt\b/gi, 'bedankt'],
      [/\bgezelig(e)?\b/gi, 'gezellig$1']
    ];
    for (const [re, rep] of fixes) txt = txt.replace(re, rep);

    // Dubbele spaties en ontbrekende spaties na leestekens (behalve cijfers & afkortingen)
    txt = txt
      .split('\n')
      .map(line => {
        let l = line.replace(/[ \t]{2,}/g, ' ').trim();
        l = l.replace(/([,;!?])([A-Za-zÀ-ÿ])/g, '$1 $2');
        l = l.replace(/([a-zà-ÿ]{3,})\.([A-ZÀ-Ý])/g, '$1. $2');
        l = l.replace(/\s+([,.;!?])/g, '$1');
        // Hoofdletter aan het begin van een normale alinea
        if (l && !/^[-*•\d]/.test(l) && !/^@@TOK/.test(l)) {
          l = l.charAt(0).toUpperCase() + l.slice(1);
        }
        return l;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');

    // Lange lap tekst zonder witregels netjes opsplitsen in leesbare alinea's (2-3 zinnen)
    const paras = txt.split(/\n\n+/);
    const outParas = [];
    for (const p of paras) {
      if (p.length > 340 && !/^[-*•\d]/.test(p) && !p.includes('\n')) {
        const sentences = p.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
        if (sentences && sentences.length >= 4) {
          const half = Math.ceil(sentences.length / 2);
          outParas.push(sentences.slice(0, half).join('').trim());
          outParas.push(sentences.slice(half).join('').trim());
          continue;
        }
      }
      outParas.push(p);
    }
    txt = outParas.join('\n\n');

    // Zorg dat laatste alinea (geen lijst/token) netjes eindigt met een leesteken
    if (txt && !/[.!?:"”)]$/.test(txt) && !/@@TOK\d+@@$/.test(txt)) {
      txt += '.';
    }

    // Zet beschermde tokens terug
    txt = txt.replace(/@@TOK(\d+)@@/g, (_, idx) => protectedTokens[+idx] || '');
    return txt;
  }

  function shortenDutchProse(raw) {
    let txt = cleanDutchProse(raw);
    const fillerPairs = [
      [/\b[Ii]n ieder geval\s+/g, ''],
      [/\b[Oo]p dit moment\b/g, 'nu'],
      [/\b[Mm]et betrekking tot\b/g, 'over'],
      [/\b[Ii]n verband met\b/g, 'vanwege'],
      [/\b[Zz]oals jullie (allemaal )?weten,?\s+/g, ''],
      [/\b[Hh]et is zo dat\s+/g, ''],
      [/\b[Bb]ij deze willen wij\b/g, 'Wij'],
      [/\b[Hh]eel erg\s+/g, 'erg '],
      [/\b[Ee]igenlijk\s+/g, ''],
      [/\b[Nn]atuurlijk\s+/g, '']
    ];
    for (const [re, rep] of fillerPairs) txt = txt.replace(re, rep);
    txt = txt.replace(/[ \t]{2,}/g, ' ').replace(/^\s+/gm, '').replace(/\n{3,}/g, '\n\n').trim();
    // Hoofdletter herstellen na eventueel weggevallen beginwoord
    txt = txt.split('\n\n').map(p => (p && /^[a-zà-ÿ]/.test(p) ? p.charAt(0).toUpperCase() + p.slice(1) : p)).join('\n\n');
    return txt;
  }

  function getFillCandidates(art) {
    const webUrl = state.club?.websiteUrl || 'https://www.stoomgroepzuid.nl';
    const webLbl = state.club?.websiteLabel || 'www.stoomgroepzuid.nl';
    const bredaAddr = state.club?.clubInfo?.clubbaanAddress || 'Reeptiend 23 in Breda';
    const bestAddr = state.club?.clubInfo?.clubavondenAddress || 'De Kadans in Best';

    const byCat = {
      Rijdag: [
        `Naast het rijden zelf blijft een rijdag op onze clubbaan aan de ${bredaAddr} natuurlijk vooral een mooi moment om elkaar weer te spreken, elkaars modellen van dichtbij te bekijken en ervaringen uit te wisselen over techniek, onderhoud en nieuwe projecten.`,
        `Heb je zelf mooie foto's of een kort filmpje gemaakt tijdens deze rijdag? Deel ze gerust met de redactie of bekijk de laatste verslagen en data van komende rijdagen op [${webLbl} →](${webUrl}).`,
        `Ook leden zonder rijdend model — of met een project dat nog op de werkbank staat — zijn op iedere rijdag van harte welkom om langs te komen voor een kop koffie en een goed gesprek langs het spoor.`
      ],
      Werkdag: [
        `Dankzij de gezamenlijke inzet op deze werkdagen houden we de clubbaan, de opstallen en het omliggende terrein in topconditie, zodat iedereen het hele seizoen veilig en met plezier kan rijden.`,
        `Veel handen maken licht werk — en tussendoor is er natuurlijk altijd tijd voor koffie en gezelligheid in het clubhuis. De volgende geplande werkdagen vind je terug in de agenda op pagina 1 en op [${webLbl} →](${webUrl}).`,
        `Wil je een volgende keer ook een uurtje of ochtend meehelpen bij de baanwerkgroep? Loop gerust eens binnen of meld je aan bij de baanwerkgroep; elke helpende hand is meer dan welkom!`
      ],
      Evenement: [
        `Zulke dagen laten precies zien waar **Stoomgroep Zuid** voor staat: vakmanschap, techniek die tot leven komt en het plezier om onze mooie hobby met elkaar én met belangstellenden te delen.`,
        `Wil je bij de volgende bijeenkomst of stoomdag ook van de partij zijn met een model of als bezoeker? Houd de clubagenda in dit blad en [${webLbl} →](${webUrl}) in de gaten voor de actuele tijden en bijzonderheden.`,
        `Namens het bestuur en de organisatie veel dank aan iedereen die heeft meegeholpen bij de voorbereiding, opbouw en uitvoering van dit evenement.`
      ],
      Clubavond: [
        `Onze clubavonden in ${bestAddr} zijn dé plek om rustig bij te praten, tekeningen of onderdelen mee te nemen en samen ideeën op te doen voor je eigen werkplaatsproject.`,
        `Neem gerust een onderdeel, gereedschap of een model in aanbouw mee naar de volgende clubavond — juist het samen meedenken en ervaringen delen maakt deze avonden zo waardevol.`,
        `De eerstvolgende clubavonden staan overzichtelijk vermeld in de agenda op de voorpagina en in de online agenda op [${webLbl} →](${webUrl}).`
      ],
      Bezoek: [
        `Een uitstapje of gastbezoek bij een collega-vereniging levert altijd weer frisse inspiratie op — van slimme technische oplossingen op de baan tot gezellige nieuwe contacten binnen de modelstoomwereld.`,
        `Heb je zelf een tip voor een mooi bezoek of een evenement waar we met een groepje leden van **Stoomgroep Zuid** naartoe kunnen? Laat het gerust weten tijdens de volgende clubavond of rijdag!`,
        `Meer impressies en aankondigingen van komende activiteiten vind je zoals altijd op [${webLbl} →](${webUrl}).`
      ],
      Clubnieuws: [
        `Binnen **Stoomgroep Zuid** gebeurt er het hele jaar door van alles — zowel op de clubbaan in Breda als in de werkplaatsen thuis en tijdens onze clubavonden in Best.`,
        `Heb je zelf een leuk bericht, een technische tip of een verslagje van jouw bouwproject voor de volgende uitgave van **S.G.Z. Nieuws**? Stuur het gerust met een paar foto's naar de redactie!`,
        `Voor het meest actuele verenigingsnieuws, fotoalbums en de volledige kalender kun je altijd terecht op [${webLbl} →](${webUrl}).`
      ]
    };

    const list = byCat[art.category] || byCat.Clubnieuws;
    const lowerBody = (art.body || '').toLowerCase();
    // Filter zinnen eruit die (grotendeels) al in het artikel staan
    return list.filter(p => {
      const probe = p.replace(/[*[\]()]/g, '').slice(0, 42).toLowerCase();
      return !lowerBody.includes(probe);
    });
  }

  async function callGeminiRewrite(art, mode, metrics) {
    const pct = metrics ? Math.min(metrics.usedPct, metrics.colUsedPct ?? metrics.usedPct) : 75;
    const isOver = metrics ? metrics.overflow : false;
    const curWords = (art.body || '').trim().split(/\s+/).filter(Boolean).length;

    let goalText = '';
    if (mode === 'fill') {
      const freePct = Math.max(0, 92 - pct);
      const extraWords = Math.min(130, Math.max(35, Math.round(freePct * 3.5)));
      goalText = `DOEL: BEHOUD de volledige bestaande tekst (maak hem NOOIT korter dan de huidige ${curWords} woorden!) en vul het artikel natuurlijk aan met ongeveer ${extraWords} extra woorden (totaal circa ${curWords + extraWords} woorden, huidige paginavulling is ${pct}%, doel ~90–94%). BELANGRIJK: verzin GEEN valse feiten, namen, data of cijfers — vul uitsluitend aan met natuurlijke overgangen, sfeer, context over de hobby/vereniging en een warme afsluiting.`;
    } else if (mode === 'shorten') {
      const targetShort = Math.max(18, Math.round(curWords * 0.75));
      goalText = `DOEL: Kort de tekst DUIDELIJK met 20–25% in (van ${curWords} naar circa ${targetShort} woorden — het resultaat MOET strikt minder woorden hebben dan ${curWords}!) zodat het artikel compacter en vlotter leest, zonder belangrijke feiten, namen, data of links te verliezen.`;
    } else {
      goalText = `DOEL: Herschrijf de tekst zodat hij vloeiender, warmer en professioneler leest voor het clubblad (houd ongeveer dezelfde lengte aan, ±10%). Verdeel in prettige alinea's van 2–3 zinnen en behoud alle feiten, namen, data en markdown-links.`;
    }

    const prompt = [
      'Je bent eindredacteur van S.G.Z. Nieuws, het clubblad van modelstoom- en modelspoorvereniging N.V.M. Stoomgroep Zuid (clubbaan in Breda, clubavonden in Best).',
      'Schrijf in warm, toegankelijk, hedendaags Nederlands.',
      goalText,
      'Geef UITSLUITEND de nieuwe artikeltekst terug (géén titel erboven, géén inleiding zoals "Hier is de tekst", géén aanhalingstekens eromheen).',
      'Gebruik een lege regel tussen alinea\'s. Markdown **vet**, *cursief* en [linktekst](url) zijn toegestaan.',
      '',
      `Titel van het artikel: ${art.title || '(zonder titel)'}`,
      `Categorie: ${art.category || 'Clubnieuws'}`,
      `Auteur: ${art.author || 'Redactie'}`,
      '',
      'Huidige artikeltekst:',
      art.body || '(nog leeg — schrijf een kort, warm startartikel passend bij de titel en categorie)'
    ].join('\n');

    const { text } = await fetchGeminiGenerate([{ text: prompt }], 0.55);
    return text;
  }

  async function testGeminiConnection() {
    const out = $('aiTestResult');
    const btn = $('btnTestGemini');
    aiGeminiKey = ($('aiGeminiKey')?.value || '').trim();
    try { localStorage.setItem(AI_KEY_STORAGE, aiGeminiKey); } catch (_) {}
    if (!aiGeminiKey) {
      if (out) out.innerHTML = '<span style="color:#B91C1C; font-weight:600;">Plak eerst een Gemini API-sleutel (begint met AIza...) hierboven.</span>';
      return;
    }
    if (btn) btn.disabled = true;
    if (out) out.innerHTML = '<span style="color:var(--ink-soft);">Verbinding met Google Gemini testen...</span>';
    try {
      const res = await fetchGeminiGenerate([{ text: 'Antwoord met alleen het woord: Gelukt' }], 0.1);
      if (out) out.innerHTML = `<span style="color:#166534; font-weight:700;">✓ Verbonden met Google Gemini (${escHtml(res.model)})! De AI-schrijfhulp en fotobijschriften werken nu direct.</span>`;
      updateAiStatusLine();
      showToast('Google Gemini AI is actief!');
    } catch (err) {
      if (out) out.innerHTML = `<span style="color:#B91C1C; font-weight:600;">✕ Verbinding mislukt: ${escHtml(err.message)}</span>`;
      showToast('Verbinding met Gemini mislukt — controleer je API-sleutel.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function renderAndMeasureSync() {
    elPreviewStage.innerHTML = buildAllPagesHtml();
    applyZoom();
    measurePageFills();
  }

  function setAiButtonsDisabled(disabled) {
    ['btnAiFillPage', 'btnAiRewrite', 'btnAiShorten'].forEach(id => {
      const b = $(id);
      if (b) b.disabled = disabled;
    });
  }

  async function runAiAssist(mode) {
    const art = getSelectedArticle();
    if (!art || aiBusy) return;

    aiBusy = true;
    setAiButtonsDisabled(true);

    // Bewaar snapshot voor 1-klik ongedaan maken
    aiUndoMap[art.id] = {
      body: art.body || '',
      photoHeights: (art.photos || []).map(p => p.heightMm || 48)
    };
    const undoBtn = $('btnAiUndo');
    if (undoBtn) undoBtn.style.display = 'inline-flex';

    // Zorg voor actuele paginameting vóór bewerking
    renderAndMeasureSync();
    const beforeM = articlePageMetrics[art.id] || { pageNum: 1, usedPct: 70, overflow: false };
    const origBody = art.body || '';
    const beforeWords = countWords(origBody);
    let usedGemini = false;
    let fallbackReason = '';

    if (aiGeminiKey) {
      updateAiStatusLine('<strong>Gemini AI is aan het schrijven...</strong>');
      try {
        let aiText = await callGeminiRewrite(art, mode, beforeM);
        let aiW = countWords(aiText);
        // Strikte richting-bewaking: 'fill' mag nooit korter worden, 'shorten' nooit langer!
        if (mode === 'fill' && aiW <= beforeWords + 4) {
          aiText = await callGeminiSmallAdjust(art, 'lengthen', beforeM, `LET OP: Je vorige antwoord had maar ${aiW} woorden. Maak het echt langer dan ${beforeWords} woorden!`);
          aiW = countWords(aiText);
        } else if (mode === 'shorten' && aiW >= beforeWords - 3) {
          aiText = await callGeminiSmallAdjust(art, 'shorten', beforeM, `LET OP: Je vorige antwoord had nog ${aiW} woorden. Kort echt zichtbaar in tot minder dan ${beforeWords} woorden!`);
          aiW = countWords(aiText);
        }
        const okDir = mode === 'rewrite'
          || (mode === 'fill' && aiW > beforeWords)
          || (mode === 'shorten' && aiW < beforeWords);
        if (aiText && okDir) {
          art.body = aiText;
          usedGemini = true;
        }
      } catch (err) {
        console.warn('Gemini AI fout, schakel over naar offline schrijfhulp:', err);
        fallbackReason = err.message;
      }
    }

    if (!usedGemini) {
      if (mode === 'rewrite') {
        if (!art.body || !art.body.trim()) {
          const cands = getFillCandidates(art);
          art.body = cands[0] || 'Schrijf een paar steekwoorden over het onderwerp en klik opnieuw om het artikel aan te vullen.';
        } else {
          art.body = cleanDutchProse(art.body);
        }
      } else if (mode === 'shorten') {
        art.body = offlineShortenTextVisibly(origBody);
        if (art.photos && art.photos.length && (beforeM.overflow || beforeM.usedPct > 94)) {
          art.photos.forEach(p => { p.heightMm = Math.max(34, (p.heightMm || 48) - 6); });
        }
      } else if (mode === 'fill') {
        art.body = offlineLengthenTextVisibly(art, origBody);
        renderAndMeasureSync();
        let curM = articlePageMetrics[art.id] || beforeM;
        const effFill = (m) => Math.min(m.usedPct, m.colUsedPct ?? m.usedPct);
        if (art.photos && art.photos.length && !curM.overflow && effFill(curM) < 88) {
          const prevH = art.photos.map(p => p.heightMm || 48);
          art.photos.forEach(p => { p.heightMm = Math.min(64, (p.heightMm || 48) + 8); });
          renderAndMeasureSync();
          curM = articlePageMetrics[art.id] || curM;
          if (curM.overflow) {
            art.photos.forEach((p, idx) => { p.heightMm = prevH[idx]; });
            renderAndMeasureSync();
          }
        }
      }
    } else {
      // Ook na Gemini AI: subtiele fotobalans bij fill/shorten indien nodig
      renderAndMeasureSync();
      const postM = articlePageMetrics[art.id] || beforeM;
      if (mode === 'fill' && art.photos?.length && !postM.overflow && postM.usedPct < 84) {
        art.photos.forEach(p => { p.heightMm = Math.min(62, (p.heightMm || 48) + 6); });
      } else if (mode === 'shorten' && art.photos?.length && postM.overflow) {
        art.photos.forEach(p => { p.heightMm = Math.max(34, (p.heightMm || 48) - 6); });
      }
    }

    // Ultieme richting-veiligheidscheck
    if (mode === 'fill' && countWords(art.body) < beforeWords) {
      art.body = origBody;
    } else if (mode === 'shorten' && countWords(art.body) > beforeWords) {
      art.body = offlineShortenTextVisibly(origBody);
    }

    art.updatedAt = new Date().toISOString();
    $('artBody').value = art.body;
    saveState();
    renderArticleList();
    renderPhotoEditorList(art);
    renderAndMeasureSync();

    const afterM = articlePageMetrics[art.id] || beforeM;
    const beforeShow = Math.min(beforeM.usedPct, beforeM.colUsedPct ?? beforeM.usedPct);
    const afterShow = Math.min(afterM.usedPct, afterM.colUsedPct ?? afterM.usedPct);
    const viaLabel = usedGemini
      ? 'via Gemini AI'
      : (fallbackReason ? `offline — Gemini fout: ${escHtml(fallbackReason)}` : 'offline basis-modus');
    const changed = (art.body || '') !== (aiUndoMap[art.id]?.body || '');
    let summary = '';
    if (!usedGemini && !aiGeminiKey && !changed) {
      summary = `Geen tekstwijziging in offline basis-modus (tekst/pagina staat al vol). Voor echte AI-herschrijving: <a href="#" data-open-ai-setup="1" style="color:var(--slate-deep); font-weight:700;">Gemini AI instellen (gratis) →</a>`;
    } else if (mode === 'fill') {
      summary = `Aangevuld (${viaLabel}): pagina ${afterM.pageNum} is nu <strong>${afterShow}%</strong> gevuld (was ${beforeShow}%).`;
    } else if (mode === 'shorten') {
      summary = `Ingekort (${viaLabel}): pagina ${afterM.pageNum} is nu <strong>${afterShow}%</strong> gevuld (was ${beforeShow}%).`;
    } else {
      summary = `Vlotter herschreven (${viaLabel}) — alinea's en opmaak strakgetrokken.`;
    }
    aiLastNote = summary;
    aiBusy = false;
    setAiButtonsDisabled(false);
    updateAiStatusLine(summary);
    showToast(usedGemini ? 'Artikel bijgewerkt met Gemini AI!' : 'Artikel automatisch bijgewerkt! (Klik op Ongedaan maken om terug te zetten)');
  }

  function undoAiAssist() {
    const art = getSelectedArticle();
    if (!art || !aiUndoMap[art.id]) return;
    const snap = aiUndoMap[art.id];
    art.body = snap.body;
    if (art.photos && snap.photoHeights) {
      art.photos.forEach((p, idx) => {
        if (snap.photoHeights[idx] != null) p.heightMm = snap.photoHeights[idx];
      });
    }
    delete aiUndoMap[art.id];
    aiLastNote = '';
    $('artBody').value = art.body;
    const undoBtn = $('btnAiUndo');
    if (undoBtn) undoBtn.style.display = 'none';
    saveState();
    renderPhotoEditorList(art);
    renderAndMeasureSync();
    updateAiStatusLine('Originele tekst hersteld.');
    showToast('Originele tekst teruggezet.');
  }

  // ============================================================================
  // ✏️ DIRECT BIJSCHRIFT BEWERKEN DOOR OP EEN FOTO IN HET VOORBEELD TE KLIKKEN
  // ============================================================================
  let quickCaptionCtx = null; // { art, ph, photoIdx, prevCaption }

  function findPhotoById(photoId) {
    for (const art of (state.articles || [])) {
      const idx = (art.photos || []).findIndex(p => p.id === photoId);
      if (idx >= 0) return { art, ph: art.photos[idx], photoIdx: idx };
    }
    return null;
  }

  function applyLiveCaptionDom(photoId, captionText, cutout) {
    const fig = elPreviewStage?.querySelector(`[data-preview-photo-id="${CSS.escape(photoId)}"]`);
    if (!fig) return;
    let capEl = fig.querySelector('.sgz-photo-cap');
    const clean = String(captionText || '').trim();
    if (!clean) {
      if (capEl) capEl.remove();
      return;
    }
    if (!capEl) {
      capEl = document.createElement('figcaption');
      capEl.className = 'sgz-photo-cap';
      fig.appendChild(capEl);
    }
    const isCircle = cutout === 'circle';
    const prefix = (cutout === 'polaroid' || isCircle) ? '' : '— ';
    capEl.textContent = `${prefix}${clean}`;
  }

  function openQuickCaptionPopover(photoId, anchorEl) {
    const found = findPhotoById(photoId);
    const pop = $('photoCaptionPopover');
    const inp = $('qcInput');
    if (!found || !pop || !inp) return;

    // Als er nog een andere open stond, sla die eerst netjes op
    if (quickCaptionCtx && quickCaptionCtx.ph.id !== photoId) {
      closeQuickCaptionPopover(true);
    }

    const { art, ph, photoIdx } = found;
    quickCaptionCtx = { art, ph, photoIdx, prevCaption: ph.caption || '' };

    const thumb = $('qcThumb');
    const lbl = $('qcArtLabel');
    if (thumb) thumb.src = ph.dataUrl || '';
    if (lbl) lbl.textContent = `Bij: ${art.title || 'Artikel'}`;
    inp.value = ph.caption || '';

    pop.hidden = false;

    // Positioneer de popover netjes bij de aangeklikte foto (altijd 100% binnen het scherm!)
    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, bottom: window.innerHeight / 2, top: window.innerHeight / 2, width: 0 };
    const popW = pop.offsetWidth || 370;
    const popH = pop.offsetHeight || 165;
    let left = rect.left + (rect.width / 2) - (popW / 2);
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
    let top = rect.bottom + 10;
    if (top + popH > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popH - 10);
    }
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    requestAnimationFrame(() => {
      inp.focus();
      inp.select();
    });
  }

  function closeQuickCaptionPopover(saveChanges = true) {
    const pop = $('photoCaptionPopover');
    if (pop) pop.hidden = true;
    if (!quickCaptionCtx) return;

    const { art, ph, prevCaption } = quickCaptionCtx;
    const inp = $('qcInput');
    if (saveChanges && inp) {
      ph.caption = inp.value;
    }
    quickCaptionCtx = null;

    if (!saveChanges) {
      ph.caption = prevCaption;
      renderPreview();
      if (selectedArticleId === art.id) renderPhotoEditorList(art);
      return;
    }

    const changed = (ph.caption || '') !== prevCaption;
    if (changed) {
      art.updatedAt = new Date().toISOString();
      saveState({ immediate: true });
      if (selectedArticleId === art.id) renderPhotoEditorList(art);
      renderPreview();
      showToast('Bijschrift opgeslagen!');
    }
  }

  async function generateQuickCaptionAi() {
    if (!quickCaptionCtx) return;
    const { art, ph, photoIdx } = quickCaptionCtx;
    const btn = $('btnQcAi');
    const inp = $('qcInput');
    if (btn) { btn.disabled = true; btn.textContent = '✨ Bezig...'; }
    try {
      let nextCap = '';
      if (aiGeminiKey) {
        try {
          nextCap = await callGeminiPhotoCaption(art, ph);
        } catch (err) {
          console.warn('Gemini bijschrift mislukt, val terug op offline:', err);
        }
      }
      if (!nextCap) {
        ph._capVariant = (ph._capVariant || 0) + 1;
        nextCap = generateOfflinePhotoCaption(art, ph, photoIdx);
      }
      ph.caption = nextCap;
      if (inp) { inp.value = nextCap; inp.focus(); inp.select(); }
      applyLiveCaptionDom(ph.id, nextCap, ph.cutout || 'rounded');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '✨ AI-voorstel'; }
    }
  }

  // ============================================================================
  // BEVESTIGINGSMODAL (WERKT GEGARANDEERD IN ELKE BROWSER)
  // ============================================================================
  function showConfirmDialog({ title = 'Bevestigen', text = '', okLabel = 'Bevestigen', danger = false }) {
    return new Promise((resolve) => {
      const modal = $('confirmModal');
      const elTitle = $('confirmModalTitle');
      const elText = $('confirmModalText');
      const btnOk = $('confirmModalOk');
      const btnCancel = $('confirmModalCancel');
      if (!modal || !btnOk || !btnCancel) {
        resolve(window.confirm(text || title));
        return;
      }

      elTitle.textContent = title;
      elText.textContent = text;
      btnOk.textContent = okLabel;
      btnOk.className = danger ? 'btn btn-danger btn-sm' : 'btn btn-navy btn-sm';
      modal.hidden = false;

      const cleanup = (result) => {
        modal.hidden = true;
        btnOk.removeEventListener('click', onOk);
        btnCancel.removeEventListener('click', onCancel);
        modal.removeEventListener('click', onBackdrop);
        document.removeEventListener('keydown', onKey);
        resolve(result);
      };
      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);
      const onBackdrop = (e) => { if (e.target === modal) cleanup(false); };
      const onKey = (e) => { if (e.key === 'Escape') cleanup(false); };

      btnOk.addEventListener('click', onOk);
      btnCancel.addEventListener('click', onCancel);
      modal.addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onKey);
      btnCancel.focus();
    });
  }

  // ============================================================================
  // VERSLEEPBARE SCHERMVERDELING (EDITOR vs LIVE VOORBEELD)
  // ============================================================================
  const SPLIT_WIDTH_KEY = 'sgz_nieuws_split_pct_v1';

  function setEditorSplitPct(pct, save = true) {
    const clamped = Math.max(28, Math.min(68, Math.round(pct)));
    const ws = $('studioWorkspace');
    if (ws) ws.style.setProperty('--editor-width', `${clamped}%`);
    if (save) {
      try { localStorage.setItem(SPLIT_WIDTH_KEY, String(clamped)); } catch (_) {}
    }
    requestAnimationFrame(applyZoom);
  }

  function initSplitResizer() {
    const resizer = $('splitResizer');
    const ws = $('studioWorkspace');
    if (!resizer || !ws) return;

    try {
      const saved = parseInt(localStorage.getItem(SPLIT_WIDTH_KEY), 10);
      if (saved >= 28 && saved <= 68) setEditorSplitPct(saved, false);
    } catch (_) {}

    let dragging = false;
    resizer.addEventListener('pointerdown', (e) => {
      dragging = true;
      resizer.classList.add('dragging');
      document.body.classList.add('is-resizing');
      resizer.setPointerCapture(e.pointerId);
    });
    resizer.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const rect = ws.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setEditorSplitPct(pct, false);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      resizer.classList.remove('dragging');
      document.body.classList.remove('is-resizing');
      try { resizer.releasePointerCapture(e.pointerId); } catch (_) {}
      const cur = parseInt(ws.style.getPropertyValue('--editor-width'), 10);
      if (cur >= 28 && cur <= 68) {
        try { localStorage.setItem(SPLIT_WIDTH_KEY, String(cur)); } catch (_) {}
      }
      requestAnimationFrame(applyZoom);
    };
    resizer.addEventListener('pointerup', endDrag);
    resizer.addEventListener('pointercancel', endDrag);
  }

  // ============================================================================
  // PURE BROWSER WORD-IMPORTER (.DOCX -> ARTIKEL INCL. FOTO'S, 100% OFFLINE!)
  // ============================================================================
  async function unzipDocxEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);

    // Vind End of Central Directory record (EOCD: 0x06054b50)
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error('Geen geldig .docx (ZIP) bestand.');

    const totalEntries = dv.getUint16(eocdOffset + 10, true);
    let cdOffset = dv.getUint32(eocdOffset + 16, true);
    const dec = new TextDecoder('utf-8');
    const files = {};

    for (let n = 0; n < totalEntries; n++) {
      if (dv.getUint32(cdOffset, true) !== 0x02014b50) break;
      const method = dv.getUint16(cdOffset + 10, true);
      const compSize = dv.getUint32(cdOffset + 20, true);
      const nameLen = dv.getUint16(cdOffset + 28, true);
      const extraLen = dv.getUint16(cdOffset + 30, true);
      const commentLen = dv.getUint16(cdOffset + 32, true);
      const localHdrOff = dv.getUint32(cdOffset + 42, true);
      const rawName = dec.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      const name = rawName.replace(/\\/g, '/').replace(/^\/+/, '');
      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith('/')) continue;
      const lNameLen = dv.getUint16(localHdrOff + 26, true);
      const lExtraLen = dv.getUint16(localHdrOff + 28, true);
      const dataStart = localHdrOff + 30 + lNameLen + lExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        files[name] = slice;
      } else if (method === 8) {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(slice);
        writer.close();
        const outBuf = await new Response(ds.readable).arrayBuffer();
        files[name] = new Uint8Array(outBuf);
      }
    }
    return files;
  }

  function isTemplatePlaceholder(text) {
    const t = String(text || '').trim().toLowerCase();
    if (!t) return true;
    const patterns = [
      /^typ hier/,
      /^kies:\s*rijdag/,
      /^typ ja of nee/,
      /^plak hieronder 1 of meer foto/,
      /^vul de [34] vakjes hieronder in/,
      /^stuur dit (?:ingevulde document )?op naar redactie@stoomgroepzuid\.nl/,
      /^s\.g\.z\.\s*nieuws\s*[—–-]\s*artikel aanleveren$/,
      /^n\.v\.m\.\s*stoomgroep zuid/,
      /^tekst van je artikel$/,
      /^foto'?s\s*\(optioneel\)$/
    ];
    return patterns.some(re => re.test(t));
  }

  function normalizeCategoryFromWord(raw) {
    const t = String(raw || '').trim().toLowerCase();
    if (!t || isTemplatePlaceholder(t)) return 'Clubnieuws';
    if (t.includes('rijdag')) return 'Rijdag';
    if (t.includes('werkdag')) return 'Werkdag';
    if (t.includes('evenement') || t.includes('stoomdag') || t.includes('stoomweekend') || t.includes('beurs')) return 'Evenement';
    if (t.includes('clubavond') || t.includes('alv') || t.includes('vergadering')) return 'Clubavond';
    if (t.includes('bezoek') || t.includes('uitje')) return 'Bezoek';
    return 'Clubnieuws';
  }

  function extractParagraphMarkdown(pEl, relsMap) {
    const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    let out = '';

    const walk = (node) => {
      for (const ch of Array.from(node.childNodes)) {
        if (ch.nodeType !== 1) continue;
        const ln = ch.localName;
        if (ln === 'hyperlink') {
          const rid = ch.getAttributeNS(R_NS, 'id') || ch.getAttribute('r:id');
          const url = rid ? relsMap[rid] : '';
          let linkTxt = '';
          for (const t of Array.from(ch.getElementsByTagNameNS(W_NS, 't'))) linkTxt += t.textContent;
          linkTxt = linkTxt.trim();
          if (linkTxt && url) out += `[${linkTxt}](${url})`;
          else out += linkTxt;
        } else if (ln === 'r') {
          let rTxt = '';
          for (const rc of Array.from(ch.childNodes)) {
            if (rc.nodeType !== 1) continue;
            if (rc.localName === 't') rTxt += rc.textContent;
            else if (rc.localName === 'tab') rTxt += ' ';
            else if (rc.localName === 'br') rTxt += '\n';
          }
          if (!rTxt) continue;
          const rPr = ch.getElementsByTagNameNS(W_NS, 'rPr')[0];
          const isBold = !!(rPr && rPr.getElementsByTagNameNS(W_NS, 'b').length && rPr.getElementsByTagNameNS(W_NS, 'b')[0].getAttribute('w:val') !== '0');
          const isItalic = !!(rPr && rPr.getElementsByTagNameNS(W_NS, 'i').length && rPr.getElementsByTagNameNS(W_NS, 'i')[0].getAttribute('w:val') !== '0');
          const trimmed = rTxt.trim();
          if (trimmed && isBold && !isItalic) {
            out += rTxt.replace(trimmed, `**${trimmed}**`);
          } else if (trimmed && isItalic && !isBold) {
            out += rTxt.replace(trimmed, `*${trimmed}*`);
          } else {
            out += rTxt;
          }
        } else if (ln === 'smartTag' || ln === 'sdt' || ln === 'sdtContent' || ln === 'ins') {
          walk(ch);
        }
      }
    };
    walk(pEl);
    return out.replace(/[ \t]{2,}/g, ' ').trim();
  }

  async function parseDocxArticle(file) {
    const ab = await file.arrayBuffer();
    const entries = await unzipDocxEntries(ab);
    const dec = new TextDecoder('utf-8');
    if (!entries['word/document.xml']) throw new Error('Geen word/document.xml gevonden in dit bestand.');

    const parser = new DOMParser();
    const docXml = parser.parseFromString(dec.decode(entries['word/document.xml']), 'application/xml');

    // Lees relaties (afbeeldingen & hyperlinks)
    const relsMap = {};
    if (entries['word/_rels/document.xml.rels']) {
      const relsXml = parser.parseFromString(dec.decode(entries['word/_rels/document.xml.rels']), 'application/xml');
      for (const rel of Array.from(relsXml.getElementsByTagName('Relationship'))) {
        const id = rel.getAttribute('Id');
        const target = rel.getAttribute('Target');
        if (id && target) relsMap[id] = target;
      }
    }

    const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const bodyEl = docXml.getElementsByTagNameNS(W_NS, 'body')[0];
    if (!bodyEl) throw new Error('Leeg Word-document.');

    let title = '';
    let author = '';
    let category = 'Clubnieuws';
    let frontpageWorthy = false;
    const bodyParas = [];
    const extractedImages = []; // [{ target, caption }]

    const readPlainText = (el) => {
      let s = '';
      for (const t of Array.from(el.getElementsByTagNameNS(W_NS, 't'))) s += t.textContent;
      return s.trim();
    };

    const collectBlips = (el) => {
      const found = [];
      const blips = Array.from(el.getElementsByTagName('*')).filter(n => n.localName === 'blip' || n.localName === 'imagedata');
      for (const b of blips) {
        const rid = b.getAttributeNS(R_NS, 'embed') || b.getAttributeNS(R_NS, 'id') || b.getAttribute('r:embed') || b.getAttribute('r:id');
        if (rid && relsMap[rid]) found.push(relsMap[rid]);
      }
      return found;
    };

    for (const child of Array.from(bodyEl.childNodes)) {
      if (child.nodeType !== 1) continue;
      if (child.localName === 'tbl') {
        // Controleer of dit onze 4-vakjes invultabel is (of SGZ kopbalk)
        const rows = Array.from(child.getElementsByTagNameNS(W_NS, 'tr'));
        for (const tr of rows) {
          const cells = Array.from(tr.getElementsByTagNameNS(W_NS, 'tc'));
          if (cells.length >= 2) {
            const lbl = readPlainText(cells[0]).toLowerCase();
            const val = readPlainText(cells[1]);
            if (lbl.includes('titel')) {
              if (!isTemplatePlaceholder(val)) title = val;
            } else if (lbl.includes('naam') || lbl.includes('auteur')) {
              if (!isTemplatePlaceholder(val)) author = val;
            } else if (lbl.includes('soort') || lbl.includes('categorie')) {
              category = normalizeCategoryFromWord(val);
            } else if (lbl.includes('voorpagina')) {
              if (!isTemplatePlaceholder(val)) {
                frontpageWorthy = /^(ja|yes|1|true|x|v)$/i.test(val.trim());
              }
            }
          }
        }
      } else if (child.localName === 'p') {
        const blips = collectBlips(child);
        for (const tgt of blips) {
          extractedImages.push({ target: tgt, caption: '' });
        }

        const rawPlain = readPlainText(child);
        if (!rawPlain || isTemplatePlaceholder(rawPlain)) continue;

        // Herken eventuele losse "Titel: ..." / "Auteur: ..." / "Bijschrift: ..." regels (ook zonder tabel!)
        const mTitle = rawPlain.match(/^titel(?:\s+van\s+(?:je|het)\s+artikel)?\s*:\s*(.+)$/i);
        const mAuthor = rawPlain.match(/^(?:auteur|door|naam)\s*:\s*(.+)$/i);
        const mCat = rawPlain.match(/^(?:soort\s+bericht|categorie)\s*:\s*(.+)$/i);
        const mCap = rawPlain.match(/^bijschrift\s*:\s*(.+)$/i);

        if (mTitle && !title) {
          if (!isTemplatePlaceholder(mTitle[1])) title = mTitle[1].trim();
          continue;
        }
        if (mAuthor && !author) {
          if (!isTemplatePlaceholder(mAuthor[1])) author = mAuthor[1].trim();
          continue;
        }
        if (mCat) {
          category = normalizeCategoryFromWord(mCat[1]);
          continue;
        }
        if (mCap && extractedImages.length > 0 && !extractedImages[extractedImages.length - 1].caption) {
          extractedImages[extractedImages.length - 1].caption = mCap[1].trim();
          continue;
        }

        const md = extractParagraphMarkdown(child, relsMap);
        if (md && !isTemplatePlaceholder(md.replace(/\*/g, ''))) {
          bodyParas.push(md);
        }
      }
    }

    // Fallback voor een gewoon Word-bestand zonder invultabel: gebruik eerste korte regel of bestandsnaam als titel
    if (!title) {
      if (bodyParas.length >= 2 && bodyParas[0].length <= 105 && !bodyParas[0].endsWith('.')) {
        title = bodyParas.shift().replace(/\*\*/g, '').replace(/\*/g, '').trim();
      } else {
        title = cleanFilenameForCaption(file.name) || file.name.replace(/\.docx$/i, '');
      }
    }

    const art = {
      id: makeId('art'),
      title: title || 'Geïmporteerd Word-artikel',
      category,
      kicker: '',
      author,
      frontpageWorthy,
      placement: 'auto',
      sectionTitle: '',
      newPage: false,
      body: bodyParas.join('\n\n') || 'Typ hier de tekst van je artikel.',
      sideBox: { enabled: false, title: '', items: '' },
      photos: [],
      updatedAt: new Date().toISOString()
    };

    // Verwerk alle ingeplakte foto's uit word/media/...
    for (let i = 0; i < extractedImages.length; i++) {
      const item = extractedImages[i];
      const normPath = item.target.startsWith('word/') ? item.target : `word/${item.target.replace(/^\/+/, '')}`;
      const imgBytes = entries[normPath];
      if (!imgBytes) continue;
      const ext = (normPath.split('.').pop() || 'jpeg').toLowerCase();
      const mime = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg');
      try {
        const blob = new Blob([imgBytes], { type: mime });
        const compressed = await compressImageFile(blob, 1400, 0.88);
        const ph = {
          id: makeId('ph'),
          dataUrl: compressed.dataUrl,
          origName: normPath.split('/').pop() || `foto_${i + 1}.jpg`,
          aspect: compressed.aspect || 'wide',
          position: 'auto',
          cutout: 'rounded',
          caption: item.caption || '',
          _capVariant: 0,
          heightMm: 48,
          cropBiasY: 0.45,
          fit: 'cover'
        };
        if (!ph.caption) {
          ph.caption = generateOfflinePhotoCaption(art, ph, i);
        }
        art.photos.push(ph);
      } catch (err) {
        console.warn('Kon afbeelding uit Word niet verwerken:', normPath, err);
      }
    }

    return art;
  }

  async function handleImportDocxFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => /\.docx$/i.test(f.name));
    if (!files.length) {
      showToast('Kies een of meer Word-bestanden (.docx).');
      return;
    }
    showToast(`Bezig met inlezen van ${files.length} Word-bestand${files.length === 1 ? '' : 'en'}...`);
    let importedCount = 0;
    let totalPhotos = 0;
    let lastTitle = '';

    for (const f of files) {
      try {
        const art = await parseDocxArticle(f);
        state.articles.push(art);
        selectedArticleId = art.id;
        importedCount++;
        totalPhotos += art.photos.length;
        lastTitle = art.title;
      } catch (err) {
        console.error('Fout bij importeren Word-bestand:', f.name, err);
        showToast(`Kon "${f.name}" niet inlezen: ${err.message}`);
      }
    }

    if (importedCount > 0) {
      clearAutoPageGroups();
      saveState();
      switchTab('artikelen');
      renderArticleList();
      renderSelectedArticleForm();
      renderPreview();
      requestAnimationFrame(() => scrollPreviewToArticle(selectedArticleId, true));
      if (importedCount === 1) {
        const phTxt = totalPhotos ? ` (incl. ${totalPhotos} foto${totalPhotos === 1 ? '' : '\'s'})` : '';
        showToast(`Word-artikel toegevoegd: "${lastTitle}"${phTxt}!`);
      } else {
        showToast(`${importedCount} Word-artikelen toegevoegd (incl. ${totalPhotos} foto's)!`);
      }
    }
  }

  // ============================================================================
  // VOORBEELD-TEMPLATE LADEN, ALLES WISSEN & LOKAAL OPSLAAN / OPENEN
  // ============================================================================
  async function loadVoorbeeldTemplate(askConfirm = true) {
    if (askConfirm && state.articles && state.articles.length > 0) {
      const ok = await showConfirmDialog({
        title: 'Voorbeeld-nieuwsbrief laden?',
        text: 'Weet je zeker dat je de huidige artikelen wilt vervangen door de voorbeeld-nieuwsbrief (Editie 1 / 2026)? Sla je huidige werk eventueel eerst lokaal op.',
        okLabel: 'Ja, voorbeeld laden',
        danger: false
      });
      if (!ok) return;
    }
    try {
      const r = await fetch(`voorbeeld-template.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const tpl = await r.json();
      const keepClub = state.club || JSON.parse(JSON.stringify(DEFAULT_CLUBINFO));
      state = Object.assign(createDefaultState(), tpl, { club: keepClub, frontPageLocked: false });
      selectedArticleId = state.articles[0]?.id || null;
      aiUndoMap = {};
      suggestedPhotoSlots = [];
      layoutSuggestions = [];
      closeAiSuggestionsWindow();
      saveState();
      syncUiFromState();
      recomputeAgenda();
      renderPreview();
      if (askConfirm) showToast('Voorbeeld-template (Editie 1 / 2026) geladen!');
    } catch (err) {
      console.warn('Kon voorbeeld-template.json niet laden:', err);
      if (askConfirm) {
        state = createDefaultState();
        selectedArticleId = state.articles[0]?.id || null;
        saveState(); syncUiFromState(); recomputeAgenda(); renderPreview();
        showToast('Standaard voorbeeld geladen.');
      }
    }
  }

  async function clearAllEdition() {
    if (state.articles && state.articles.length > 0) {
      const ok = await showConfirmDialog({
        title: 'Alle artikelen wissen?',
        text: 'Weet je zeker dat je alle artikelen wilt wissen? Je begint daarna met een totaal lege nieuwsbrief. (Jouw vaste clubinfo en bestuurssamenstelling blijven gewoon bewaard.)',
        okLabel: 'Ja, alles wissen',
        danger: true
      });
      if (!ok) return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const monthsNl = ['Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni', 'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'];
    const now = new Date();
    state.issueDate = today;
    state.year = now.getFullYear();
    state.issueLabel = `${monthsNl[now.getMonth()]} ${now.getFullYear()}`;
    state.editorial = { enabled: true, title: 'Van de redactie', body: '' };
    state.articles = [];
    state.frontPageLocked = false;
    selectedArticleId = null;
    aiUndoMap = {};
    suggestedPhotoSlots = [];
    layoutSuggestions = [];
    closeAiSuggestionsWindow();
    saveState({ immediate: true });
    syncUiFromState();
    recomputeAgenda();
    renderPreview();
    showToast('Alles gewist — je begint nu met een totaal lege nieuwsbrief!');
  }

  async function saveEditionLocally() {
    const edPad = String(state.editionNumber || 1).padStart(2, '0');
    const suggestedName = `${state.year}-${edPad}_SGZ_nieuws.json`;

    // Open eerst het native "Opslaan als..." venster (indien ondersteund, bijv. Chrome/Edge op Windows/Mac)
    // Belangrijk: showSaveFilePicker moet direct tijdens de gebruikersklik aangeroepen worden!
    let fileHandle = null;
    if (typeof window.showSaveFilePicker === 'function') {
      try {
        fileHandle = await window.showSaveFilePicker({
          suggestedName,
          types: [{
            description: 'S.G.Z. Nieuws projectbestand (.json)',
            accept: { 'application/json': ['.json'] }
          }]
        });
      } catch (err) {
        if (err && err.name === 'AbortError') return; // Gebruiker klikte op Annuleren
        console.warn('showSaveFilePicker niet beschikbaar, val terug op download:', err);
      }
    }

    // Sluit eventuele relatieve voorbeeldfoto's netjes als base64 in zodat het opgeslagen bestand overal werkt
    const clone = JSON.parse(JSON.stringify(state));
    for (const art of (clone.articles || [])) {
      for (const ph of (art.photos || [])) {
        if (ph.dataUrl && ph.dataUrl.startsWith('assets/')) {
          try {
            const res = await fetch(ph.dataUrl);
            if (res.ok) {
              const blob = await res.blob();
              ph.dataUrl = await new Promise((resolve) => {
                const fr = new FileReader();
                fr.onload = () => resolve(fr.result);
                fr.onerror = () => resolve(ph.dataUrl);
                fr.readAsDataURL(blob);
              });
            }
          } catch (_) {}
        }
      }
    }
    const jsonText = JSON.stringify(clone, null, 2);

    if (fileHandle) {
      try {
        const writable = await fileHandle.createWritable();
        await writable.write(jsonText);
        await writable.close();
        showToast(`Nieuwsbrief opgeslagen als "${fileHandle.name}" — altijd te heropenen via "Open lokaal"!`);
        return;
      } catch (err) {
        console.warn('Schrijven via bestandskiezer mislukt, val terug op download:', err);
      }
    }

    downloadBlob(jsonText, suggestedName, 'application/json');
    showToast(`Nieuwsbrief opgeslagen (${suggestedName}) — altijd te heropenen via "Open lokaal"!`);
  }

  async function openLocalEditionFile(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed && Array.isArray(parsed.articles)) {
        if (!parsed.club) parsed.club = state.club || JSON.parse(JSON.stringify(DEFAULT_CLUBINFO));
        state = parsed;
        selectedArticleId = state.articles[0]?.id || null;
        aiUndoMap = {};
        suggestedPhotoSlots = [];
        layoutSuggestions = [];
        closeAiSuggestionsWindow();
        saveState(); syncUiFromState(); recomputeAgenda(); renderPreview();
        showToast(`Lokale nieuwsbrief geladen (${state.articles.length} artikelen)!`);
      } else {
        showToast('Ongeldig SGZ nieuwsbrief-bestand.');
      }
    } catch (_) {
      showToast('Kon dit JSON-bestand niet openen.');
    }
  }

  // ============================================================================
  // EVENT LISTENERS KOPPELEN
  // ============================================================================
  function bindEvents() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('btnAiFillPage').addEventListener('click', () => runAiAssist('fill'));
    $('btnAiRewrite').addEventListener('click', () => runAiAssist('rewrite'));
    $('btnAiShorten').addEventListener('click', () => runAiAssist('shorten'));
    $('btnAiUndo').addEventListener('click', undoAiAssist);

    $('aiGeminiKey').addEventListener('input', (e) => {
      aiGeminiKey = e.target.value.trim();
      cachedGeminiModel = '';
      try { localStorage.setItem(AI_KEY_STORAGE, aiGeminiKey); } catch (_) {}
      aiLastNote = '';
      if ($('aiTestResult')) $('aiTestResult').textContent = '';
      updateAiStatusLine();
    });
    $('btnTestGemini').addEventListener('click', testGeminiConnection);
    $('aiAssistStatus').addEventListener('click', (e) => {
      if (e.target.closest('[data-open-ai-setup]')) {
        e.preventDefault();
        switchTab('samenwerken');
        setTimeout(() => { $('aiGeminiKey')?.focus(); }, 60);
      }
    });

    $('btnSaveLocal').addEventListener('click', saveEditionLocally);
    if ($('btnGlobalUndo')) $('btnGlobalUndo').addEventListener('click', performGlobalUndo);
    if ($('btnEmptyTemplate')) $('btnEmptyTemplate').addEventListener('click', clearAllEdition);
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const tag = document.activeElement?.tagName || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
        e.preventDefault();
        performGlobalUndo();
      }
    });
    $('btnAddArticle').addEventListener('click', addNewArticle);
    $('btnAutoLayout').addEventListener('click', optimizeLayoutToFitPages);
    $('btnAiCompactPage').addEventListener('click', compactOnePageWithAi);
    $('btnAiCompactUndo').addEventListener('click', undoCompactPage);
    $('inputImportDocx').addEventListener('change', async (e) => {
      await handleImportDocxFiles(e.target.files);
      e.target.value = '';
    });
    $('btnLoadTemplate').addEventListener('click', () => loadVoorbeeldTemplate(true));
    $('inputOpenLocal').addEventListener('change', async (e) => {
      await openLocalEditionFile(e.target.files[0]);
      e.target.value = '';
    });
    if ($('btnClearAll')) $('btnClearAll').addEventListener('click', clearAllEdition);
    $('btnPrintPdf').addEventListener('click', () => window.print());

    // Editie velden
    $('edNumber').addEventListener('input', (e) => { state.editionNumber = +e.target.value || 1; saveState(); renderPreview(); });
    $('edYear').addEventListener('input', (e) => { state.year = +e.target.value || 2027; saveState(); renderPreview(); });
    $('edDate').addEventListener('change', (e) => { state.issueDate = e.target.value; saveState(); recomputeAgenda(); renderPreview(); });
    $('edLabel').addEventListener('input', (e) => { state.issueLabel = e.target.value; saveState(); renderPreview(); });
    $('edEditorialEnabled').addEventListener('change', (e) => {
      state.editorial.enabled = e.target.checked;
      $('editorialFields').style.display = e.target.checked ? 'block' : 'none';
      saveState(); renderPreview();
    });
    $('edEditorialTitle').addEventListener('input', (e) => { state.editorial.title = e.target.value; saveState(); renderPreview(); });
    $('edEditorialBody').addEventListener('input', (e) => { state.editorial.body = e.target.value; saveState(); renderPreview(); });

    // Opmaak-knoppen
    document.querySelectorAll('.fmt-btn').forEach(btn => {
      btn.addEventListener('click', () => insertFormatting(btn.dataset.target, btn.dataset.fmt));
    });

    // Artikellijst interactie
    $('articleList').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        e.stopPropagation();
        const id = delBtn.dataset.del;
        const targetArt = state.articles.find(a => a.id === id);
        const ok = await showConfirmDialog({
          title: 'Artikel verwijderen?',
          text: `Weet je zeker dat je "${targetArt?.title || 'dit artikel'}" wilt verwijderen uit de nieuwsbrief?`,
          okLabel: 'Verwijderen',
          danger: true
        });
        if (!ok) return;
        state.articles = state.articles.filter(a => a.id !== id);
        if (selectedArticleId === id) selectedArticleId = state.articles[0]?.id || null;
        saveState(); renderArticleList(); renderSelectedArticleForm(); renderPreview();
        return;
      }
      const mvBtn = e.target.closest('[data-move]');
      if (mvBtn) {
        e.stopPropagation();
        const id = mvBtn.dataset.id;
        const dir = +mvBtn.dataset.move;
        const i = state.articles.findIndex(a => a.id === id);
        const j = i + dir;
        if (i >= 0 && j >= 0 && j < state.articles.length) {
          clearAutoPageGroups();
          const tmp = state.articles[i];
          state.articles[i] = state.articles[j];
          state.articles[j] = tmp;
          saveState(); renderArticleList(); renderPreview();
        }
        return;
      }
      const row = e.target.closest('[data-art-id]');
      if (row) {
        selectedArticleId = row.dataset.artId;
        renderArticleList();
        renderSelectedArticleForm();
        scrollPreviewToArticle(selectedArticleId, true);
      }
    });

    // Klikken op slotje (🔒/🔓), foto-voorstelvak (+), foto of artikel in het live voorbeeld
    elPreviewStage.addEventListener('click', (e) => {
      const lockBtn = e.target.closest('[data-toggle-lock-page]');
      if (lockBtn) {
        e.stopPropagation();
        togglePageLock(+lockBtn.dataset.toggleLockPage);
        return;
      }
      const dismissBtn = e.target.closest('[data-slot-dismiss]');
      if (dismissBtn) {
        e.stopPropagation();
        const sid = dismissBtn.dataset.slotDismiss;
        suggestedPhotoSlots = suggestedPhotoSlots.filter(s => s.id !== sid);
        layoutSuggestions = layoutSuggestions.filter(s => !(s.type === 'photo' && s.slotId === sid && !s.applied));
        const slotEl = dismissBtn.closest('.sgz-photo-slot');
        if (slotEl) slotEl.remove();
        renderAiSuggestionsWindow();
        return;
      }
      const slotEl = e.target.closest('[data-slot-id]');
      if (slotEl) {
        e.stopPropagation();
        const slot = suggestedPhotoSlots.find(s => s.id === slotEl.dataset.slotId);
        if (slot) {
          activeSlotUpload = slot;
          const inp = $('slotPhotoInput');
          if (inp) { inp.value = ''; inp.click(); }
        }
        return;
      }
      const photoEl = e.target.closest('[data-preview-photo-id]');
      if (photoEl) {
        e.stopPropagation();
        openQuickCaptionPopover(photoEl.dataset.previewPhotoId, photoEl);
        return;
      }
      if (e.target.closest('a')) return; // Links blijven gewoon klikbaar
      const artEl = e.target.closest('[data-preview-art-id]');
      if (!artEl) return;
      const id = artEl.dataset.previewArtId;
      if (id && state.articles.some(a => a.id === id)) {
        selectedArticleId = id;
        switchTab('artikelen');
        renderArticleList();
        renderSelectedArticleForm();
        scrollPreviewToArticle(id, true);
      }
    });

    // Artikelen verslepen tussen pagina's (zowel vanuit het live voorbeeld als vanuit de artikellijst links!)
    let draggingArtId = null;
    const clearDragVisuals = () => {
      draggingArtId = null;
      document.body.classList.remove('is-dragging-art');
      document.querySelectorAll('.is-dragging, .is-drop-target, .is-drop-blocked').forEach(el => {
        el.classList.remove('is-dragging', 'is-drop-target', 'is-drop-blocked');
      });
    };

    const startArtDrag = (e, artId, sourceEl) => {
      if (!artId) return;
      draggingArtId = artId;
      document.body.classList.add('is-dragging-art');
      if (sourceEl) sourceEl.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', artId); } catch (_) {}
      }
    };

    elPreviewStage.addEventListener('dragstart', (e) => {
      const artEl = e.target.closest('[data-preview-art-id]');
      if (!artEl) return;
      startArtDrag(e, artEl.dataset.previewArtId, artEl);
    });
    $('articleList').addEventListener('dragstart', (e) => {
      const row = e.target.closest('[data-art-id]');
      if (!row) return;
      startArtDrag(e, row.dataset.artId, row);
    });
    document.addEventListener('dragend', clearDragVisuals);

    elPreviewStage.addEventListener('dragover', (e) => {
      const activeId = draggingArtId || e.dataTransfer?.getData('text/plain');
      if (!activeId) return;
      const newZone = e.target.closest('[data-drop-new-page]');
      const pageEl = e.target.closest('.sgz-page');
      elPreviewStage.querySelectorAll('.is-drop-target, .is-drop-blocked').forEach(el => {
        if (el !== pageEl && el !== newZone) el.classList.remove('is-drop-target', 'is-drop-blocked');
      });
      if (newZone) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        newZone.classList.add('is-drop-target');
        return;
      }
      if (pageEl) {
        e.preventDefault();
        if (pageEl.dataset.locked === '1') {
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
          pageEl.classList.add('is-drop-blocked');
        } else {
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
          pageEl.classList.add('is-drop-target');
        }
      }
    });

    elPreviewStage.addEventListener('dragleave', (e) => {
      const pageEl = e.target.closest('.sgz-page, [data-drop-new-page]');
      if (pageEl && !pageEl.contains(e.relatedTarget)) {
        pageEl.classList.remove('is-drop-target', 'is-drop-blocked');
      }
    });

    elPreviewStage.addEventListener('drop', (e) => {
      const artId = draggingArtId || e.dataTransfer?.getData('text/plain');
      if (!artId) return;
      e.preventDefault();
      const newZone = e.target.closest('[data-drop-new-page]');
      const pageEl = e.target.closest('.sgz-page');
      clearDragVisuals();
      if (newZone) {
        moveArticleToPage(artId, 'new');
      } else if (pageEl) {
        const idx = +pageEl.dataset.pageIdx;
        if (!Number.isNaN(idx)) moveArticleToPage(artId, idx);
      }
    });

    if ($('slotPhotoInput')) {
      $('slotPhotoInput').addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) await handleSlotPhotoUpload(f);
      });
    }

    // Snelle bijschrift-editor popover (bij klik op foto in voorbeeld)
    if ($('qcInput')) {
      $('qcInput').addEventListener('input', (e) => {
        if (!quickCaptionCtx) return;
        const val = e.target.value;
        quickCaptionCtx.ph.caption = val;
        applyLiveCaptionDom(quickCaptionCtx.ph.id, val, quickCaptionCtx.ph.cutout || 'rounded');
      });
      $('qcInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); closeQuickCaptionPopover(true); }
        else if (e.key === 'Escape') { e.preventDefault(); closeQuickCaptionPopover(false); }
      });
    }
    if ($('btnQcSave')) $('btnQcSave').addEventListener('click', () => closeQuickCaptionPopover(true));
    if ($('btnQcCancel')) $('btnQcCancel').addEventListener('click', () => closeQuickCaptionPopover(false));
    if ($('btnQcClose')) $('btnQcClose').addEventListener('click', () => closeQuickCaptionPopover(true));
    if ($('btnQcAi')) $('btnQcAi').addEventListener('click', generateQuickCaptionAi);
    document.addEventListener('mousedown', (e) => {
      const pop = $('photoCaptionPopover');
      if (!pop || pop.hidden) return;
      if (pop.contains(e.target) || e.target.closest('[data-preview-photo-id]')) return;
      closeQuickCaptionPopover(true);
    });

    // Begeleid AI-voorstelvenster (korter / langer / foto uploaden)
    if ($('btnOpenAiSuggestions')) {
      $('btnOpenAiSuggestions').addEventListener('click', () => {
        const win = $('aiSuggestionsWin');
        if (win && !win.hidden) closeAiSuggestionsWindow();
        else openAiSuggestionsWindow();
      });
    }
    if ($('btnCloseAiWin')) $('btnCloseAiWin').addEventListener('click', closeAiSuggestionsWindow);
    if ($('btnDoneAiWin')) $('btnDoneAiWin').addEventListener('click', closeAiSuggestionsWindow);
    if ($('btnApplyAllAiSugg')) $('btnApplyAllAiSugg').addEventListener('click', applyAllTextSuggestions);
    if ($('btnResetAiWin')) $('btnResetAiWin').addEventListener('click', undoCompactPage);
    if ($('aiSuggestionsList')) {
      $('aiSuggestionsList').addEventListener('click', async (e) => {
        const runBtn = e.target.closest('[data-sugg-run]');
        if (runBtn) {
          e.stopPropagation();
          await executeLayoutSuggestion(runBtn.dataset.suggRun);
          return;
        }
        const undoBtn = e.target.closest('[data-sugg-undo]');
        if (undoBtn) {
          e.stopPropagation();
          undoLayoutSuggestion(undoBtn.dataset.suggUndo);
          return;
        }
        const card = e.target.closest('[data-sugg-card]');
        if (card) {
          const s = layoutSuggestions.find(x => x.id === card.dataset.suggCard);
          if (s && s.artId) {
            selectedArticleId = s.artId;
            renderArticleList();
            renderSelectedArticleForm();
            scrollPreviewToArticle(s.artId, true);
          }
        }
      });
    }

    // Artikel-editor velden
    const bindArtField = (elId, prop, evName = 'input', cb = null) => {
      $(elId).addEventListener(evName, (e) => {
        const art = getSelectedArticle();
        if (!art) return;
        art[prop] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        art.updatedAt = new Date().toISOString();
        if (cb) cb(art);
        saveState(); renderArticleList(); renderPreview();
      });
    };
    bindArtField('artTitle', 'title');
    bindArtField('artCategory', 'category', 'change');
    bindArtField('artKicker', 'kicker');
    bindArtField('artAuthor', 'author');
    bindArtField('artPlacement', 'placement', 'change', (art) => {
      clearAutoPageGroups();
      $('innerPageOptions').style.display = !['front_main', 'front_bottom'].includes(art.placement) ? 'grid' : 'none';
    });
    bindArtField('artSectionTitle', 'sectionTitle');
    bindArtField('artNewPage', 'newPage', 'change', () => { clearAutoPageGroups(); });
    bindArtField('artBody', 'body', 'input', () => { aiLastNote = ''; });

    $('artHasSideBox').addEventListener('change', (e) => {
      const art = getSelectedArticle(); if (!art) return;
      if (!art.sideBox) art.sideBox = { enabled: false, title: '', items: '' };
      art.sideBox.enabled = e.target.checked;
      $('artSideBoxFields').style.display = e.target.checked ? 'block' : 'none';
      saveState(); renderPreview();
    });
    $('artSideBoxTitle').addEventListener('input', (e) => {
      const art = getSelectedArticle(); if (!art) return;
      art.sideBox.title = e.target.value; saveState(); renderPreview();
    });
    $('artSideBoxItems').addEventListener('input', (e) => {
      const art = getSelectedArticle(); if (!art) return;
      art.sideBox.items = e.target.value; saveState(); renderPreview();
    });

    // Foto dropzone & controls
    const dz = $('photoDropzone');
    const fi = $('photoFileInput');
    dz.addEventListener('click', () => fi.click());
    fi.addEventListener('change', (e) => { handlePhotoFiles(e.target.files); fi.value = ''; });
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('dragover'); handlePhotoFiles(e.dataTransfer.files); });

    const handlePhotoControlChange = (e) => {
      const card = e.target.closest('[data-photo-idx]');
      const art = getSelectedArticle();
      if (!card || !art) return;
      const ph = art.photos[+card.dataset.photoIdx];
      if (!ph) return;
      const fld = e.target.dataset.phField;
      if (fld === 'caption') ph.caption = e.target.value;
      else if (fld === 'position') ph.position = e.target.value;
      else if (fld === 'cutout') {
        ph.cutout = e.target.value;
        ph.fit = (ph.cutout === 'contain') ? 'contain' : 'cover';
        const tw = card.querySelector('.photo-thumb-wrap');
        if (tw) tw.className = `photo-thumb-wrap thumb-cutout-${ph.cutout}`;
      }
      else if (fld === 'heightMm') { ph.heightMm = +e.target.value; e.target.nextElementSibling.textContent = `${ph.heightMm}mm`; }
      else if (fld === 'cropBiasY') {
        ph.cropBiasY = (+e.target.value) / 100;
        e.target.nextElementSibling.textContent = `${e.target.value}%`;
        card.querySelector('img').style.objectPosition = `center ${e.target.value}%`;
      } else if (fld === 'fitContain') {
        ph.fit = e.target.checked ? 'contain' : 'cover';
        ph.cutout = e.target.checked ? 'contain' : 'rounded';
      }
      art.updatedAt = new Date().toISOString();
      saveState(); renderPreview();
    };
    $('photoEditorList').addEventListener('input', handlePhotoControlChange);
    $('photoEditorList').addEventListener('change', handlePhotoControlChange);

    $('photoEditorList').addEventListener('click', (e) => {
      const autoCap = e.target.closest('[data-ph-autocap]');
      if (autoCap) {
        regeneratePhotoCaption(+autoCap.dataset.phAutocap);
        return;
      }
      const del = e.target.closest('[data-ph-del]');
      const art = getSelectedArticle();
      if (!del || !art) return;
      art.photos.splice(+del.dataset.phDel, 1);
      saveState(); renderArticleList(); renderPhotoEditorList(art); renderPreview();
    });

    // Complete editie JSON export/import & reset
    $('btnExportFullJson').addEventListener('click', saveEditionLocally);
    $('inputImportFullJson').addEventListener('change', async (e) => {
      await openLocalEditionFile(e.target.files[0]);
      e.target.value = '';
    });
    $('btnResetDemo').addEventListener('click', () => loadVoorbeeldTemplate(true));

    // Agenda & clubinfo
    $('btnRefreshAgenda').addEventListener('click', () => loadAgendaIcs(true));
    $('inputUploadIcs').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      icsRawText = await f.text();
      recomputeAgenda(); renderPreview();
      showToast('Eigen .ics agenda geladen!');
      e.target.value = '';
    });

    const bindClubRoot = (elId, key, isNum = false) => {
      $(elId).addEventListener('input', (e) => {
        state.club[key] = isNum ? (Math.max(1, +e.target.value || 5)) : e.target.value;
        saveState();
        if (key === 'agendaCount') recomputeAgenda();
        renderPreview();
      });
    };
    bindClubRoot('ciAgendaCount', 'agendaCount', true);
    bindClubRoot('ciAgendaFullUrl', 'agendaFullUrl');
    bindClubRoot('ciPubTitle', 'publicationTitle');
    bindClubRoot('ciClubName', 'clubName');
    bindClubRoot('ciKicker', 'kicker');
    bindClubRoot('ciWebLabel', 'websiteLabel');
    bindClubRoot('ciWebUrl', 'websiteUrl');

    const bindCi = (elId, key) => {
      $(elId).addEventListener('input', (e) => { state.club.clubInfo[key] = e.target.value; saveState(); renderPreview(); });
    };
    bindCi('ciBredaTitle', 'clubbaanTitle');
    bindCi('ciBredaAddr', 'clubbaanAddress');
    bindCi('ciBestTitle', 'clubavondenTitle');
    bindCi('ciBestAddr', 'clubavondenAddress');
    bindCi('ciIban', 'iban');
    bindCi('ciArchiveNote', 'archiveNote');
    bindCi('ciArchiveLabel', 'archiveLabel');
    bindCi('ciArchiveUrl', 'archiveUrl');

    $('btnExportClubJson').addEventListener('click', () => {
      downloadBlob(JSON.stringify(state.club, null, 2), 'clubinfo.json', 'application/json');
      showToast('clubinfo.json gedownload!');
    });

    $('btnAddBoardMember').addEventListener('click', () => {
      state.club.board.push({ role: 'Lid', name: '', email: '' });
      saveState(); renderBoardEditor(); renderPreview();
    });
    $('boardEditorList').addEventListener('input', (e) => {
      const row = e.target.closest('[data-board-idx]'); if (!row) return;
      const m = state.club.board[+row.dataset.boardIdx];
      if (m && e.target.dataset.bField) { m[e.target.dataset.bField] = e.target.value; saveState(); renderPreview(); }
    });
    $('boardEditorList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-b-del]'); if (!del) return;
      state.club.board.splice(+del.dataset.bDel, 1);
      saveState(); renderBoardEditor(); renderPreview();
    });

    // Word (.docx) dropzone in Tab 4
    const ddz = $('docxDropzone'), dfi = $('docxDropInput');
    if (ddz && dfi) {
      ddz.addEventListener('click', () => dfi.click());
      dfi.addEventListener('change', async (e) => { await handleImportDocxFiles(e.target.files); dfi.value = ''; });
      ddz.addEventListener('dragover', (e) => { e.preventDefault(); ddz.classList.add('dragover'); });
      ddz.addEventListener('dragleave', () => ddz.classList.remove('dragover'));
      ddz.addEventListener('drop', async (e) => { e.preventDefault(); ddz.classList.remove('dragover'); await handleImportDocxFiles(e.dataTransfer.files); });
    }

    // Versleepbare scheidingsbalk (voorbeeld schaalt automatisch passend mee)
    initSplitResizer();
    window.addEventListener('resize', () => applyZoom());
  }

  // ============================================================================
  // INIT
  // ============================================================================
  async function init() {
    bindEvents();
    if ($('aiGeminiKey')) $('aiGeminiKey').value = aiGeminiKey;
    const hadSavedState = !!localStorage.getItem(STORAGE_KEY);
    // Laad actuele clubinfo.json als die beschikbaar is (overschrijft geen eigen bewerkte state)
    try {
      const r = await fetch('clubinfo.json');
      if (r.ok && !hadSavedState) {
        state.club = await r.json();
      }
    } catch (_) {}

    // Bij een eerste bezoek direct het volledige 2026 Editie 1 voorbeeld-template inladen
    if (!hadSavedState) {
      await loadVoorbeeldTemplate(false);
    }

    resetGlobalHistoryBaseline();
    syncUiFromState();
    await preloadLogoDataUri();
    await loadAgendaIcs(false);
    renderPreview();
  }

  init();
})();
