import JSZip from 'jszip';

const STANDALONE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Marriage Age Calculator — Husband &amp; Wife Age Analysis</title>
  <meta name="theme-color" content="#1B2A4A" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/svg+xml" href="./icon.svg" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <div class="brand">
        <img src="./icon.svg" alt="" width="32" height="32" class="brand-icon" />
        <span class="brand-title">Marriage Age Calculator</span>
      </div>
      <div class="lang-switch">
        <button id="langEn" class="active" type="button">English</button>
        <button id="langOr" type="button">ଓଡ଼ିଆ</button>
      </div>
    </div>
  </header>

  <main class="container main-content">
    <section class="intro">
      <h1 id="tTitle">Marriage Age Calculator</h1>
      <p class="subtitle" id="tSubtitle">Husband &amp; Wife Age Analysis</p>
      <p class="meta" id="tMeta">100% Offline Ready · Private On-Device Math</p>
    </section>

    <div class="grid">
      <section class="card">
        <div class="tabs" role="tablist">
          <button type="button" class="tab active" data-mode="knownAge" id="tabA">Mode A · Known Age</button>
          <button type="button" class="tab" data-mode="marriageDate" id="tabB">Mode B · By Dates</button>
          <button type="button" class="tab" data-mode="currentAgeAndDate" id="tabC">Mode C · Age &amp; Date</button>
        </div>

        <form id="calcForm" class="form">
          <div id="modeAFields">
            <div class="group">
              <label id="lHCurA">Husband's Current Age</label>
              <div class="row2">
                <input id="hYearsA" type="number" min="0" max="130" value="56" placeholder="Years" />
                <input id="hMonthsA" type="number" min="0" max="11" value="0" placeholder="Months (0-11)" />
              </div>
            </div>
            <div class="group">
              <label id="lWCurA">Wife's Current Age</label>
              <div class="row2">
                <input id="wYearsA" type="number" min="0" max="130" value="47" placeholder="Years" />
                <input id="wMonthsA" type="number" min="0" max="11" value="0" placeholder="Months (0-11)" />
              </div>
            </div>
            <div class="group">
              <label id="lKnownSpouse">Whose marriage age is known?</label>
              <div class="row2">
                <button type="button" class="choice active" data-spouse="husband" id="pickHusband">Husband</button>
                <button type="button" class="choice" data-spouse="wife" id="pickWife">Wife</button>
              </div>
            </div>
            <div class="group">
              <label id="lKnownAge">Known Marriage Age</label>
              <div class="row2">
                <input id="kYearsA" type="number" min="0" max="130" value="23" placeholder="Years" />
                <input id="kMonthsA" type="number" min="0" max="11" value="0" placeholder="Months (0-11)" />
              </div>
            </div>
          </div>

          <div id="modeBFields" class="hidden">
            <div class="group">
              <label id="lHDob">Husband's Date of Birth</label>
              <input id="hDob" type="date" value="1970-06-15" />
            </div>
            <div class="group">
              <label id="lWDob">Wife's Date of Birth</label>
              <input id="wDob" type="date" value="1979-08-20" />
            </div>
            <div class="group">
              <label id="lMDateB">Date of Marriage</label>
              <input id="mDateB" type="date" value="1993-05-10" />
            </div>
          </div>

          <div id="modeCFields" class="hidden">
            <div class="group">
              <label id="lHCurC">Husband's Current Age</label>
              <div class="row2">
                <input id="hYearsC" type="number" min="0" max="130" value="56" placeholder="Years" />
                <input id="hMonthsC" type="number" min="0" max="11" value="0" placeholder="Months" />
              </div>
            </div>
            <div class="group">
              <label id="lWCurC">Wife's Current Age</label>
              <div class="row2">
                <input id="wYearsC" type="number" min="0" max="130" value="47" placeholder="Years" />
                <input id="wMonthsC" type="number" min="0" max="11" value="0" placeholder="Months" />
              </div>
            </div>
            <div class="group">
              <label id="lMDateC">Date of Marriage</label>
              <input id="mDateC" type="date" value="1993-05-10" />
            </div>
          </div>

          <div class="group">
            <label id="lRefDate">Reference / Current Date</label>
            <input id="refDate" type="date" />
          </div>

          <div id="errorBox" class="error hidden"></div>

          <div class="actions">
            <button type="submit" class="btn primary" id="btnCalc">Calculate</button>
            <button type="button" class="btn secondary" id="btnSwap">Swap</button>
            <button type="button" class="btn secondary" id="btnReset">Reset</button>
          </div>
        </form>
      </section>

      <section class="results" id="resultsPanel">
        <div class="accuracy" id="accuracyNote"></div>
        <div id="warnBox" class="warn hidden"></div>
        <div class="spouse-grid">
          <div class="spouse-card husband">
            <div class="spouse-head" id="cardHHead">HUSBAND</div>
            <div class="spouse-body">
              <div class="label" id="cardHL1">Age at Marriage</div>
              <div class="big" id="hMarAge">—</div>
              <div class="sub" id="hCurOut">—</div>
              <div class="sub" id="hDobOut">—</div>
            </div>
          </div>
          <div class="spouse-card wife">
            <div class="spouse-head" id="cardWHead">WIFE</div>
            <div class="spouse-body">
              <div class="label" id="cardWL1">Age at Marriage</div>
              <div class="big" id="wMarAge">—</div>
              <div class="sub" id="wCurOut">—</div>
              <div class="sub" id="wDobOut">—</div>
            </div>
          </div>
        </div>

        <div class="card summary-card">
          <h2 id="sumHeading">Marriage Summary</h2>
          <dl id="summaryList"></dl>
          <div class="actions">
            <button type="button" class="btn secondary" onclick="window.print()" id="btnPrint">Print Report</button>
            <button type="button" class="btn secondary" id="btnShare">Share Results</button>
          </div>
        </div>
      </section>
    </div>
  </main>

  <footer class="container footer">
    <p id="tPrivacy">All calculations run locally in your browser. No personal dates or ages are sent to any server.</p>
  </footer>

  <script src="./app.js"></script>
