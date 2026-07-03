/* =========================================
   R.R. ERECTORS BUSINESS MANAGER - APP.JS
   ========================================= */

// ── DATA STORE (localStorage) ──
const DB = {
  get: (key) => JSON.parse(localStorage.getItem('rr_' + key) || '[]'),
  set: (key, val) => localStorage.setItem('rr_' + val ? key : key, JSON.stringify(val)),
  save: (key, val) => localStorage.setItem('rr_' + key, JSON.stringify(val)),
};

// ── SERVICES LIST ──
const SERVICES = [
  'EOT Crane Erection & Commissioning',
  'Gantry Crane Erection',
  'Goliath Crane Erection',
  'EOT Crane Dismantling',
  'Industrial Chimney Fabrication',
  'Industrial Chimney Erection',
  'Chimney Painting',
  'PEB Shade / Structure Erection',
  'PEB Building Erection',
  'ROB / FOB Bridge Erection',
  'Plate Girder Bridge Erection',
  'River Openweb Bridge Erection',
  'Heavy Machinery Erection',
  'Turbine / Alternator Dismantling',
  'Boiler / Tank Erection',
  'MG Paper Machine Erection',
  'Transformer Loading / Unloading',
  'Transformer Shifting',
  'DSL Installation',
  'Rail & Gantry Installation',
  'EOT Crane AMC',
  'EOT Crane Modification',
  'Mobile Crane Operations',
  'Chain Block Operations',
];

const GST_RATES = [5, 12, 18, 28];

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNav();
  initDashboard();
  initEnquiryForm();
  initQuotationForm();
  initFollowUpForm();
  renderLists();
  updateDate();
  animateStats();
});

