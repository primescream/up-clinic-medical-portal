/**
 * Awadh Swasthya Clinic & Medical Store — Interactive Public Transparency Portal
 * 100% client-side, zero-login public access, bilingual EN/HI, offline QR standee,
 * and local Owner Compliance Editor with CSV stock import & data.js export.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'up_medical_portal_data_v1';
  const LANG_KEY = 'up_medical_portal_lang_v1';

  const state = {
    lang: localStorage.getItem(LANG_KEY) || 'en',
    data: loadData(),
    feeCategory: 'all',
    sortKey: 'brand',
    sortDir: 'asc',
    showMargin: true,
    activeDrawerTab: 'clinic'
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {
      /* ignore corrupt storage */
    }
    return deepClone(window.DEFAULT_CLINIC_DATA);
  }

  function saveData(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch (err) {
      showToast('Storage full (try smaller photos). Export data.js to save.');
      return;
    }
    renderAll();
    if (!silent) showToast(state.lang === 'hi' ? 'डेटा सफलतापूर्वक सहेजा गया।' : 'Saved locally & portal updated.');
  }

  function t(key) {
    const dict = window.I18N[state.lang] || window.I18N.en;
    return dict[key] || window.I18N.en[key] || key;
  }

  function pick(obj, enKey, hiKey) {
    return state.lang === 'hi' ? (obj[hiKey] || obj[enKey]) : (obj[enKey] || obj[hiKey]);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function money(n) {
    const v = Number(n || 0);
    return '₹' + v.toLocaleString('en-IN', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }

  function moneyFixed(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function initials(name) {
    const parts = String(name || 'U').replace(/^(Dr\.|Shri|Smt\.)\s+/i, '').trim().split(/\s+/);
    return (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
  }

  function getIstDate() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc + 5.5 * 3600000);
  }

  function isShiftActive(startHour, endHour, istHour) {
    if (startHour < endHour) return istHour >= startHour && istHour < endHour;
    return istHour >= startHour || istHour < endHour; // Overnight shift
  }

  function getActivePharmacist() {
    const ist = getIstDate();
    const h = ist.getHours() + ist.getMinutes() / 60;
    return state.data.pharmacists.find((p) => isShiftActive(Number(p.startHour), Number(p.endHour), h)) || state.data.pharmacists[0];
  }

  function isDoctorOnDuty(doc) {
    if (!Array.isArray(doc.windows)) return false;
    const ist = getIstDate();
    const h = ist.getHours() + ist.getMinutes() / 60;
    return doc.windows.some(([s, e]) => h >= s && h < e);
  }

  function getStockAgeDays() {
    const last = new Date(state.data.lastStockUpdated);
    if (isNaN(last.getTime())) return 99;
    return Math.max(0, Math.floor((Date.now() - last.getTime()) / 86400000));
  }

  function formatDateIST(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '—');
    return d.toLocaleDateString(state.lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function calcMarginPct(m) {
    if (!m.ptc || m.ptc <= 0) return 0;
    return ((m.ptc - m.ptr) / m.ptc) * 100;
  }

  function calcSavingsPct(m) {
    if (!m.mrp || m.mrp <= 0) return 0;
    return Math.max(0, ((m.mrp - m.ptc) / m.mrp) * 100);
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-show'), 2800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast((label || 'Text') + ' — ' + t('lblCopied')));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast((label || 'Text') + ' — ' + t('lblCopied'));
    }
  }

  function getQrUrl() {
    const custom = (state.data.publicUrl || '').trim();
    if (custom) return custom;
    if (window.location.protocol.startsWith('http')) return window.location.href.split('#')[0];
    return 'https://your-clinic-store.netlify.app';
  }

  // ---- Apply Static i18n Strings ----
  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    const search = document.getElementById('stockSearch');
    if (search) search.placeholder = t('searchPlaceholder');

    document.getElementById('langEn').classList.toggle('is-active', state.lang === 'en');
    document.getElementById('langEn').setAttribute('aria-pressed', String(state.lang === 'en'));
    document.getElementById('langHi').classList.toggle('is-active', state.lang === 'hi');
    document.getElementById('langHi').setAttribute('aria-pressed', String(state.lang === 'hi'));
  }

  // ---- Render Header, Clock & Hero ----
  function renderClock() {
    const ist = getIstDate();
    const formatted = ist.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const el = document.getElementById('liveClockIST');
    if (el) el.textContent = `IST ${formatted}`;
  }

  function renderHeroAndRibbon() {
    const c = state.data.clinic;
    const isSample = Boolean(state.data.isSample);
    document.getElementById('sampleBadge').hidden = !isSample;
    document.getElementById('sampleBanner').hidden = !isSample;

    const name = pick(c, 'nameEn', 'nameHi');
    const tagline = pick(c, 'taglineEn', 'taglineHi');
    const address = pick(c, 'addressEn', 'addressHi');

    document.title = `${name} — UP FSDA & CEA Transparency Portal`;
    document.getElementById('headerBrandName').textContent = name;
    document.getElementById('headerBrandSub').textContent = `${c.district}, UP · Form 20/21 & CMO Reg.`;
    document.getElementById('heroClinicName').textContent = name;
    document.getElementById('heroClinicTagline').textContent = tagline;
    document.getElementById('verifyGstTag').textContent = `GSTIN: ${c.gstin}`;
    document.getElementById('footerAddress').textContent = `${address} · ${c.phone}`;
    document.getElementById('footerCopyright').textContent = `© ${new Date().getFullYear()} ${name}`;

    document.getElementById('heroMetaRow').innerHTML = `
      <span class="hero__meta-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>${esc(address)}</span>
      </span>
      <span class="hero__meta-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.07 8.81 2 2 0 0 1 5.05 6.6h3a2 2 0 0 1 2 1.72 12.8 12.8 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L9.09 14.4a16 16 0 0 0 6.51 6.51l1.16-1.21a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>
        <span class="mono">${esc(c.phone)}</span>
      </span>
      <span class="hero__meta-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
        <span>${esc(pick(c, 'opdHoursEn', 'opdHoursHi'))}</span>
      </span>
    `;

    const f20 = state.data.licences.find((l) => l.id === 'form20');
    const f21 = state.data.licences.find((l) => l.id === 'form21');
    const cmo = state.data.licences.find((l) => l.id === 'cmo');
    const activePh = getActivePharmacist();
    const age = getStockAgeDays();
    const stockState = age <= 5 ? t('lblCompliant') : age <= 7 ? t('lblDueSoon') : t('lblOverdue');
    document.getElementById('ribbonStockStatus').textContent =
      `${state.lang === 'hi' ? 'स्टॉक' : 'Stock'}: ${age === 0 ? t('updatedToday') : `${age} ${t('daysAgoSuffix')}`}`;

    document.getElementById('heroVerifyRows').innerHTML = `
      <div class="verify-row">
        <div>
          <span class="verify-row__label">${esc(t('lblDrugLic'))}</span>
          <span class="verify-row__value">${esc(f20?.number || '—')} · ${esc(f21?.number || '—')}</span>
          <span class="verify-row__sub">${esc(t('lblValidUpto'))}: ${esc(f20?.validUpto || '—')}</span>
        </div>
        <span class="badge badge--ok">✓</span>
      </div>
      <div class="verify-row">
        <div>
          <span class="verify-row__label">${esc(t('lblCmoReg'))}</span>
          <span class="verify-row__value">${esc(cmo?.number || '—')}</span>
          <span class="verify-row__sub">${esc(t('lblValidUpto'))}: ${esc(cmo?.validUpto || '—')}</span>
        </div>
        <span class="badge badge--ok">✓</span>
      </div>
      <div class="verify-row">
        <div>
          <span class="verify-row__label">${esc(t('lblPharmacist'))}</span>
          <span class="verify-row__value">${esc(activePh?.name || '—')}</span>
          <span class="verify-row__sub">${esc(activePh?.uppcReg || '')} · ${esc(t('lblOnDutyNow'))}</span>
        </div>
        <span class="badge badge--ok"><span class="dot dot--pulse"></span></span>
      </div>
      <div class="verify-row">
        <div>
          <span class="verify-row__label">${esc(t('lblStockSync'))}</span>
          <span class="verify-row__value">${esc(formatDateIST(state.data.lastStockUpdated))}</span>
          <span class="verify-row__sub">${esc(age === 0 ? t('updatedToday') : `${age} ${t('daysAgoSuffix')}`)} · ${esc(stockState)}</span>
        </div>
        <span class="badge ${age <= 5 ? 'badge--ok' : age <= 7 ? 'badge--warn' : 'badge--danger'}">${age <= 7 ? '≤7d' : '>7d'}</span>
      </div>
    `;

    // KPI strip
    const meds = state.data.medicines;
    const avgSavings = meds.length
      ? meds.reduce((acc, m) => acc + calcSavingsPct(m), 0) / meds.length
      : 0;
    const latestTemp = state.data.coldChainLogs[state.data.coldChainLogs.length - 1];
    const opdMin = Math.min(...state.data.doctors.map((d) => Number(d.fee) || 0));

    document.getElementById('kpiStrip').innerHTML = `
      <div class="kpi-card">
        <div>
          <div class="kpi-card__label">${esc(t('kpiStockTitle'))}</div>
          <div class="kpi-card__value">${meds.length}</div>
          <div class="kpi-card__note">${esc(t('kpiStockSub'))}</div>
        </div>
        <div class="kpi-card__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
        </div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-card__label">${esc(t('kpiSavingsTitle'))}</div>
          <div class="kpi-card__value">${avgSavings.toFixed(1)}%</div>
          <div class="kpi-card__note">${esc(t('kpiSavingsSub'))}</div>
        </div>
        <div class="kpi-card__icon kpi-card__icon--ok">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-card__label">${esc(t('kpiColdTitle'))}</div>
          <div class="kpi-card__value">${latestTemp ? latestTemp.pm.toFixed(1) + '°C' : '—'}</div>
          <div class="kpi-card__note">${esc(t('kpiColdSub'))}</div>
        </div>
        <div class="kpi-card__icon kpi-card__icon--cold">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>
        </div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-card__label">${esc(t('kpiFeesTitle'))}</div>
          <div class="kpi-card__value">${isFinite(opdMin) ? money(opdMin) + '+' : '—'}</div>
          <div class="kpi-card__note">${esc(t('kpiFeesSub'))}</div>
        </div>
        <div class="kpi-card__icon kpi-card__icon--navy">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>
        </div>
      </div>
    `;
  }

  // ---- Compliance Checklist Grid ----
  function renderComplianceMatrix() {
    const hi = state.lang === 'hi';
    const items = [
      { law: 'UP FSDA · 3208', title: hi ? 'बिना लॉगिन सार्वजनिक वेबसाइट' : 'Zero-Login Public Website', desc: hi ? 'कोई पासवर्ड, OTP या ऐप डाउनलोड आवश्यक नहीं — मोबाइल व डेस्कटॉप पर तुरंत उपलब्ध।' : 'Open instantaneously to citizens & Drug Inspectors with zero login, OTP, or app wall.', href: '#top' },
      { law: 'UP FSDA · 3208', title: hi ? 'ड्रग लाइसेंस (फॉर्म 20 / 21)' : 'Drug Licences (Form 20 / 21)', desc: hi ? 'फर्म नाम, पूरा पता, वैध लाइसेंस संख्या, वैधता तिथि व जारीकर्ता प्राधिकारी।' : 'Legal name, licensed premises address, Form 20/21 numbers, validity dates & authority.', href: '#licences' },
      { law: 'UP FSDA · 3208', title: hi ? 'लाइसेंस धारक एवं फार्मासिस्ट फोटो' : 'Proprietor & UPPC Pharmacist Photo', desc: hi ? 'लाइसेंस धारक व UPPC पंजीकृत फार्मासिस्ट का नाम, रजि. नंबर, फोटो और शिफ्ट रोस्टर।' : 'Proprietor profile plus active UPPC Pharmacist name, reg. no., photo & 24×7 shift roster.', href: '#licences' },
      { law: 'UP FSDA · 3208', title: hi ? 'साप्ताहिक स्टॉक अपडेट (≤ 7 दिन)' : 'Weekly Stock Refresh (≤ 7 Days)', desc: hi ? 'उपलब्ध/कम/अनुपलब्ध दवाओं की सूची व अंतिम अपडेट टाइमस्टैम्प।' : 'Live searchable inventory refreshed every 7 days with clear compliance countdown timestamp.', href: '#stock' },
      { law: 'Hospital Pharmacy', title: hi ? 'PTR vs PTC व MRP पारदर्शिता' : 'PTR vs PTC & MRP Disclosure', desc: hi ? 'निर्माता, ब्रांड, जेनेरिक सॉल्ट, खरीद मूल्य (PTR), मरीज़ मूल्य (PTC) व MRP।' : 'Mandatory hospital-pharmacy table showing Manufacturer, Brand, Generic Salt, PTR, PTC & MRP.', href: '#stock' },
      { law: 'UP FSDA · 3208', title: hi ? 'बिलिंग काउंटर QR कोड स्टैंडी' : 'Billing Counter QR Standee', desc: hi ? 'कैश काउंटर पर लगाने हेतु ऑफ़लाइन जनरेटेड QR कोड एवं प्रिंटेबल A4 स्टैंडी।' : 'Live offline scannable QR code & print-ready A4 acrylic counter standee template.', href: '#qr-standee' },
      { law: 'UP CEA Rules 2016', title: hi ? 'CMO पंजीकरण व UPMC डॉक्टर विवरण' : 'CMO Registration & UPMC Doctors', desc: hi ? 'ज़िला CMO द्वारा क्लिनिकल एस्टेब्लिशमेंट पंजीकरण एवं डॉक्टरों का UPMC नंबर।' : 'District Registering Authority (CMO) number plus each doctor’s UPMC registration.', href: '#doctors' },
      { law: 'CEA Section 28', title: hi ? 'OPD व सेवा शुल्क सूची का प्रदर्शन' : 'Conspicuous Rate List / OPD Fees', desc: hi ? 'OPD परामर्श, फॉलो-अप, प्रक्रियाएं एवं प्राथमिक जांचों की पारदर्शी दरें।' : 'Upfront bilingual rates for OPD consultations, minor procedures & diagnostic tests.', href: '#doctors' },
      { law: 'D&C Act / UPPCB', title: hi ? 'कोल्ड चेन, शेड्यूल H1 व BMW सुरक्षा' : 'Cold Chain, Sch. H1 & BMW Protocol', desc: hi ? '2°C–8°C फ्रिज लॉग, शेड्यूल H1 चेतावनी, GST बिलिंग व 4-बिन बायो-मेडिकल वेस्ट।' : '7-day 2°C–8°C temperature log, prescription controls, GST billing & 4-bin waste rules.', href: '#safety' }
    ];

    document.getElementById('complianceGrid').innerHTML = items.map((it) => `
      <a class="comp-item" href="${it.href}">
        <div class="comp-item__top">
          <span class="comp-item__law">${esc(it.law)}</span>
          <span class="badge badge--ok">✓ ${esc(t('lblCompliant'))}</span>
        </div>
        <h3 class="comp-item__title">${esc(it.title)}</h3>
        <p class="comp-item__desc">${esc(it.desc)}</p>
        <span class="comp-item__link">${esc(t('compJump'))}</span>
      </a>
    `).join('');
  }

  // ---- Medicine Stock & PTR/PTC Table ----
  function populateStockFilters() {
    const meds = state.data.medicines;
    const cats = [...new Set(meds.map((m) => m.category))].sort();
    const scheds = [...new Set(meds.map((m) => m.schedule))].sort();

    const catEl = document.getElementById('filterCategory');
    const prevCat = catEl.value;
    catEl.innerHTML = `<option value="">${esc(t('filterAllCat'))}</option>` +
      cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    catEl.value = prevCat;

    const schEl = document.getElementById('filterSchedule');
    const prevSch = schEl.value;
    schEl.innerHTML = `<option value="">${esc(t('filterAllSchedule'))}</option>` +
      scheds.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    schEl.value = prevSch;

    const stEl = document.getElementById('filterStatus');
    const prevSt = stEl.value;
    stEl.innerHTML = `
      <option value="">${esc(t('filterAllStatus'))}</option>
      <option value="in">${esc(t('statusIn'))}</option>
      <option value="low">${esc(t('statusLow'))}</option>
      <option value="out">${esc(t('statusOut'))}</option>
    `;
    stEl.value = prevSt;
  }

  function getFilteredMeds() {
    const q = (document.getElementById('stockSearch').value || '').trim().toLowerCase();
    const cat = document.getElementById('filterCategory').value;
    const sch = document.getElementById('filterSchedule').value;
    const st = document.getElementById('filterStatus').value;
    const genOnly = document.getElementById('filterGeneric').checked;

    const list = state.data.medicines.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (sch && m.schedule !== sch) return false;
      if (st && m.status !== st) return false;
      if (genOnly && !m.genericAlt) return false;
      if (q) {
        const hay = `${m.brand} ${m.salt} ${m.mfg} ${m.category} ${m.batch}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const k = state.sortKey;
      let va, vb;
      if (k === 'margin') { va = calcMarginPct(a); vb = calcMarginPct(b); }
      else if (k === 'ptr' || k === 'ptc' || k === 'mrp') { va = Number(a[k]); vb = Number(b[k]); }
      else { va = String(a[k] || '').toLowerCase(); vb = String(b[k] || '').toLowerCase(); }
      if (va < vb) return state.sortDir === 'asc' ? -1 : 1;
      if (va > vb) return state.sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }

  function renderFreshnessBar() {
    const age = getStockAgeDays();
    const dueDate = new Date(new Date(state.data.lastStockUpdated).getTime() + 7 * 86400000);
    const bar = document.getElementById('freshnessBar');
    bar.className = 'freshness-bar' + (age > 7 ? ' freshness-bar--danger' : age >= 6 ? ' freshness-bar--warn' : '');

    const daysLeft = 7 - age;
    const badgeClass = age > 7 ? 'badge--danger' : age >= 6 ? 'badge--warn' : 'badge--ok';
    const statusLabel = age > 7 ? t('lblOverdue') : age >= 6 ? t('lblDueSoon') : t('lblCompliant');
    const dueText = daysLeft >= 0
      ? `${t('inDaysPrefix')} ${daysLeft} ${t('daysUnit')} (${formatDateIST(dueDate)})`
      : `${t('overdueByPrefix')} ${Math.abs(daysLeft)} ${t('daysUnit')}`;

    bar.innerHTML = `
      <div class="freshness-bar__left">
        <span class="badge ${badgeClass}">
          <span class="dot"></span>
          ${esc(statusLabel)}
        </span>
        <span><strong>${esc(t('stockUpdatedPrefix'))}</strong> ${esc(formatDateIST(state.data.lastStockUpdated))} (${esc(age === 0 ? t('updatedToday') : `${age} ${t('daysAgoSuffix')}`)})</span>
      </div>
      <div class="small" style="font-weight:700">
        ${esc(t('stockNextDuePrefix'))} ${esc(dueText)}
      </div>
    `;
  }

  function statusBadgeHtml(m) {
    if (m.status === 'out' || Number(m.qty) === 0) {
      return `<span class="badge badge--danger">${esc(t('statusOut'))}</span>`;
    }
    if (m.status === 'low') {
      return `<span class="badge badge--warn">${esc(t('statusLow'))} (${esc(m.qty)})</span>`;
    }
    return `<span class="badge badge--ok">${esc(t('statusIn'))} (${esc(m.qty)})</span>`;
  }

  function renderMedicines() {
    renderFreshnessBar();
    const list = getFilteredMeds();
    document.getElementById('stockResultCount').textContent = `${list.length} / ${state.data.medicines.length}`;

    document.querySelectorAll('.col-margin').forEach((el) => {
      el.style.display = state.showMargin ? '' : 'none';
    });

    const emptyEl = document.getElementById('stockEmpty');
    const tbody = document.getElementById('medTableBody');
    const cards = document.getElementById('medCardsBody');

    if (!list.length) {
      tbody.innerHTML = '';
      cards.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;

    tbody.innerHTML = list.map((m) => {
      const margin = calcMarginPct(m);
      const savings = calcSavingsPct(m);
      const schedClass = m.schedule === 'Schedule H1' ? 'badge--danger' : m.schedule === 'Schedule C/C1' ? 'badge--cold' : m.schedule === 'Schedule H' ? 'badge--warn' : 'badge--neutral';
      return `
        <tr>
          <td>
            <div class="med-brand">${esc(m.brand)}</div>
            <div class="med-salt">${esc(m.salt)}</div>
            <div class="med-tags">
              <span class="badge badge--neutral">${esc(m.category)}</span>
              ${m.genericAlt ? `<span class="badge badge--ok">${esc(t('badgeGeneric'))}</span>` : ''}
            </div>
          </td>
          <td>
            <div>${esc(m.mfg)}</div>
            <div class="small muted">${esc(m.pack)}</div>
          </td>
          <td>
            <div class="mono">${esc(m.batch)}</div>
            <div class="small muted">Exp: ${esc(m.expiry)}</div>
          </td>
          <td>
            <span class="badge ${schedClass}">${esc(m.schedule)}</span>
            ${m.coldChain ? `<div class="mt-12" style="margin-top:5px"><span class="badge badge--cold">❄ ${esc(t('badgeColdChain'))}</span></div>` : ''}
          </td>
          <td class="num"><span class="price-ptr">${moneyFixed(m.ptr)}</span></td>
          <td class="num">
            <div class="price-ptc">${moneyFixed(m.ptc)}</div>
            ${savings >= 1 ? `<span class="savings-pill">−${savings.toFixed(0)}% vs MRP</span>` : ''}
          </td>
          <td class="num"><span class="price-mrp">${moneyFixed(m.mrp)}</span></td>
          ${state.showMargin ? `<td class="num col-margin"><span class="margin-pill ${margin >= 25 ? 'margin-pill--high' : ''}">${margin.toFixed(1)}%</span></td>` : ''}
          <td>${statusBadgeHtml(m)}</td>
        </tr>
      `;
    }).join('');

    cards.innerHTML = list.map((m) => {
      const margin = calcMarginPct(m);
      const savings = calcSavingsPct(m);
      return `
        <article class="med-card">
          <div class="med-card__top">
            <div>
              <div class="med-brand">${esc(m.brand)}</div>
              <div class="med-salt">${esc(m.salt)}</div>
            </div>
            ${statusBadgeHtml(m)}
          </div>
          <div class="med-tags">
            <span class="badge badge--neutral">${esc(m.schedule)}</span>
            <span class="badge badge--neutral">${esc(m.pack)}</span>
            ${m.coldChain ? `<span class="badge badge--cold">❄ 2°C–8°C</span>` : ''}
            ${m.genericAlt ? `<span class="badge badge--ok">${esc(t('badgeGeneric'))}</span>` : ''}
          </div>
          <div class="med-card__prices">
            <div><span class="med-card__price-lbl">PTR</span><span class="price-ptr">${moneyFixed(m.ptr)}</span></div>
            <div><span class="med-card__price-lbl">PTC</span><span class="price-ptc">${moneyFixed(m.ptc)}</span></div>
            <div><span class="med-card__price-lbl">MRP</span><span class="price-mrp">${moneyFixed(m.mrp)}</span></div>
          </div>
          <div class="med-card__foot">
            <span>${esc(m.mfg)}</span>
            <span>Batch <strong class="mono">${esc(m.batch)}</strong> · Exp ${esc(m.expiry)}</span>
            ${savings >= 1 ? `<span class="savings-pill">−${savings.toFixed(0)}%</span>` : ''}
            ${state.showMargin ? `<span class="margin-pill">Margin ${margin.toFixed(1)}%</span>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  // ---- Doctors & Rate List ----
  function renderAvatar(person, large) {
    const cls = large ? 'avatar avatar--lg' : 'avatar';
    if (person.photo) {
      return `<div class="${cls}"><img src="${esc(person.photo)}" alt="${esc(person.name)}" /></div>`;
    }
    return `<div class="${cls}" aria-hidden="true">${esc(initials(person.name))}</div>`;
  }

  function renderDoctorsAndFees() {
    document.getElementById('doctorsGrid').innerHTML = state.data.doctors.map((d) => {
      const onDuty = isDoctorOnDuty(d);
      return `
        <article class="person-card ${onDuty ? 'person-card--on-duty' : ''}">
          <div class="person-card__head">
            ${renderAvatar(d)}
            <div style="min-width:0">
              <div class="flex-row" style="gap:6px">
                <span class="badge ${onDuty ? 'badge--ok' : 'badge--neutral'}">
                  ${onDuty ? `<span class="dot dot--pulse"></span>` : ''}
                  ${esc(onDuty ? t('lblOnDutyNow') : t('lblOffDuty'))}
                </span>
              </div>
              <h3 class="person-card__name" style="margin-top:5px">${esc(d.name)}</h3>
              <div class="person-card__role">${esc(pick(d, 'specialtyEn', 'specialtyHi'))}</div>
              <div class="person-card__qual">${esc(d.qualification)}</div>
            </div>
          </div>
          <div class="person-kv">
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblUpmcNo'))}</span>
              <span class="person-kv__v mono">${esc(d.upmcReg)}</span>
            </div>
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblOpdFee'))}</span>
              <span class="person-kv__v" style="color:var(--primary)">${money(d.fee)}</span>
            </div>
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblFollowUp'))}</span>
              <span class="person-kv__v">${money(d.followUpFee)}</span>
            </div>
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblOpdTiming'))}</span>
              <span class="person-kv__v" style="max-width:60%;font-size:12px">${esc(pick(d, 'timingEn', 'timingHi'))}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const catMap = {
      opd: t('tabOpd'),
      procedures: t('tabProcedures'),
      diagnostics: t('tabDiagnostics')
    };
    const filteredFees = state.feeCategory === 'all'
      ? state.data.fees
      : state.data.fees.filter((f) => f.category === state.feeCategory);

    document.getElementById('feeTableBody').innerHTML = filteredFees.map((f) => `
      <tr>
        <td><strong>${esc(pick(f, 'nameEn', 'nameHi'))}</strong></td>
        <td><span class="badge badge--neutral">${esc(catMap[f.category] || f.category)}</span></td>
        <td class="muted">${esc(pick(f, 'notesEn', 'notesHi'))}</td>
        <td class="num"><strong class="mono" style="color:var(--primary);font-size:14.5px">${money(f.rate)}</strong></td>
      </tr>
    `).join('');
  }

  // ---- Licences, Proprietor & UPPC Pharmacists ----
  function renderLicencesAndStaff() {
    const premises = pick(state.data.clinic, 'addressEn', 'addressHi');
    document.getElementById('licencesGrid').innerHTML = state.data.licences.map((lic) => {
      const modClass = lic.accent === 'navy' ? 'licence-card--navy' : lic.accent === 'ok' ? 'licence-card--ok' : '';
      return `
        <article class="licence-card ${modClass}">
          <div class="licence-card__head">
            <div>
              <h3 class="licence-card__title">${esc(pick(lic, 'titleEn', 'titleHi'))}</h3>
              <div class="licence-card__authority">${esc(pick(lic, 'authorityEn', 'authorityHi'))}</div>
            </div>
            <span class="badge badge--ok">✓ ${esc(t('lblStatusActive'))}</span>
          </div>
          <div class="licence-card__num">
            <span>${esc(lic.number)}</span>
            <button type="button" class="btn btn--ghost btn--sm" data-copy="${esc(lic.number)}">${esc(t('lblCopy'))}</button>
          </div>
          <div class="licence-card__grid">
            <div>
              <span class="kv-mini__k">${esc(t('lblIssuedOn'))}</span>
              <span class="kv-mini__v mono">${esc(lic.issuedOn)}</span>
            </div>
            <div>
              <span class="kv-mini__k">${esc(t('lblValidity'))}</span>
              <span class="kv-mini__v mono">${esc(lic.validUpto)}</span>
            </div>
            <div style="grid-column:1 / -1">
              <span class="kv-mini__k">${esc(t('lblPremises'))}</span>
              <span class="kv-mini__v">${esc(premises)}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const prop = state.data.proprietor;
    document.getElementById('proprietorCardWrap').innerHTML = `
      <h3 class="small" style="margin:0 0 10px;text-transform:uppercase;letter-spacing:0.06em;color:var(--navy);font-weight:800">${esc(t('lblProprietor'))}</h3>
      <article class="person-card" style="height:calc(100% - 26px)">
        <div class="person-card__head">
          ${renderAvatar(prop, true)}
          <div>
            <h4 class="person-card__name">${esc(prop.name)}</h4>
            <div class="person-card__role">${esc(pick(prop, 'designationEn', 'designationHi'))}</div>
            ${!prop.photo ? `<div class="person-card__qual">${esc(t('lblSamplePhoto'))}</div>` : ''}
          </div>
        </div>
        <div class="person-kv">
          <div class="person-kv__row">
            <span class="person-kv__k">${esc(t('lblAddress'))}</span>
            <span class="person-kv__v" style="max-width:65%">${esc(pick(prop, 'addressEn', 'addressHi'))}</span>
          </div>
          <div class="person-kv__row">
            <span class="person-kv__k">${esc(t('lblPhone'))}</span>
            <span class="person-kv__v mono">${esc(prop.phone)}</span>
          </div>
          <div class="person-kv__row">
            <span class="person-kv__k">${esc(t('lblShopsAct'))}</span>
            <span class="person-kv__v mono">${esc(state.data.clinic.shopsActReg)}</span>
          </div>
        </div>
      </article>
    `;

    const activePh = getActivePharmacist();
    document.getElementById('pharmacistsGrid').innerHTML = state.data.pharmacists.map((ph) => {
      const onDuty = activePh && ph.id === activePh.id;
      return `
        <article class="person-card ${onDuty ? 'person-card--on-duty' : ''}">
          <div class="person-card__head">
            ${renderAvatar(ph)}
            <div style="min-width:0">
              <span class="badge ${onDuty ? 'badge--ok' : 'badge--neutral'}">
                ${onDuty ? `<span class="dot dot--pulse"></span>` : ''}
                ${esc(onDuty ? t('lblOnDutyNow') : t('lblOffDuty'))}
              </span>
              <h4 class="person-card__name" style="margin-top:5px">${esc(ph.name)}</h4>
              <div class="person-card__qual">${esc(ph.qualification)}</div>
            </div>
          </div>
          <div class="person-kv">
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblUppcNo'))}</span>
              <span class="person-kv__v mono">${esc(ph.uppcReg)}</span>
            </div>
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblShift'))}</span>
              <span class="person-kv__v" style="font-size:11.5px">${esc(pick(ph, 'shiftEn', 'shiftHi'))}</span>
            </div>
            <div class="person-kv__row">
              <span class="person-kv__k">${esc(t('lblValidity'))}</span>
              <span class="person-kv__v mono">${esc(ph.validUpto)}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ---- Cold Chain 2°C–8°C Log & Inline SVG Chart ----
  function renderColdChain() {
    const logs = state.data.coldChainLogs.slice(-7);
    const latest = logs[logs.length - 1];
    const allInRange = logs.every((l) => l.am >= 2 && l.am <= 8 && l.pm >= 2 && l.pm <= 8);

    document.getElementById('tempSummaryRow').innerHTML = `
      <span class="badge ${allInRange ? 'badge--ok' : 'badge--danger'}">
        ${esc(allInRange ? t('coldStatusNormal') : t('coldStatusAlert'))}
      </span>
      <span class="badge badge--cold">
        ${esc(t('coldCurrentLabel'))}: ${latest ? `${latest.pm.toFixed(1)}°C` : '—'}
      </span>
      <span class="badge badge--neutral">Calibrated Digital Logger</span>
    `;

    // Render crisp inline SVG chart
    const W = 540, H = 170, padL = 36, padR = 16, padT = 16, padB = 28;
    const minT = 0, maxT = 10;
    const yScale = (val) => padT + ((maxT - val) / (maxT - minT)) * (H - padT - padB);
    const xScale = (i) => padL + (logs.length > 1 ? (i / (logs.length - 1)) * (W - padL - padR) : (W - padL - padR) / 2);

    const safeTop = yScale(8);
    const safeBot = yScale(2);

    const amPts = logs.map((l, i) => `${xScale(i).toFixed(1)},${yScale(l.am).toFixed(1)}`).join(' ');
    const pmPts = logs.map((l, i) => `${xScale(i).toFixed(1)},${yScale(l.pm).toFixed(1)}`).join(' ');

    document.getElementById('tempChartWrap').innerHTML = `
      <svg class="temp-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="7-day vaccine refrigerator temperature chart between 2 and 8 degrees Celsius">
        <rect x="${padL}" y="${safeTop}" width="${W - padL - padR}" height="${safeBot - safeTop}" fill="#e0f2fe" opacity="0.65" rx="4"/>
        ${[2, 4, 6, 8].map((deg) => `
          <line x1="${padL}" y1="${yScale(deg)}" x2="${W - padR}" y2="${yScale(deg)}" stroke="${deg === 2 || deg === 8 ? '#0284c7' : '#cbd5e1'}" stroke-dasharray="${deg === 2 || deg === 8 ? '4 4' : '2 3'}" stroke-width="1"/>
          <text x="${padL - 6}" y="${yScale(deg) + 4}" text-anchor="end" font-size="10.5" fill="#475569" font-family="monospace">${deg}°C</text>
        `).join('')}
        <polyline fill="none" stroke="#0f5c52" stroke-width="2.4" points="${amPts}"/>
        <polyline fill="none" stroke="#0369a1" stroke-width="2.4" points="${pmPts}"/>
        ${logs.map((l, i) => `
          <circle cx="${xScale(i)}" cy="${yScale(l.am)}" r="3.6" fill="#0f5c52"/>
          <circle cx="${xScale(i)}" cy="${yScale(l.pm)}" r="3.6" fill="#0369a1"/>
          <text x="${xScale(i)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#475569">${esc(l.date)}</text>
        `).join('')}
      </svg>
      <div class="flex-row small muted" style="justify-content:center;margin-top:4px">
        <span><span class="dot" style="background:#0f5c52"></span> AM Reading</span>
        <span><span class="dot" style="background:#0369a1"></span> PM Reading</span>
        <span>Shaded band: 2°C – 8°C Safe Zone</span>
      </div>
    `;

    document.getElementById('coldTableBody').innerHTML = logs.map((l) => {
      const ok = l.am >= 2 && l.am <= 8 && l.pm >= 2 && l.pm <= 8;
      return `
        <tr>
          <td><strong>${esc(l.date)}</strong></td>
          <td class="num mono">${Number(l.am).toFixed(1)}</td>
          <td class="num mono">${Number(l.pm).toFixed(1)}</td>
          <td class="small muted">${esc(l.by)}</td>
          <td><span class="badge ${ok ? 'badge--ok' : 'badge--danger'}">${ok ? 'OK' : 'ALERT'}</span></td>
        </tr>
      `;
    }).join('');
  }

  // ---- QR Code & Counter Standee ----
  function renderQrAndStandee() {
    const url = getQrUrl();
    const input = document.getElementById('qrUrlInput');
    if (document.activeElement !== input) input.value = url;

    const name = pick(state.data.clinic, 'nameEn', 'nameHi');
    const f20 = state.data.licences.find((l) => l.id === 'form20');
    const f21 = state.data.licences.find((l) => l.id === 'form21');
    const cmo = state.data.licences.find((l) => l.id === 'cmo');
    const ph = getActivePharmacist();

    document.getElementById('standeeClinicName').textContent = name;
    document.getElementById('standeeUrlText').textContent = url;
    document.getElementById('standeeDetails').innerHTML = `
      <div><span>Form 20 Licence</span><strong>${esc(f20?.number || '—')}</strong></div>
      <div><span>Form 21 Licence</span><strong>${esc(f21?.number || '—')}</strong></div>
      <div><span>CMO Reg. No.</span><strong>${esc(cmo?.number || '—')}</strong></div>
      <div><span>UPPC Pharmacist</span><strong>${esc(ph?.uppcReg || '—')}</strong></div>
    `;

    const canvas = document.getElementById('qrCanvas');
    try {
      window.OfflineQR.renderToCanvas(canvas, url, { size: 280, quiet: 4, fg: '#0f2422', bg: '#ffffff' });
    } catch (e) {
      console.warn('QR render error:', e);
    }

    // Populate dedicated A4 print standee
    const qrDataUrl = canvas.toDataURL('image/png');
    document.getElementById('printStandeeSheet').innerHTML = `
      <div class="print-standee-sheet">
        <div class="print-standee-sheet__header">
          <div style="font-size:12px;letter-spacing:0.1em;font-weight:700;text-transform:uppercase">
            UP FSDA CIRCULAR FSDA/OC/2026-27/3208 · PUBLIC TRANSPARENCY
          </div>
          <div style="margin:6px 0 4px;font-size:26px;font-weight:800;line-height:1.15">${esc(state.data.clinic.nameEn)}</div>
          <div style="font-size:18px;font-weight:700">${esc(state.data.clinic.nameHi)}</div>
          <div style="font-size:12.5px;margin-top:6px;opacity:0.92">${esc(state.data.clinic.addressEn)}</div>
        </div>

        <h2 style="margin:8px 0 4px;color:#0f5c52;font-size:20px">SCAN TO VERIFY COMPLIANCE</h2>
        <div style="font-size:15px;font-weight:700;color:#0f5c52;margin-bottom:8px">अनुपालन, लाइसेंस, फार्मासिस्ट व दवा स्टॉक सत्यापन हेतु स्कैन करें</div>

        <div class="print-standee-sheet__qr">
          <img src="${qrDataUrl}" alt="Billing counter QR code" />
        </div>

        <div style="font-family:monospace;font-size:13.5px;background:#f1f5f4;padding:8px 14px;border-radius:8px;display:inline-block;margin:4px 0 10px;word-break:break-all">
          ${esc(url)}
        </div>
        <div style="font-size:13px;font-weight:700;color:#0d7a5f">
          ✓ NO LOGIN, OTP OR APP REQUIRED · बिना लॉगिन एवं नि:शुल्क सार्वजनिक पोर्टल
        </div>

        <div class="print-standee-sheet__grid">
          <div class="print-standee-sheet__box">
            <strong>Retail Drug Licence (Form 20 / 21)</strong>
            <div style="font-family:monospace;margin-top:4px">${esc(f20?.number || '—')}</div>
            <div style="font-family:monospace">${esc(f21?.number || '—')}</div>
            <div style="font-size:11.5px;color:#475569;margin-top:3px">Valid upto: ${esc(f20?.validUpto || '—')}</div>
          </div>
          <div class="print-standee-sheet__box">
            <strong>CMO Clinical Establishment Reg.</strong>
            <div style="font-family:monospace;margin-top:4px">${esc(cmo?.number || '—')}</div>
            <div style="font-size:11.5px;color:#475569;margin-top:3px">Valid upto: ${esc(cmo?.validUpto || '—')}</div>
          </div>
          <div class="print-standee-sheet__box">
            <strong>Registered Pharmacist (UPPC)</strong>
            <div style="margin-top:4px">${esc(state.data.pharmacists.map((p) => `${p.name} (${p.uppcReg})`).join(' · '))}</div>
          </div>
          <div class="print-standee-sheet__box">
            <strong>Grievance / Inspection Helpdesk</strong>
            <div style="margin-top:4px">UP FSDA Toll-Free: <strong>${esc(state.data.authorities.fsdaTollFree)}</strong></div>
            <div style="font-size:11.5px;color:#475569">Clinic Helpdesk: ${esc(state.data.clinic.phone)}</div>
          </div>
        </div>
      </div>
    `;
  }

  // ---- Grievance & Regulatory Contacts ----
  function renderGrievance() {
    const a = state.data.authorities;
    const c = state.data.clinic;
    document.getElementById('grievanceGrid').innerHTML = `
      <div class="contact-card">
        <span class="badge badge--primary" style="margin-bottom:8px">Clinic &amp; Pharmacy Desk</span>
        <h4>${esc(pick(c, 'nameEn', 'nameHi'))}</h4>
        <p>${esc(pick(c, 'addressEn', 'addressHi'))}</p>
        <p class="mono"><strong>Phone:</strong> ${esc(c.phone)}</p>
        <p class="mono"><strong>Emergency:</strong> ${esc(c.emergencyPhone)}</p>
        <p class="mono"><strong>Email:</strong> ${esc(c.email)}</p>
      </div>
      <div class="contact-card">
        <span class="badge badge--navy" style="margin-bottom:8px">District CMO Authority</span>
        <h4>${esc(pick(a, 'cmoOfficeEn', 'cmoOfficeHi'))}</h4>
        <p>${esc(pick(a, 'cmoDescEn', 'cmoDescHi'))}</p>
        <p class="small muted">For clinic registration verification, fee display grievances, or medical negligence inquiries under UP Clinical Establishments Rules.</p>
      </div>
      <div class="contact-card">
        <span class="badge badge--ok" style="margin-bottom:8px">UP FSDA Drug Inspection</span>
        <h4>${esc(pick(a, 'diOfficeEn', 'diOfficeHi'))}</h4>
        <p>${esc(pick(a, 'diDescEn', 'diDescHi'))}</p>
        <p class="mono"><strong>Toll-Free:</strong> ${esc(a.fsdaTollFree)}</p>
        <p class="mono"><strong>HQ / Email:</strong> ${esc(a.diPhone)} · ${esc(a.fsdaEmail)}</p>
        <p class="small muted">${esc(pick(a, 'fsdaTimingsEn', 'fsdaTimingsHi'))}</p>
      </div>
    `;
  }

  function renderAll() {
    applyI18n();
    renderClock();
    renderHeroAndRibbon();
    renderComplianceMatrix();
    populateStockFilters();
    renderMedicines();
    renderDoctorsAndFees();
    renderLicencesAndStaff();
    renderColdChain();
    renderQrAndStandee();
    renderGrievance();
  }

  // ---- Overlays & Owner Compliance Editor Drawer ----
  function closeOverlays() {
    document.getElementById('backdrop').classList.remove('is-open');
    ['editorDrawer', 'walkinModal'].forEach((id) => {
      const el = document.getElementById(id);
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('inert', '');
    });
  }

  function openWalkinModal() {
    const c = state.data.clinic;
    document.getElementById('walkinModalBody').innerHTML = `
      <p class="small muted" style="margin-top:0">No account or login needed. Walk in directly during OPD timings or call reception for token status.</p>
      <div class="person-kv">
        <div class="person-kv__row"><span class="person-kv__k">Address</span><span class="person-kv__v" style="max-width:65%">${esc(pick(c, 'addressEn', 'addressHi'))}</span></div>
        <div class="person-kv__row"><span class="person-kv__k">Reception Phone</span><span class="person-kv__v mono">${esc(c.phone)}</span></div>
        <div class="person-kv__row"><span class="person-kv__k">Emergency</span><span class="person-kv__v mono">${esc(c.emergencyPhone)}</span></div>
        <div class="person-kv__row"><span class="person-kv__k">OPD Hours</span><span class="person-kv__v" style="max-width:65%">${esc(pick(c, 'opdHoursEn', 'opdHoursHi'))}</span></div>
        <div class="person-kv__row"><span class="person-kv__k">Pharmacy</span><span class="person-kv__v">${esc(pick(c, 'pharmacyHoursEn', 'pharmacyHoursHi'))}</span></div>
      </div>
      <div class="flex-row mt-16" style="justify-content:flex-end">
        <a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}" class="btn btn--primary btn--sm">Call Reception</a>
        <button type="button" class="btn btn--secondary btn--sm" data-close-overlays>Close</button>
      </div>
    `;
    const modal = document.getElementById('walkinModal');
    document.getElementById('backdrop').classList.add('is-open');
    modal.removeAttribute('inert');
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('is-open');
  }

  function openDrawer(tab) {
    state.activeDrawerTab = tab || 'clinic';
    renderDrawerTab();
    const drawer = document.getElementById('editorDrawer');
    document.getElementById('backdrop').classList.add('is-open');
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
  }

  function renderDrawerTab() {
    document.querySelectorAll('.drawer__tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.drawerTab === state.activeDrawerTab);
    });
    const body = document.getElementById('drawerBody');
    const c = state.data.clinic;

    if (state.activeDrawerTab === 'clinic') {
      const f20 = state.data.licences.find((l) => l.id === 'form20');
      const f21 = state.data.licences.find((l) => l.id === 'form21');
      const cmo = state.data.licences.find((l) => l.id === 'cmo');
      const bmw = state.data.licences.find((l) => l.id === 'bmw');
      body.innerHTML = `
        <p class="small muted" style="margin-top:0">${esc(t('drawerNote'))}</p>
        <label class="toggle-chip" style="margin-bottom:14px">
          <input type="checkbox" id="ed_isLive" ${!state.data.isSample ? 'checked' : ''} />
          <span>Mark as Live Verified Clinic Data (hide sample warning banner)</span>
        </label>
        <div class="form-grid">
          <div class="field field--full"><label>Clinic &amp; Store Name (English)</label><input class="control" id="ed_nameEn" value="${esc(c.nameEn)}" /></div>
          <div class="field field--full"><label>Clinic &amp; Store Name (Hindi)</label><input class="control" id="ed_nameHi" value="${esc(c.nameHi)}" /></div>
          <div class="field field--full"><label>Address (English)</label><textarea class="control" id="ed_addressEn">${esc(c.addressEn)}</textarea></div>
          <div class="field field--full"><label>Address (Hindi)</label><textarea class="control" id="ed_addressHi">${esc(c.addressHi)}</textarea></div>
          <div class="field"><label>District</label><input class="control" id="ed_district" value="${esc(c.district)}" /></div>
          <div class="field"><label>Phone</label><input class="control" id="ed_phone" value="${esc(c.phone)}" /></div>
          <div class="field"><label>Emergency Phone</label><input class="control" id="ed_emergencyPhone" value="${esc(c.emergencyPhone)}" /></div>
          <div class="field"><label>GSTIN</label><input class="control mono" id="ed_gstin" value="${esc(c.gstin)}" /></div>
          <div class="field"><label>Form 20 Drug Licence No.</label><input class="control mono" id="ed_f20" value="${esc(f20?.number || '')}" /></div>
          <div class="field"><label>Form 20 Valid Upto</label><input type="date" class="control mono" id="ed_f20_v" value="${esc(f20?.validUpto || '')}" /></div>
          <div class="field"><label>Form 21 Drug Licence No.</label><input class="control mono" id="ed_f21" value="${esc(f21?.number || '')}" /></div>
          <div class="field"><label>Form 21 Valid Upto</label><input type="date" class="control mono" id="ed_f21_v" value="${esc(f21?.validUpto || '')}" /></div>
          <div class="field"><label>CMO Clinical Est. Reg. No.</label><input class="control mono" id="ed_cmo" value="${esc(cmo?.number || '')}" /></div>
          <div class="field"><label>CMO Valid Upto</label><input type="date" class="control mono" id="ed_cmo_v" value="${esc(cmo?.validUpto || '')}" /></div>
          <div class="field field--full"><label>UPPCB Bio-Medical Waste Auth. No.</label><input class="control mono" id="ed_bmw" value="${esc(bmw?.number || '')}" /></div>
          <div class="field field--full"><label>Live Website URL (for Counter QR)</label><input class="control mono" id="ed_publicUrl" placeholder="https://yourclinic.netlify.app" value="${esc(state.data.publicUrl || '')}" /></div>
        </div>
      `;
    } else if (state.activeDrawerTab === 'staff') {
      const prop = state.data.proprietor;
      body.innerHTML = `
        <p class="small muted" style="margin-top:0">Upload real passport-size photos (automatically resized locally to keep the site fast). Remember to export <code>data.js</code> afterwards.</p>
        <div class="card" style="padding:14px;margin-bottom:14px">
          <strong style="display:block;margin-bottom:8px">Proprietor / Licence Holder</strong>
          <div class="form-grid">
            <div class="field"><label>Full Name</label><input class="control" id="ed_propName" value="${esc(prop.name)}" /></div>
            <div class="field"><label>Phone</label><input class="control" id="ed_propPhone" value="${esc(prop.phone)}" /></div>
            <div class="field field--full"><label>Upload Passport Photo</label><input type="file" accept="image/*" class="control" style="padding:7px" data-photo-target="proprietor" /></div>
          </div>
        </div>
        <strong style="display:block;margin-bottom:8px">UPPC Registered Pharmacists</strong>
        ${state.data.pharmacists.map((ph, idx) => `
          <div class="card" style="padding:12px;margin-bottom:10px">
            <div class="form-grid">
              <div class="field"><label>Pharmacist #${idx + 1} Name</label><input class="control" data-ph="${idx}" data-field="name" value="${esc(ph.name)}" /></div>
              <div class="field"><label>UPPC Reg. No.</label><input class="control mono" data-ph="${idx}" data-field="uppcReg" value="${esc(ph.uppcReg)}" /></div>
              <div class="field"><label>Qualification</label><input class="control" data-ph="${idx}" data-field="qualification" value="${esc(ph.qualification)}" /></div>
              <div class="field"><label>Photo</label><input type="file" accept="image/*" class="control" style="padding:7px" data-photo-target="ph-${idx}" /></div>
            </div>
          </div>
        `).join('')}
        <strong style="display:block;margin:14px 0 8px">Doctors (UPMC Registered)</strong>
        ${state.data.doctors.map((d, idx) => `
          <div class="card" style="padding:12px;margin-bottom:10px">
            <div class="form-grid">
              <div class="field"><label>Doctor #${idx + 1} Name</label><input class="control" data-doc="${idx}" data-field="name" value="${esc(d.name)}" /></div>
              <div class="field"><label>UPMC Reg. No.</label><input class="control mono" data-doc="${idx}" data-field="upmcReg" value="${esc(d.upmcReg)}" /></div>
              <div class="field"><label>OPD Fee (₹)</label><input type="number" class="control mono" data-doc="${idx}" data-field="fee" value="${esc(d.fee)}" /></div>
              <div class="field"><label>Photo</label><input type="file" accept="image/*" class="control" style="padding:7px" data-photo-target="doc-${idx}" /></div>
            </div>
          </div>
        `).join('')}
      `;
      body.querySelectorAll('[data-photo-target]').forEach((input) => {
        input.addEventListener('change', (e) => handlePhotoUpload(e.target.files?.[0], input.dataset.photoTarget));
      });
    } else if (state.activeDrawerTab === 'stock') {
      body.innerHTML = `
        <div class="card" style="padding:14px;margin-bottom:14px;background:var(--primary-soft);border-color:rgba(15,92,82,0.2)">
          <strong style="display:block;margin-bottom:4px">Weekly Stock Refresh (FSDA/OC/2026-27/3208)</strong>
          <div class="small" style="margin-bottom:10px">Upload a CSV matching <code>sample-stock.csv</code> to update all medicines at once, or click the button below to mark today's stock review timestamp.</div>
          <div class="flex-row">
            <label class="btn btn--primary btn--sm" style="cursor:pointer">
              Import CSV File
              <input type="file" accept=".csv,text/csv" id="csvImportInput" hidden />
            </label>
            <button type="button" class="btn btn--secondary btn--sm" id="stampUpdatedBtn">Mark Stock Verified Today</button>
            <a class="btn btn--ghost btn--sm" href="sample-stock.csv" download>Sample CSV</a>
          </div>
        </div>

        <strong style="display:block;margin-bottom:8px">Add New Medicine</strong>
        <div class="form-grid" style="margin-bottom:16px">
          <div class="field"><label>Brand Name</label><input class="control" id="nm_brand" placeholder="e.g. Crocin 650" /></div>
          <div class="field"><label>Generic Salt</label><input class="control" id="nm_salt" placeholder="Paracetamol 650 mg" /></div>
          <div class="field"><label>Manufacturer</label><input class="control" id="nm_mfg" placeholder="Haleon / GSK" /></div>
          <div class="field"><label>Category</label><input class="control" id="nm_cat" value="Fever & Pain" /></div>
          <div class="field"><label>Schedule</label>
            <select class="control" id="nm_sched"><option>OTC</option><option>Schedule H</option><option>Schedule H1</option><option>Schedule C/C1</option></select>
          </div>
          <div class="field"><label>Pack / Batch / Expiry</label><input class="control" id="nm_pack" value="10 Tabs" /></div>
          <div class="field"><label>PTR (₹)</label><input type="number" step="0.01" class="control mono" id="nm_ptr" value="20" /></div>
          <div class="field"><label>PTC (₹)</label><input type="number" step="0.01" class="control mono" id="nm_ptc" value="26" /></div>
          <div class="field"><label>MRP (₹)</label><input type="number" step="0.01" class="control mono" id="nm_mrp" value="30" /></div>
          <div class="field"><label>Qty</label><input type="number" class="control mono" id="nm_qty" value="50" /></div>
          <div class="field field--full flex-row">
            <label class="toggle-chip"><input type="checkbox" id="nm_cold" /> Cold Chain (2°C–8°C)</label>
            <label class="toggle-chip"><input type="checkbox" id="nm_gen" /> Generic Alt.</label>
            <button type="button" class="btn btn--primary btn--sm" id="addMedBtn" style="margin-left:auto">+ Add Medicine</button>
          </div>
        </div>

        <strong style="display:block;margin-bottom:8px">Current Inventory (${state.data.medicines.length})</strong>
        <div>
          ${state.data.medicines.map((m) => `
            <div class="admin-list-item">
              <div style="min-width:0">
                <strong class="small">${esc(m.brand)}</strong>
                <div class="small muted">PTR ${moneyFixed(m.ptr)} · PTC ${moneyFixed(m.ptc)} · Qty ${esc(m.qty)}</div>
              </div>
              <button type="button" class="btn btn--danger btn--sm" data-del-med="${esc(m.id)}">Remove</button>
            </div>
          `).join('')}
        </div>
      `;

      document.getElementById('stampUpdatedBtn').addEventListener('click', () => {
        state.data.lastStockUpdated = new Date().toISOString();
        saveData();
      });
      document.getElementById('csvImportInput').addEventListener('change', (e) => handleCsvImport(e.target.files?.[0]));
      document.getElementById('addMedBtn').addEventListener('click', () => {
        const brand = document.getElementById('nm_brand').value.trim();
        if (!brand) { showToast('Enter a brand name.'); return; }
        const qty = Number(document.getElementById('nm_qty').value || 0);
        state.data.medicines.unshift({
          id: 'm' + Date.now(),
          brand,
          salt: document.getElementById('nm_salt').value.trim() || brand,
          mfg: document.getElementById('nm_mfg').value.trim() || 'Manufacturer',
          category: document.getElementById('nm_cat').value.trim() || 'General',
          schedule: document.getElementById('nm_sched').value,
          pack: document.getElementById('nm_pack').value.trim() || '10 Tabs',
          batch: 'NEW' + String(Date.now()).slice(-4),
          expiry: '2028-06',
          ptr: Number(document.getElementById('nm_ptr').value || 0),
          ptc: Number(document.getElementById('nm_ptc').value || 0),
          mrp: Number(document.getElementById('nm_mrp').value || 0),
          qty,
          status: qty === 0 ? 'out' : qty < 20 ? 'low' : 'in',
          coldChain: document.getElementById('nm_cold').checked,
          genericAlt: document.getElementById('nm_gen').checked
        });
        state.data.lastStockUpdated = new Date().toISOString();
        saveData();
        renderDrawerTab();
      });
      body.querySelectorAll('[data-del-med]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.data.medicines = state.data.medicines.filter((x) => x.id !== btn.dataset.delMed);
          state.data.lastStockUpdated = new Date().toISOString();
          saveData();
          renderDrawerTab();
        });
      });
    } else if (state.activeDrawerTab === 'cold') {
      body.innerHTML = `
        <p class="small muted" style="margin-top:0">Record morning &amp; evening readings for the vaccine/insulin refrigerator. Safe operating range is 2°C – 8°C.</p>
        <div class="form-grid">
          <div class="field"><label>Date Label</label><input class="control" id="cc_date" value="${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}" /></div>
          <div class="field"><label>Logged By (Pharmacist)</label><input class="control" id="cc_by" value="${esc(getActivePharmacist()?.name || 'Pharmacist')}" /></div>
          <div class="field"><label>Morning AM (°C)</label><input type="number" step="0.1" class="control mono" id="cc_am" value="4.2" /></div>
          <div class="field"><label>Evening PM (°C)</label><input type="number" step="0.1" class="control mono" id="cc_pm" value="4.8" /></div>
          <div class="field field--full">
            <button type="button" class="btn btn--primary" id="addTempBtn">+ Append Reading to 7-Day Log</button>
          </div>
        </div>
      `;
      document.getElementById('addTempBtn').addEventListener('click', () => {
        state.data.coldChainLogs.push({
          date: document.getElementById('cc_date').value.trim() || 'Today',
          am: Number(document.getElementById('cc_am').value || 4),
          pm: Number(document.getElementById('cc_pm').value || 4.5),
          by: document.getElementById('cc_by').value.trim() || 'Staff'
        });
        if (state.data.coldChainLogs.length > 7) state.data.coldChainLogs = state.data.coldChainLogs.slice(-7);
        saveData();
        showToast('Cold-chain temperature logged.');
      });
    }
  }

  function saveCurrentDrawerTab() {
    if (state.activeDrawerTab === 'clinic') {
      const c = state.data.clinic;
      state.data.isSample = !document.getElementById('ed_isLive').checked;
      c.nameEn = document.getElementById('ed_nameEn').value.trim() || c.nameEn;
      c.nameHi = document.getElementById('ed_nameHi').value.trim() || c.nameHi;
      c.addressEn = document.getElementById('ed_addressEn').value.trim() || c.addressEn;
      c.addressHi = document.getElementById('ed_addressHi').value.trim() || c.addressHi;
      c.district = document.getElementById('ed_district').value.trim() || c.district;
      c.phone = document.getElementById('ed_phone').value.trim() || c.phone;
      c.emergencyPhone = document.getElementById('ed_emergencyPhone').value.trim() || c.emergencyPhone;
      c.gstin = document.getElementById('ed_gstin').value.trim() || c.gstin;
      state.data.publicUrl = document.getElementById('ed_publicUrl').value.trim();

      const updateLic = (id, numId, valId) => {
        const l = state.data.licences.find((x) => x.id === id);
        if (!l) return;
        const nv = document.getElementById(numId)?.value.trim();
        const vv = valId ? document.getElementById(valId)?.value : null;
        if (nv) l.number = nv;
        if (vv) l.validUpto = vv;
      };
      updateLic('form20', 'ed_f20', 'ed_f20_v');
      updateLic('form21', 'ed_f21', 'ed_f21_v');
      updateLic('cmo', 'ed_cmo', 'ed_cmo_v');
      updateLic('bmw', 'ed_bmw', null);
    } else if (state.activeDrawerTab === 'staff') {
      state.data.proprietor.name = document.getElementById('ed_propName').value.trim() || state.data.proprietor.name;
      state.data.proprietor.phone = document.getElementById('ed_propPhone').value.trim() || state.data.proprietor.phone;
      document.querySelectorAll('[data-ph]').forEach((el) => {
        const ph = state.data.pharmacists[Number(el.dataset.ph)];
        if (ph) ph[el.dataset.field] = el.value.trim();
      });
      document.querySelectorAll('[data-doc]').forEach((el) => {
        const d = state.data.doctors[Number(el.dataset.doc)];
        if (d) d[el.dataset.field] = el.dataset.field === 'fee' ? Number(el.value || 0) : el.value.trim();
      });
    }
    saveData();
  }

  function handlePhotoUpload(file, target) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 220;
        const scale = Math.min(max / img.width, max / img.height, 1);
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const dataUrl = cv.toDataURL('image/jpeg', 0.82);
        if (target === 'proprietor') state.data.proprietor.photo = dataUrl;
        else if (target.startsWith('ph-')) state.data.pharmacists[Number(target.slice(3))].photo = dataUrl;
        else if (target.startsWith('doc-')) state.data.doctors[Number(target.slice(4))].photo = dataUrl;
        saveData();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = !inQ;
      else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }

  function handleCsvImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) { showToast('CSV appears empty.'); return; }
      const imported = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (!cols[0]) continue;
        const qty = Number(cols[11] || 0);
        const rawStatus = (cols[12] || '').toLowerCase();
        imported.push({
          id: 'csv' + Date.now() + '_' + i,
          brand: cols[0],
          salt: cols[1] || '',
          mfg: cols[2] || '',
          category: cols[3] || 'General',
          schedule: cols[4] || 'OTC',
          pack: cols[5] || '',
          batch: cols[6] || '',
          expiry: cols[7] || '',
          ptr: Number(cols[8] || 0),
          ptc: Number(cols[9] || 0),
          mrp: Number(cols[10] || 0),
          qty,
          status: ['in', 'low', 'out'].includes(rawStatus) ? rawStatus : (qty === 0 ? 'out' : qty < 20 ? 'low' : 'in'),
          coldChain: /^true|yes|1$/i.test(cols[13] || ''),
          genericAlt: /^true|yes|1$/i.test(cols[14] || '')
        });
      }
      if (!imported.length) { showToast('No valid medicine rows found.'); return; }
      state.data.medicines = imported;
      state.data.lastStockUpdated = new Date().toISOString();
      saveData(true);
      renderDrawerTab();
      showToast(`Imported ${imported.length} medicines & updated weekly timestamp!`);
    };
    reader.readAsText(file);
  }

  function exportStockCsv() {
    const header = 'Brand,GenericSalt,Manufacturer,Category,Schedule,Pack,Batch,Expiry,PTR,PTC,MRP,Qty,Status,ColdChain,GenericAvailable';
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = getFilteredMeds().map((m) => [
      m.brand, m.salt, m.mfg, m.category, m.schedule, m.pack, m.batch, m.expiry,
      m.ptr, m.ptc, m.mrp, m.qty, m.status, m.coldChain, m.genericAlt
    ].map(q).join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `up-fsda-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Inspection CSV exported.');
  }

  function exportDataJs() {
    const content = `/**\n * Exported Clinic & Medical Store Data\n * Replace js/data.js in your hosted project with this file to publish permanently.\n */\nwindow.DEFAULT_CLINIC_DATA = ${JSON.stringify(state.data, null, 2)};\n`;
    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.js';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('data.js downloaded — replace js/data.js to publish live.');
  }

  // ---- Wire Events ----
  function bindEvents() {
    document.getElementById('langEn').addEventListener('click', () => {
      state.lang = 'en';
      localStorage.setItem(LANG_KEY, 'en');
      renderAll();
    });
    document.getElementById('langHi').addEventListener('click', () => {
      state.lang = 'hi';
      localStorage.setItem(LANG_KEY, 'hi');
      renderAll();
    });

    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));

    ['stockSearch', 'filterCategory', 'filterSchedule', 'filterStatus', 'filterGeneric'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderMedicines);
      document.getElementById(id).addEventListener('change', renderMedicines);
    });
    document.getElementById('toggleMargin').addEventListener('change', (e) => {
      state.showMargin = e.target.checked;
      renderMedicines();
    });

    document.querySelectorAll('.data-table thead th.is-sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (state.sortKey === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortKey = key; state.sortDir = 'asc'; }
        renderMedicines();
      });
    });

    document.querySelectorAll('.rate-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.feeCategory = tab.dataset.feeCat;
        document.querySelectorAll('.rate-tab').forEach((tEl) => {
          const active = tEl === tab;
          tEl.classList.toggle('is-active', active);
          tEl.setAttribute('aria-selected', String(active));
        });
        renderDoctorsAndFees();
      });
    });

    document.getElementById('exportCsvBtn').addEventListener('click', exportStockCsv);
    document.getElementById('openWalkinBtn').addEventListener('click', openWalkinModal);

    document.body.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) copyText(copyBtn.dataset.copy, copyBtn.dataset.copy);

      const drawerBtn = e.target.closest('[data-open-drawer]');
      if (drawerBtn) openDrawer(drawerBtn.dataset.openDrawer);

      if (e.target.closest('[data-close-overlays]') || e.target.id === 'backdrop') closeOverlays();
    });

    document.querySelectorAll('.drawer__tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activeDrawerTab = tab.dataset.drawerTab;
        renderDrawerTab();
      });
    });

    document.getElementById('saveDrawerBtn').addEventListener('click', saveCurrentDrawerTab);
    document.getElementById('exportDataJsBtn').addEventListener('click', exportDataJs);
    document.getElementById('resetDataBtn').addEventListener('click', () => {
      if (confirm('Reset all local edits back to the sample template?')) {
        localStorage.removeItem(STORAGE_KEY);
        state.data = deepClone(window.DEFAULT_CLINIC_DATA);
        renderAll();
        renderDrawerTab();
        showToast('Sample data restored.');
      }
    });

    // QR Controls
    document.getElementById('qrUrlInput').addEventListener('input', (e) => {
      state.data.publicUrl = e.target.value.trim();
      renderQrAndStandee();
    });
    document.getElementById('copyQrUrlBtn').addEventListener('click', () => copyText(getQrUrl(), 'URL'));
    document.getElementById('downloadQrBtn').addEventListener('click', () => {
      const cv = document.getElementById('qrCanvas');
      const a = document.createElement('a');
      a.href = cv.toDataURL('image/png');
      a.download = 'up-fsda-counter-qr.png';
      a.click();
      showToast('QR Code PNG downloaded.');
    });
    document.getElementById('printStandeeBtn').addEventListener('click', () => {
      renderQrAndStandee();
      document.body.classList.add('print-mode-standee');
      window.print();
      setTimeout(() => document.body.classList.remove('print-mode-standee'), 600);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeOverlays();
    });
  }

  // ---- Init ----
  bindEvents();
  renderAll();
  setInterval(renderClock, 30000);
})();