</body>
</html>
`;

const STANDALONE_CSS = `:root {
  --navy: #1B2A4A;
  --navy-soft: #F6F8FB;
  --pink: #9D2853;
  --pink-bg: #FCE7EE;
  --pink-soft: #FDF4F7;
  --border: #E5E8F0;
  --muted: #51607A;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: "Segoe UI", "Nirmala UI", "Noto Sans Oriya", system-ui, sans-serif;
  background: #FFFFFF;
  color: var(--navy);
  line-height: 1.5;
}
.container { max-width: 1120px; margin: 0 auto; padding: 0 20px; }
.topbar { border-bottom: 1px solid var(--border); background: #FFFFFF; position: sticky; top: 0; z-index: 10; }
.topbar-inner { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 16px; }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; }
.brand-icon { border-radius: 8px; }
.lang-switch { display: inline-flex; background: var(--navy-soft); border: 1px solid var(--border); border-radius: 10px; padding: 3px; }
.lang-switch button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; color: var(--muted); }
.lang-switch button.active { background: var(--navy); color: #FFFFFF; }
.main-content { padding-top: 28px; padding-bottom: 40px; }
.intro h1 { margin: 0; font-size: clamp(28px, 4vw, 40px); font-family: Georgia, "Nirmala UI", serif; }
.subtitle { margin: 4px 0 6px; font-size: 17px; color: var(--pink); font-style: italic; font-weight: 600; }
.meta { margin: 0 0 24px; font-size: 13px; color: var(--muted); }
.grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
@media (min-width: 900px) { .grid { grid-template-columns: 5fr 7fr; align-items: start; } }
.card { background: #FFFFFF; border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
.tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: var(--navy-soft); padding: 4px; border-radius: 12px; margin-bottom: 18px; }
.tab { border: 0; background: transparent; padding: 10px 8px; border-radius: 9px; font-size: 12px; font-weight: 600; color: var(--muted); cursor: pointer; }
.tab.active { background: #FFFFFF; color: var(--navy); box-shadow: 0 1px 2px rgba(27,42,74,0.08); }
.group { margin-bottom: 14px; }
.group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; color: var(--navy); }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
input { width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid #CFD6E4; border-radius: 12px; font-size: 15px; color: var(--navy); background: #FFFFFF; }
input:focus { outline: 2px solid var(--navy); outline-offset: 1px; }
.choice { min-height: 44px; border: 1px solid #CFD6E4; border-radius: 12px; background: #FFFFFF; color: var(--navy); font-weight: 600; cursor: pointer; }
.choice.active { background: var(--navy); color: #FFFFFF; border-color: var(--navy); }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
.btn { min-height: 46px; padding: 0 18px; border-radius: 12px; font-weight: 600; font-size: 14px; cursor: pointer; border: 1px solid transparent; }
.btn.primary { background: var(--navy); color: #FFFFFF; flex: 1; }
.btn.secondary { background: var(--navy-soft); color: var(--navy); border-color: var(--border); }
.hidden { display: none !important; }
.error { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; padding: 10px 12px; border-radius: 12px; font-size: 13px; margin-top: 10px; }
.warn { background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; padding: 10px 12px; border-radius: 12px; font-size: 13px; margin-bottom: 14px; }
.accuracy { font-size: 13px; color: var(--muted); margin-bottom: 12px; }
.spouse-grid { display: grid; grid-template-columns: 1fr; gap: 16px; margin-bottom: 18px; }
@media (min-width: 540px) { .spouse-grid { grid-template-columns: 1fr 1fr; } }
.spouse-card { border-radius: 18px; overflow: hidden; border: 1px solid var(--border); }
.spouse-card.husband { background: var(--navy-soft); }
.spouse-card.wife { background: var(--pink-soft); border-color: #F2AEC4; }
.spouse-head { padding: 14px 18px; font-weight: 700; font-size: 13px; letter-spacing: 0.06em; }
.husband .spouse-head { background: var(--navy); color: #FFFFFF; }
.wife .spouse-head { background: var(--pink-bg); color: var(--pink); }
.spouse-body { padding: 18px; }
.spouse-body .label { font-size: 13px; color: var(--muted); }
.spouse-body .big { font-size: 28px; font-weight: 700; margin: 6px 0 12px; font-variant-numeric: tabular-nums; }
.wife .spouse-body .big { color: var(--pink); }
.spouse-body .sub { font-size: 13px; color: var(--muted); margin-top: 4px; }
.summary-card h2 { margin: 0 0 12px; font-size: 18px; }
dl { margin: 0; }
dl div { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid #EEF1F7; font-size: 14px; }
dl dt { color: var(--muted); }
dl dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }
.footer { border-top: 1px solid var(--border); padding: 20px; font-size: 12px; color: var(--muted); }
@media print { .topbar, .card:first-child, .actions, .footer { display: none !important; } .grid { grid-template-columns: 1fr; } }
`;

const STANDALONE_JS = `(function() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(function() {});
  }
  var lang = 'en';
  var mode = 'knownAge';
  var knownSpouse = 'husband';
  var lastText = '';

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysInMonth(y, m) { return new Date(y, m, 0).getDate(); }
  function parseISO(s) {
    var p = (s || '').split('-');
    if (p.length !== 3) return null;
    var y = +p[0], m = +p[1], d = +p[2];
    if (!y || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
    return { y: y, m: m, d: d };
  }
  function cmp(a, b) { return a.y !== b.y ? a.y - b.y : a.m !== b.m ? a.m - b.m : a.d - b.d; }
  function diffCal(s, e) {
    if (cmp(e, s) < 0) {
      var r = diffCal(e, s);
      return { y: -r.y, m: -r.m, d: -r.d, neg: true };
    }
    var y = e.y - s.y, m = e.m - s.m, d = e.d - s.d;
    if (d < 0) {
      m--;
      var pm = e.m - 1, py = e.y;
      if (pm === 0) { pm = 12; py--; }
      d += daysInMonth(py, pm);
      while (d < 0) {
        m--; pm--;
        if (pm === 0) { pm = 12; py--; }
        d += daysInMonth(py, pm);
      }
    }
    if (m < 0) { y--; m += 12; }
    return { y: y, m: m, d: d, neg: false };
  }
  function fmt(o, days) {
    var y = Math.abs(o.y), m = Math.abs(o.m), d = Math.abs(o.d);
    if (lang === 'or') {
      var out = [y + ' ବର୍ଷ'];
      if (m > 0 || days) out.push(m + ' ମାସ');
      if (days) out.push(d + ' ଦିନ');
      return (o.neg ? '−' : '') + out.join(', ');
    }
    var out = [y + (y === 1 ? ' year' : ' years')];
    if (m > 0 || days) out.push(m + (m === 1 ? ' month' : ' months'));
    if (days) out.push(d + (d === 1 ? ' day' : ' days'));
    return (o.neg ? '−' : '') + out.join(', ');
  }
  function subYM(d, y, m) {
    var tot = d.y * 12 + (d.m - 1) - (y * 12 + m);
    var ny = Math.floor(tot / 12);
    var nm = ((tot % 12) + 12) % 12 + 1;
    return { y: ny, m: nm, d: Math.min(d.d, daysInMonth(ny, nm)) };
  }
  function $(id) { return document.getElementById(id); }

  function applyLang() {
    var or = lang === 'or';
    $('tTitle').textContent = or ? 'ବିବାହ ବୟସ କାଲକୁଲେଟର୍' : 'Marriage Age Calculator';
    $('tSubtitle').textContent = or ? 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀଙ୍କ ବୟସ ବିଶ୍ଳେଷଣ' : 'Husband & Wife Age Analysis';
    $('tabA').textContent = or ? 'ମୋଡ୍ A · ଜଣା ବୟସ' : 'Mode A · Known Age';
    $('tabB').textContent = or ? 'ମୋଡ୍ B · ଜନ୍ମ ତାରିଖ' : 'Mode B · By Dates';
    $('tabC').textContent = or ? 'ମୋଡ୍ C · ବୟସ ଓ ତାରିଖ' : 'Mode C · Age & Date';
    $('cardHHead').textContent = or ? 'ସ୍ୱାମୀ' : 'HUSBAND';
    $('cardWHead').textContent = or ? 'ସ୍ତ୍ରୀ' : 'WIFE';
    $('cardHL1').textContent = or ? 'ବିବାହ ସମୟରେ ବୟସ' : 'Age at Marriage';
    $('cardWL1').textContent = or ? 'ବିବାହ ସମୟରେ ବୟସ' : 'Age at Marriage';
    $('sumHeading').textContent = or ? 'ବିବାହ ସାରାଂଶ' : 'Marriage Summary';
    $('btnCalc').textContent = or ? 'ହିସାବ କରନ୍ତୁ' : 'Calculate';
    $('btnSwap').textContent = or ? 'ଅଦଳବଦଳ' : 'Swap';
    $('btnReset').textContent = or ? 'ରିସେଟ୍' : 'Reset';
    $('btnPrint').textContent = or ? 'ପ୍ରିଣ୍ଟ କରନ୍ତୁ' : 'Print Report';
    $('btnShare').textContent = or ? 'ସେୟାର୍ କରନ୍ତୁ' : 'Share Results';
    $('langEn').classList.toggle('active', !or);
    $('langOr').classList.toggle('active', or);
    calculate();
  }

  function setMode(next) {
    mode = next;
    ['tabA', 'tabB', 'tabC'].forEach(function(id) {
      $(id).classList.toggle('active', $(id).getAttribute('data-mode') === mode);
    });
    $('modeAFields').classList.toggle('hidden', mode !== 'knownAge');
    $('modeBFields').classList.toggle('hidden', mode !== 'marriageDate');
    $('modeCFields').classList.toggle('hidden', mode !== 'currentAgeAndDate');
    calculate();
  }

  function calculate() {
    var err = $('errorBox'), warn = $('warnBox');
    err.classList.add('hidden'); warn.classList.add('hidden');
    var ref = parseISO($('refDate').value) || parseISO(todayISO());
    var today = parseISO(todayISO());
    var warnings = [];
    var hMar, wMar, hCur, wCur, diff, older, married, accuracy, mDateStr = '';

    if (mode === 'knownAge') {
      var hY = +$('hYearsA').value || 0, hM = +$('hMonthsA').value || 0;
      var wY = +$('wYearsA').value || 0, wM = +$('wMonthsA').value || 0;
      var kY = +$('kYearsA').value || 0, kM = +$('kMonthsA').value || 0;
      if (hM > 11 || wM > 11 || kM > 11) {
        err.textContent = lang === 'or' ? 'ମାସ ୦ ରୁ ୧୧ ମଧ୍ୟରେ ହେବା ଉଚିତ୍।' : 'Months must be between 0 and 11.';
        err.classList.remove('hidden'); return;
      }
      var hTot = hY * 12 + hM, wTot = wY * 12 + wM, kTot = kY * 12 + kM;
      var knownCur = knownSpouse === 'husband' ? hTot : wTot;
      if (kTot > knownCur) {
        err.textContent = lang === 'or' ? 'ଜଣା ବିବାହ ବୟସ ବର୍ତ୍ତମାନ ବୟସଠାରୁ ଅଧିକ ହୋଇପାରିବ ନାହିଁ।' : 'Known marriage age cannot exceed current age.';
        err.classList.remove('hidden'); return;
      }
      var elapsed = knownCur - kTot;
      var hmTot = knownSpouse === 'husband' ? kTot : hTot - elapsed;
      var wmTot = knownSpouse === 'wife' ? kTot : wTot - elapsed;
      hMar = { y: Math.floor(Math.abs(hmTot)/12), m: Math.abs(hmTot)%12, d: 0, neg: hmTot < 0 };
      wMar = { y: Math.floor(Math.abs(wmTot)/12), m: Math.abs(wmTot)%12, d: 0, neg: wmTot < 0 };
      hCur = { y: hY, m: hM, d: 0, neg: false };
      wCur = { y: wY, m: wM, d: 0, neg: false };
      married = { y: Math.floor(elapsed/12), m: elapsed%12, d: 0, neg: false };
      var df = hTot - wTot;
      older = df > 0 ? 'husband' : df < 0 ? 'wife' : 'same';
      diff = { y: Math.floor(Math.abs(df)/12), m: Math.abs(df)%12, d: 0, neg: false };
      if (hmTot < 0) warnings.push(lang === 'or' ? 'ସତର୍କତା: ସ୍ୱାମୀଙ୍କ ବିବାହ ବୟସ ଶୂନ୍ୟରୁ କମ୍।' : 'Warning: Husband marriage age is below zero.');
      if (wmTot < 0) warnings.push(lang === 'or' ? 'ସତର୍କତା: ସ୍ତ୍ରୀଙ୍କ ବିବାହ ବୟସ ଶୂନ୍ୟରୁ କମ୍।' : 'Warning: Wife marriage age is below zero.');
      accuracy = (hM || wM || kM)
        ? (lang === 'or' ? 'ଆନୁମାନିକ (ବର୍ଷ ଓ ମାସ)' : 'Estimated (Years & Months — ±1 month range)')
        : (lang === 'or' ? 'ଆନୁମାନିକ (କେବଳ ପୂର୍ଣ୍ଣ ବର୍ଷ)' : 'Estimated (Completed Years only — ±1 year range)');
    } else if (mode === 'marriageDate') {
      var hd = parseISO($('hDob').value), wd = parseISO($('wDob').value), md = parseISO($('mDateB').value);
      if (!hd || !wd || !md) {
        err.textContent = lang === 'or' ? 'ସଠିକ୍ ତାରିଖ ଦିଅନ୍ତୁ।' : 'Please enter valid dates.';
        err.classList.remove('hidden'); return;
      }
      if (cmp(md, today) > 0) {
        err.textContent = lang === 'or' ? 'ବିବାହ ତାରିଖ ଭବିଷ୍ୟତର ହୋଇପାରିବ ନାହିଁ।' : 'Marriage date cannot be in the future.';
        err.classList.remove('hidden'); return;
      }
      if (cmp(md, hd) < 0 || cmp(md, wd) < 0) {
        err.textContent = lang === 'or' ? 'ବିବାହ ତାରିଖ ଜନ୍ମ ତାରିଖଠାରୁ ପୂର୍ବରୁ ହୋଇପାରିବ ନାହିଁ।' : 'Marriage date cannot be before a date of birth.';
        err.classList.remove('hidden'); return;
      }
      hMar = diffCal(hd, md); wMar = diffCal(wd, md);
      hCur = diffCal(hd, ref); wCur = diffCal(wd, ref);
      married = cmp(ref, md) >= 0 ? diffCal(md, ref) : { y:0, m:0, d:0, neg:false };
      var c = cmp(hd, wd);
      older = c < 0 ? 'husband' : c > 0 ? 'wife' : 'same';
      diff = c < 0 ? diffCal(hd, wd) : diffCal(wd, hd);
      mDateStr = $('mDateB').value;
      accuracy = lang === 'or' ? 'ସଠିକ୍ କ୍ୟାଲେଣ୍ଡର୍ ହିସାବ (ଜନ୍ମ ତାରିଖ ଆଧାରିତ)' : 'Exact Calendar Calculation (DOB-based, leap years included)';
    } else {
      var hY = +$('hYearsC').value || 0, hM = +$('hMonthsC').value || 0;
      var wY = +$('wYearsC').value || 0, wM = +$('wMonthsC').value || 0;
      var md = parseISO($('mDateC').value);
      if (!md || cmp(md, today) > 0) {
        err.textContent = lang === 'or' ? 'ସଠିକ୍ ଅତୀତ ବିବାହ ତାରିଖ ଦିଅନ୍ତୁ।' : 'Please enter a valid non-future marriage date.';
        err.classList.remove('hidden'); return;
      }
      var hb = subYM(ref, hY, hM), wb = subYM(ref, wY, wM);
      hMar = diffCal(hb, md); wMar = diffCal(wb, md);
      hCur = { y: hY, m: hM, d: 0, neg: false }; wCur = { y: wY, m: wM, d: 0, neg: false };
      married = diffCal(md, ref);
      var df = (hY*12+hM) - (wY*12+wM);
      older = df > 0 ? 'husband' : df < 0 ? 'wife' : 'same';
      diff = { y: Math.floor(Math.abs(df)/12), m: Math.abs(df)%12, d: 0, neg: false };
      mDateStr = $('mDateC').value;
      accuracy = lang === 'or' ? 'ଆନୁମାନିକ (ବର୍ତ୍ତମାନ ବୟସ ଓ ବିବାହ ତାରିଖ)' : 'Estimated (from current age & marriage date)';
      if (hMar.neg) warnings.push('Husband marriage age is negative.');
      if (wMar.neg) warnings.push('Wife marriage age is negative.');
    }

    var showDays = mode !== 'knownAge';
    $('accuracyNote').textContent = accuracy;
    if (warnings.length) { warn.textContent = warnings.join(' '); warn.classList.remove('hidden'); }
    $('hMarAge').textContent = fmt(hMar, showDays);
    $('wMarAge').textContent = fmt(wMar, showDays);
    $('hCurOut').textContent = (lang === 'or' ? 'ବର୍ତ୍ତମାନ: ' : 'Current: ') + fmt(hCur, mode === 'marriageDate');
    $('wCurOut').textContent = (lang === 'or' ? 'ବର୍ତ୍ତମାନ: ' : 'Current: ') + fmt(wCur, mode === 'marriageDate');
    $('hDobOut').textContent = mode === 'marriageDate' ? ((lang === 'or' ? 'ଜନ୍ମ: ' : 'DOB: ') + $('hDob').value) : '';
    $('wDobOut').textContent = mode === 'marriageDate' ? ((lang === 'or' ? 'ଜନ୍ମ: ' : 'DOB: ') + $('wDob').value) : '';

    var rows = [
      [lang === 'or' ? 'ବୟସ ପାର୍ଥକ୍ୟ' : 'Age Difference', older === 'same' ? (lang === 'or' ? 'ସମାନ ବୟସ' : 'Same age') : ((older === 'husband' ? (lang === 'or' ? 'ସ୍ୱାମୀ ବଡ଼: ' : 'Husband older by ') : (lang === 'or' ? 'ସ୍ତ୍ରୀ ବଡ଼: ' : 'Wife older by ')) + fmt(diff, mode === 'marriageDate'))],
      [lang === 'or' ? 'ବିବାହ ସମୟକାଳ' : 'Years Married', fmt(married, showDays)]
    ];
    if (mDateStr) rows.push([lang === 'or' ? 'ବିବାହ ତାରିଖ' : 'Marriage Date', mDateStr]);
    $('summaryList').innerHTML = rows.map(function(r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    lastText = 'Husband at marriage: ' + fmt(hMar, showDays) + '\\nWife at marriage: ' + fmt(wMar, showDays) + '\\nYears married: ' + fmt(married, showDays);
  }

  $('refDate').value = todayISO();
  $('calcForm').addEventListener('submit', function(e) { e.preventDefault(); calculate(); });
  ['tabA', 'tabB', 'tabC'].forEach(function(id) { $(id).addEventListener('click', function() { setMode($(id).getAttribute('data-mode')); }); });
  $('pickHusband').addEventListener('click', function() { knownSpouse = 'husband'; $('pickHusband').classList.add('active'); $('pickWife').classList.remove('active'); calculate(); });
  $('pickWife').addEventListener('click', function() { knownSpouse = 'wife'; $('pickWife').classList.add('active'); $('pickHusband').classList.remove('active'); calculate(); });
  $('langEn').addEventListener('click', function() { lang = 'en'; applyLang(); });
  $('langOr').addEventListener('click', function() { lang = 'or'; applyLang(); });
  $('btnSwap').addEventListener('click', function() {
    var t;
    if (mode === 'knownAge') {
      t = $('hYearsA').value; $('hYearsA').value = $('wYearsA').value; $('wYearsA').value = t;
      t = $('hMonthsA').value; $('hMonthsA').value = $('wMonthsA').value; $('wMonthsA').value = t;
      knownSpouse = knownSpouse === 'husband' ? 'wife' : 'husband';
      $('pickHusband').classList.toggle('active', knownSpouse === 'husband');
      $('pickWife').classList.toggle('active', knownSpouse === 'wife');
    } else if (mode === 'marriageDate') {
      t = $('hDob').value; $('hDob').value = $('wDob').value; $('wDob').value = t;
    } else {
      t = $('hYearsC').value; $('hYearsC').value = $('wYearsC').value; $('wYearsC').value = t;
      t = $('hMonthsC').value; $('hMonthsC').value = $('wMonthsC').value; $('wMonthsC').value = t;
    }
    calculate();
  });
  $('btnReset').addEventListener('click', function() {
    $('hYearsA').value = '56'; $('hMonthsA').value = '0'; $('wYearsA').value = '47'; $('wMonthsA').value = '0'; $('kYearsA').value = '23'; $('kMonthsA').value = '0';
    $('refDate').value = todayISO(); calculate();
  });
  $('btnShare').addEventListener('click', function() {
    if (navigator.share) navigator.share({ title: 'Marriage Age Calculator', text: lastText }).catch(function() {});
    else if (navigator.clipboard) navigator.clipboard.writeText(lastText);
  });
  calculate();
})();
`;

const STANDALONE_MANIFEST = JSON.stringify(
  {
    id: './',
    name: 'Marriage Age Calculator',
    short_name: 'MarriageAge',
    description:
      'Offline Husband & Wife Marriage Age Calculator PWA supporting age-based and exact date-of-birth calculations in English and Odia.',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    theme_color: '#1B2A4A',
    background_color: '#FFFFFF',
    icons: [
      { src: './pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: './pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: './pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  },
  null,
  2
);

const STANDALONE_SW = `const CACHE_NAME = 'marriage-age-calc-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon.svg',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
`;

const STANDALONE_README = `Marriage Age Calculator — Standalone Offline PWA Package
========================================================

Included Files:
- index.html
- style.css
- app.js
- manifest.json
- service-worker.js
- icon.svg, pwa-192x192.png, pwa-512x512.png, pwa-maskable-512x512.png, apple-touch-icon.png

How to Install & Use Offline:
1. Extract the ZIP folder.
2. Host the folder over HTTPS (or localhost, e.g. "npx serve .") so the browser enables Service Worker & PWA installation.
3. On Android (Chrome): Open the URL -> tap Menu (three dots) -> "Install app".
4. On Windows (Chrome / Edge): Open the URL -> click the Install icon in the address bar.
5. After the first load, all files are cached and the app works 100% offline.

Verified Test Examples:
- Example 1: Husband 56, Wife 47, Husband married at 23 -> Wife married at 14, Difference 9 years.
- Example 2: Husband 56, Wife 47, Wife married at 20 -> Husband married at 29, Difference 9 years.
`;

export async function downloadStandaloneZip(): Promise<void> {
  const zip = new JSZip();
  zip.file('index.html', STANDALONE_HTML);
  zip.file('style.css', STANDALONE_CSS);
  zip.file('app.js', STANDALONE_JS);
  zip.file('manifest.json', STANDALONE_MANIFEST);
  zip.file('service-worker.js', STANDALONE_SW);
  zip.file('README.txt', STANDALONE_README);

  const iconFiles = [
    'icon.svg',
    'pwa-192x192.png',
    'pwa-512x512.png',
    'pwa-maskable-512x512.png',
    'apple-touch-icon.png',
  ];

  await Promise.all(
    iconFiles.map(async (name) => {
      try {
        const res = await fetch(`/${name}`);
        if (res.ok) {
          const blob = await res.blob();
          zip.file(name, blob);
        }
      } catch {
        // Offline fallback: skip binary icon if not cached yet
      }
    })
  );

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'marriage-age-calculator-pwa.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