// ── PARTICLES ──
function initParticles() {
  const bg = document.querySelector('.particle-bg');
  if (!bg) return;
  for (let i = 0; i < 15; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      animation-duration: ${Math.random() * 10 + 8}s;
      animation-delay: ${Math.random() * 10}s;
      opacity: ${Math.random() * 0.4};
    `;
    bg.appendChild(p);
  }
}

// ── NAVIGATION ──
function initNav() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const pages   = document.querySelectorAll('.page');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.page;
      navBtns.forEach(b => b.classList.remove('active'));
      pages.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const pg = document.getElementById('page-' + target);
      if (pg) {
        pg.classList.add('active');
        if (target === 'enquiries') renderEnquiries();
        if (target === 'invoices')  renderInvoices();
        if (target === 'followup')  renderFollowUps();
        if (target === 'dashboard') { animateStats(); updateDashboardRecent(); }
      }
      addRipple(btn);
    });
  });
}

function addRipple(el) {
  const r = document.createElement('span');
  r.className = 'ripple';
  el.style.position = 'relative';
  el.appendChild(r);
  setTimeout(() => r.remove(), 700);
}

function goToPage(name) {
  const navBtns = document.querySelectorAll('.nav-btn');
  const pages   = document.querySelectorAll('.page');
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.page === name));
  pages.forEach(p => p.classList.remove('active'));
  const pg = document.getElementById('page-' + name);
  if (pg) pg.classList.add('active');
  if (name === 'enquiries') renderEnquiries();
  if (name === 'invoices')  renderInvoices();
  if (name === 'followup')  renderFollowUps();
}

// ── DATE ──
function updateDate() {
  const el = document.getElementById('currentDate');
  if (!el) return;
  const d = new Date();
  el.textContent = d.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

// ── DASHBOARD STATS ──
function initDashboard() {
  updateDashStats();
  updateDashboardRecent();
}

function updateDashStats() {
  const enquiries = DB.get('enquiries');
  const invoices  = DB.get('invoices');
  const followups = DB.get('followups');

  const totalEnq  = enquiries.length;
  const pending   = invoices.filter(i => i.payStatus === 'Pending').length;
  const paid      = invoices.filter(i => i.payStatus === 'Paid').reduce((s,i) => s + (i.grandTotal||0), 0);
  const dueFU     = followups.filter(f => !f.done).length;

  setCountEl('stat-enquiries', totalEnq);
  setCountEl('stat-pending',   pending);
  setCountEl('stat-collected', '₹' + formatAmount(paid));
  setCountEl('stat-followups', dueFU);
  setCountEl('dash-total-enq', totalEnq);
}

function setCountEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function animateStats() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  nums.forEach(el => {
    const target = parseInt(el.dataset.target) || 0;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 30));
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 40);
  });
}

function updateDashboardRecent() {
  const enquiries = DB.get('enquiries');
  const invoices  = DB.get('invoices');
  const all = [
    ...enquiries.map(e => ({ ...e, _type: 'enquiry' })),
    ...invoices.map(i => ({ ...i, _type: 'invoice' }))
  ].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const container = document.getElementById('recent-activity');
  if (!container) return;

  if (all.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No activity yet</div><div class="empty-sub">Add your first enquiry to get started</div></div>';
    return;
  }

  container.innerHTML = all.map(item => {
    const isInv = item._type === 'invoice';
    const dot   = isInv ? (item.payStatus === 'Paid' ? 'dot-green' : 'dot-red') : 'dot-orange';
    const amt   = isInv ? item.grandTotal : (item.estimatedAmt || 0);
    return `
      <div class="activity-item">
        <div class="activity-dot ${dot}"></div>
        <div class="activity-info">
          <div class="activity-name">${item.clientName || 'Unknown'}</div>
          <div class="activity-meta">${isInv ? '🧾 Invoice' : '📋 Enquiry'} · ${item.service || ''} · ${formatDate(item.date)}</div>
        </div>
        ${amt ? `<div class="activity-amount">₹${formatAmount(amt)}</div>` : ''}
      </div>`;
  }).join('');
}

// ── ENQUIRY FORM ──
function initEnquiryForm() {
  populateServiceSelect('enq-service');
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    saveEnquiry();
  });
}

function saveEnquiry() {
  const enq = {
    id:           Date.now(),
    date:         new Date().toISOString(),
    clientName:   val('enq-client'),
    phone:        val('enq-phone'),
    location:     val('enq-location'),
    service:      val('enq-service'),
    description:  val('enq-desc'),
    estimatedAmt: parseFloat(val('enq-amount')) || 0,
    status:       'New',
    notes:        val('enq-notes'),
  };

  if (!enq.clientName || !enq.phone || !enq.service) {
    showToast('⚠️ Fill Client Name, Phone & Service');
    return;
  }

  const list = DB.get('enquiries');
  list.unshift(enq);
  DB.save('enquiries', list);

  document.getElementById('enquiry-form').reset();
  showToast('✅ Enquiry saved!');
  updateDashStats();
  setTimeout(() => goToPage('enquiries'), 800);
}

// ── QUOTATION FORM ──
function initQuotationForm() {
  populateServiceSelect('quot-service');
  setupGSTToggle();
  setupAmountCalc();

  const form = document.getElementById('quotation-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    saveInvoice('Quote');
  });

  document.getElementById('btn-save-invoice')?.addEventListener('click', () => saveInvoice('Invoice'));
  document.getElementById('btn-whatsapp-quote')?.addEventListener('click', shareWhatsApp);
}

function setupGSTToggle() {
  const toggle = document.getElementById('gst-toggle');
  const breakdown = document.getElementById('gst-breakdown');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    breakdown.classList.toggle('visible', toggle.checked);
    calcAmounts();
  });

  document.querySelectorAll('.gst-rate-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gst-rate-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calcAmounts();
    });
  });
}

function setupAmountCalc() {
  ['quot-amount', 'gst-toggle'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', calcAmounts);
    document.getElementById(id)?.addEventListener('change', calcAmounts);
  });
}

function calcAmounts() {
  const base    = parseFloat(val('quot-amount')) || 0;
  const gstOn   = document.getElementById('gst-toggle')?.checked;
  const rateBtn = document.querySelector('.gst-rate-btn.active');
  const rate    = rateBtn ? parseFloat(rateBtn.dataset.rate) : 18;
  const gstAmt  = gstOn ? (base * rate / 100) : 0;
  const total   = base + gstAmt;

  setCountEl('disp-base',    '₹' + formatAmount(base));
  setCountEl('disp-gst-pct', gstOn ? `GST (${rate}%)` : 'GST');
  setCountEl('disp-gst',     '₹' + formatAmount(gstAmt));
  setCountEl('disp-total',   '₹' + formatAmount(total));

  const gstRow = document.getElementById('gst-row-display');
  if (gstRow) gstRow.style.display = gstOn ? 'flex' : 'none';
}

function saveInvoice(type) {
  const gstOn   = document.getElementById('gst-toggle')?.checked;
  const rateBtn = document.querySelector('.gst-rate-btn.active');
  const gstRate = rateBtn ? parseFloat(rateBtn.dataset.rate) : 18;
  const base    = parseFloat(val('quot-amount')) || 0;
  const gstAmt  = gstOn ? (base * gstRate / 100) : 0;

  const inv = {
    id:          Date.now(),
    invNumber:   type[0] + '-' + Date.now().toString().slice(-5),
    type,
    date:        new Date().toISOString(),
    clientName:  val('quot-client'),
    phone:       val('quot-phone'),
    location:    val('quot-location'),
    service:     val('quot-service'),
    description: val('quot-desc'),
    baseAmount:  base,
    gstEnabled:  gstOn,
    gstRate:     gstOn ? gstRate : 0,
    gstAmount:   gstAmt,
    grandTotal:  base + gstAmt,
    payStatus:   'Pending',
    notes:       val('quot-validity'),
  };

  if (!inv.clientName || !inv.service || !inv.baseAmount) {
    showToast('⚠️ Fill Client, Service & Amount');
    return;
  }

  const list = DB.get('invoices');
  list.unshift(inv);
  DB.save('invoices', list);

  showToast(`✅ ${type} #${inv.invNumber} saved!`);
  updateDashStats();
  document.getElementById('quotation-form').reset();
  calcAmounts();
  setTimeout(() => goToPage('invoices'), 800);
}

function shareWhatsApp() {
  const client  = val('quot-client');
  const phone   = val('quot-phone');
  const service = val('quot-service');
  const base    = parseFloat(val('quot-amount')) || 0;
  const gstOn   = document.getElementById('gst-toggle')?.checked;
  const rateBtn = document.querySelector('.gst-rate-btn.active');
  const gstRate = rateBtn ? parseFloat(rateBtn.dataset.rate) : 18;
  const gstAmt  = gstOn ? (base * gstRate / 100) : 0;
  const total   = base + gstAmt;
  const date    = new Date().toLocaleDateString('en-IN');
  const num     = 'Q-' + Date.now().toString().slice(-5);

  if (!client || !base) { showToast('⚠️ Fill client & amount first'); return; }

  const msg = `*M/S R.R. ERECTORS*\n📍 Meerut, Uttar Pradesh\n📞 +91 96341 19193\nGSTN: 09AOLPA2418P1ZO\n\n━━━━━━━━━━━━━━━\n*QUOTATION #${num}*\nDate: ${date}\n━━━━━━━━━━━━━━━\n\n*Client:* ${client}\n*Service:* ${service}\n\n*Amount Breakdown:*\nBase Amount: ₹${formatAmount(base)}${gstOn ? `\nGST (${gstRate}%): ₹${formatAmount(gstAmt)}` : ''}\n\n*TOTAL: ₹${formatAmount(total)}*\n\n${gstOn ? `_(GST included as applicable)_\n` : ''}━━━━━━━━━━━━━━━\nThank you for your enquiry.\nWe look forward to working with you!\n\n_M/S R.R. Erectors_\n_55+ Years of Industrial Excellence_`;

  const target = phone ? phone.replace(/\D/g,'') : '919634119193';
  const url = `https://wa.me/${target.startsWith('91') ? target : '91'+target}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// ── FOLLOW-UP FORM ──
function initFollowUpForm() {
  const form = document.getElementById('followup-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    saveFollowUp();
  });
}

function saveFollowUp() {
  const fu = {
    id:        Date.now(),
    date:      new Date().toISOString(),
    clientName:val('fu-client'),
    phone:     val('fu-phone'),
    service:   val('fu-service'),
    lastCall:  val('fu-lastcall'),
    nextCall:  val('fu-nextcall'),
    priority:  val('fu-priority'),
    notes:     val('fu-notes'),
    done:      false,
  };

  if (!fu.clientName || !fu.phone) {
    showToast('⚠️ Fill Client Name & Phone');
    return;
  }

  const list = DB.get('followups');
  list.unshift(fu);
  DB.save('followups', list);

  document.getElementById('followup-form').reset();
  showToast('✅ Follow-up added!');
  updateDashStats();
  setTimeout(() => goToPage('followup'), 800);

  closeModal('modal-add-followup');
}

// ── RENDER ENQUIRIES ──
function renderEnquiries(filter = 'All') {
  const list = DB.get('enquiries');
  const container = document.getElementById('enquiries-list');
  if (!container) return;

  const filtered = filter === 'All' ? list : list.filter(e => e.status === filter);

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No enquiries yet</div><div class="empty-sub">Tap + to add your first enquiry</div></div>';
    return;
  }

  container.innerHTML = filtered.map(e => `
    <div class="item-card status-${e.status.toLowerCase()}" id="enq-${e.id}">
      <div class="item-card-top">
        <div>
          <div class="item-client">${e.clientName}</div>
          <div class="item-service">📍 ${e.location || 'N/A'} · ${e.service}</div>
        </div>
        <span class="status-pill pill-${e.status.toLowerCase()}">${e.status}</span>
      </div>
      <div class="item-card-bottom">
        <div class="item-amount">${e.estimatedAmt ? '₹'+formatAmount(e.estimatedAmt) : 'Quote Pending'}</div>
        <div class="item-date">${formatDate(e.date)}</div>
      </div>
      <div class="item-actions">
        <button class="action-btn wa" onclick="callClient('${e.phone}')">📞 Call</button>
        <button class="action-btn wa" onclick="waEnquiry('${e.clientName}','${e.phone}','${e.service}')">💬 WA</button>
        <select class="action-btn" style="flex:1.5" onchange="updateEnqStatus(${e.id}, this.value)">
          <option value="">Status</option>
          <option value="New"    ${e.status==='New'?'selected':''}>New</option>
          <option value="Quoted" ${e.status==='Quoted'?'selected':''}>Quoted</option>
          <option value="Won"    ${e.status==='Won'?'selected':''}>Won</option>
          <option value="Lost"   ${e.status==='Lost'?'selected':''}>Lost</option>
        </select>
        <button class="action-btn del" onclick="deleteEnquiry(${e.id})">🗑</button>
      </div>
    </div>`).join('');
}

function updateEnqStatus(id, status) {
  if (!status) return;
  const list = DB.get('enquiries');
  const i = list.findIndex(e => e.id === id);
  if (i > -1) { list[i].status = status; DB.save('enquiries', list); renderEnquiries(); showToast('✅ Status updated'); }
}

function deleteEnquiry(id) {
  if (!confirm('Delete this enquiry?')) return;
  const list = DB.get('enquiries').filter(e => e.id !== id);
  DB.save('enquiries', list);
  renderEnquiries();
  updateDashStats();
  showToast('🗑️ Deleted');
}

// ── RENDER INVOICES ──
function renderInvoices(filter = 'All') {
  const list = DB.get('invoices');
  const container = document.getElementById('invoices-list');
  if (!container) return;

  const filtered = filter === 'All' ? list :
    filter === 'Quote' ? list.filter(i => i.type === 'Quote') :
    list.filter(i => i.payStatus === filter);

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><div class="empty-title">No invoices yet</div><div class="empty-sub">Create a quotation to get started</div></div>';
    return;
  }

  container.innerHTML = filtered.map(inv => `
    <div class="item-card status-${inv.payStatus?.toLowerCase()}">
      <div class="item-card-top">
        <div>
          <div class="item-client">${inv.clientName}</div>
          <div class="item-service">#${inv.invNumber} · ${inv.service}</div>
        </div>
        <span class="status-pill pill-${inv.payStatus?.toLowerCase()}">${inv.payStatus}</span>
      </div>
      <div style="margin: 8px 0; font-size:12px; color:var(--text-muted);">
        Base: ₹${formatAmount(inv.baseAmount)} ${inv.gstEnabled ? `+ GST(${inv.gstRate}%): ₹${formatAmount(inv.gstAmount)}` : '(No GST)'}
      </div>
      <div class="item-card-bottom">
        <div class="item-amount">Total: ₹${formatAmount(inv.grandTotal)}</div>
        <div class="item-date">${formatDate(inv.date)}</div>
      </div>
      <div class="item-actions">
        <button class="action-btn wa" onclick="shareInvoiceWA(${inv.id})">💬 WhatsApp</button>
        <select class="action-btn" onchange="updatePayStatus(${inv.id}, this.value)">
          <option value="">Payment</option>
          <option value="Pending" ${inv.payStatus==='Pending'?'selected':''}>Pending</option>
          <option value="Partial" ${inv.payStatus==='Partial'?'selected':''}>Partial</option>
          <option value="Paid"    ${inv.payStatus==='Paid'?'selected':''}>Paid</option>
        </select>
        <button class="action-btn del" onclick="deleteInvoice(${inv.id})">🗑</button>
      </div>
    </div>`).join('');
}

function updatePayStatus(id, status) {
  if (!status) return;
  const list = DB.get('invoices');
  const i = list.findIndex(inv => inv.id === id);
  if (i > -1) { list[i].payStatus = status; DB.save('invoices', list); renderInvoices(); updateDashStats(); showToast('✅ Payment updated'); }
}

function deleteInvoice(id) {
  if (!confirm('Delete this invoice?')) return;
  const list = DB.get('invoices').filter(i => i.id !== id);
  DB.save('invoices', list);
  renderInvoices();
  updateDashStats();
  showToast('🗑️ Deleted');
}

function shareInvoiceWA(id) {
  const inv = DB.get('invoices').find(i => i.id === id);
  if (!inv) return;
  const date = new Date(inv.date).toLocaleDateString('en-IN');
  const msg  = `*M/S R.R. ERECTORS*\n📍 Meerut, Uttar Pradesh\n📞 +91 96341 19193\nGSTN: 09AOLPA2418P1ZO\n\n━━━━━━━━━━━━━━━\n*${inv.type.toUpperCase()} #${inv.invNumber}*\nDate: ${date}\n━━━━━━━━━━━━━━━\n\n*Client:* ${inv.clientName}\n*Service:* ${inv.service}\n\n*Amount Breakdown:*\nBase Amount: ₹${formatAmount(inv.baseAmount)}${inv.gstEnabled ? `\nGST (${inv.gstRate}%): ₹${formatAmount(inv.gstAmount)}` : ''}\n\n*TOTAL: ₹${formatAmount(inv.grandTotal)}*\n\nPayment Status: ${inv.payStatus}\n━━━━━━━━━━━━━━━\n_M/S R.R. Erectors — 55+ Years of Excellence_`;
  const phone = inv.phone?.replace(/\D/g,'') || '919634119193';
  const num   = phone.startsWith('91') ? phone : '91' + phone;
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ── RENDER FOLLOW-UPS ──
function renderFollowUps(filter = 'Pending') {
  const list = DB.get('followups');
  const container = document.getElementById('followup-list');
  if (!container) return;

  const filtered = filter === 'All' ? list :
    filter === 'Done' ? list.filter(f => f.done) :
    list.filter(f => !f.done);

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📞</div><div class="empty-title">All clear!</div><div class="empty-sub">No pending follow-ups</div></div>';
    return;
  }

  const priorityOrder = { High:0, Medium:1, Low:2 };
  filtered.sort((a,b) => (priorityOrder[a.priority]||2) - (priorityOrder[b.priority]||2));

  container.innerHTML = filtered.map(fu => `
    <div class="followup-card">
      <div class="followup-top">
        <div class="followup-name">${fu.clientName}</div>
        <span class="priority-badge priority-${fu.priority?.toLowerCase()}">${fu.priority || 'Medium'}</span>
      </div>
      <div class="followup-detail">📞 ${fu.phone}</div>
      <div class="followup-detail">🔧 ${fu.service || 'General'}</div>
      ${fu.nextCall ? `<div class="followup-detail">📅 Next Call: <strong style="color:var(--orange)">${fu.nextCall}</strong></div>` : ''}
      ${fu.notes ? `<div class="followup-detail">📝 ${fu.notes}</div>` : ''}
      <div class="followup-actions">
        <a href="tel:${fu.phone}" class="call-btn">📞 Call Now</a>
        <a href="https://wa.me/${fu.phone?.replace(/\D/g,'')}?text=Hello%20${encodeURIComponent(fu.clientName)}%2C%20this%20is%20R.R.%20Erectors%20following%20up." target="_blank" class="call-btn" style="border-color:rgba(37,211,102,0.3);color:#25d366;">💬 WA</a>
        ${!fu.done ? `<button class="done-btn" onclick="markFUDone(${fu.id})">✅ Done</button>` : `<button class="done-btn" style="opacity:0.5" disabled>✅ Done</button>`}
        <button class="action-btn del" onclick="deleteFU(${fu.id})">🗑</button>
      </div>
    </div>`).join('');
}

function markFUDone(id) {
  const list = DB.get('followups');
  const i = list.findIndex(f => f.id === id);
  if (i > -1) { list[i].done = true; DB.save('followups', list); renderFollowUps(); updateDashStats(); showToast('✅ Marked done!'); }
}

function deleteFU(id) {
  if (!confirm('Delete this follow-up?')) return;
  const list = DB.get('followups').filter(f => f.id !== id);
  DB.save('followups', list);
  renderFollowUps();
  updateDashStats();
  showToast('🗑️ Deleted');
}

// ── RENDER ALL LISTS ──
function renderLists() {
  renderEnquiries();
  renderInvoices();
  renderFollowUps();
  updateDashStats();
}

// ── FILTER TABS ──
function filterTab(section, value, el) {
  document.querySelectorAll(`[data-filter="${section}"]`).forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (section === 'enquiries') renderEnquiries(value);
  if (section === 'invoices')  renderInvoices(value);
  if (section === 'followup')  renderFollowUps(value);
}

// ── MODALS ──
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}

window.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// ── UTILS ──
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function formatAmount(n) {
  if (!n) return '0';
  return Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function callClient(phone) {
  if (phone) window.open('tel:' + phone);
}

function waEnquiry(name, phone, service) {
  const num = phone?.replace(/\D/g,'') || '919634119193';
  const msg = `Hello ${name}, this is R.R. Erectors regarding your enquiry for ${service}. We will get back to you shortly.\n\nRegards,\nM/S R.R. Erectors\n+91 96341 19193`;
  window.open(`https://wa.me/${num.startsWith('91')?num:'91'+num}?text=${encodeURIComponent(msg)}`, '_blank');
}

function populateServiceSelect(id) {
  const sel = document.getElementById(id);
  if (!sel) return;
  SERVICES.forEach(s => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = s;
    sel.appendChild(opt);
  });
}

// Expose globals
window.goToPage      = goToPage;
window.openModal     = openModal;
window.closeModal    = closeModal;
window.filterTab     = filterTab;
window.deleteEnquiry = deleteEnquiry;
window.updateEnqStatus = updateEnqStatus;
window.deleteInvoice = deleteInvoice;
window.shareInvoiceWA = shareInvoiceWA;
window.markFUDone    = markFUDone;
window.deleteFU      = deleteFU;
window.callClient    = callClient;
window.waEnquiry     = waEnquiry;
