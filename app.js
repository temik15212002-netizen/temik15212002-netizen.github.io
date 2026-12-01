const FALLBACK_PLANS = [
  { id: '1m', label: '1 месяц', badge: '1 МЕСЯЦ', period: '/мес', days: 30, price: 299 },
  { id: '3m', label: '3 месяца', badge: '3 МЕСЯЦА', period: '/квартал', days: 90, price: 699 },
  { id: '6m', label: '6 месяцев', badge: '6 МЕСЯЦЕВ', period: '/полгода', days: 180, price: 1199 }
];

const DEFAULT_API_ORIGIN = 'https://techclient-site.onrender.com';
const IS_GITHUB_PAGES = location.hostname.endsWith('github.io') || location.protocol === 'file:';
const DIRECT_RELEASE_DL = 'https://github.com/temik15212002-netizen/techclient-releases/releases/download/v1.0/TechDownloader.exe';
const DIRECT_BETA_DL = 'https://github.com/temik15212002-netizen/techclient-releases/releases/latest/download/TechDownloader.exe';

let API_BASE = IS_GITHUB_PAGES ? DEFAULT_API_ORIGIN : '';

let state = {
  apiOnline: !IS_GITHUB_PAGES,
  user: null,
  plans: [...FALLBACK_PLANS],
  betaAddonPrice: 499,
  roles: {},
  withBeta: false,
  promo: null,
  selectedPay: { '1m': 'CryptoBot', '3m': 'CryptoBot', '6m': 'CryptoBot' },
  integrations: { cryptoReady: true, tgBotUsername: 'TechClientShopBot' },
  activeInvoiceId: null,
  invoicePollTimer: null,
  adminData: null,
  webToken: localStorage.getItem('tech_web_token') || ''
};

const PAY_METHODS = ['CryptoBot', 'Telegram Stars ⭐'];

/* ---------------- INTERACTIVE CLICKGUI 2.0 SHOWCASE DATA ---------------- */
let previewState = {
  cat: 'visuals',
  onlyActive: false,
  modules: {
    visuals: [
      { id: 'DeathAnimation', name: 'DeathAnimation', desc: 'Вознесение, Шахед, Игральные карты, Ударная волна и 3D физика мобов.', on: true, beta: true },
      { id: 'AttackEffects', name: 'AttackEffects', desc: '3D частицы и вспышки при каждом ударе по цели.', on: true, beta: true },
      { id: 'Weather', name: 'Weather', desc: 'Снег со свисающими текстурами, 3D облака и лучи солнца.', on: true, beta: true },
      { id: 'Lightning', name: 'Lightning', desc: 'Мультивыбор: Убийство, Удар, Вокруг, Небо — 3D разряды.', on: true, beta: true },
      { id: 'CSKnives', name: 'CS2 Knives 3D', desc: 'Karambit, Butterfly, M9 с живым 360° превью по ПКМ.', on: true, beta: false },
      { id: 'Tags', name: 'Tags & ArmorBar', desc: 'Настоящий рендер предметов, скруглённая ава и роли игроков.', on: true, beta: false }
    ],
    combat: [
      { id: 'AttackAura', name: 'AttackAura', desc: 'Точные ротации, человеческая наводка и обход античитов.', on: true, beta: false },
      { id: 'AutoTotem', name: 'AutoTotem', desc: 'Моментальный тотем в левую руку по триггерам здоровья и кристаллов.', on: true, beta: false },
      { id: 'TriggerBot', name: 'TriggerBot', desc: 'Криты строго в тайминг падения без лишних промахов.', on: false, beta: false },
      { id: 'MaceHelper', name: 'MaceHelper', desc: 'Комбо на булаву с зарядом ветра по нажатию бинда.', on: true, beta: false },
      { id: 'CrystalAura', name: 'CrystalAura', desc: 'Быстрая установка и взрыв кристаллов на обсидиане.', on: false, beta: false },
      { id: 'Velocity', name: 'Velocity', desc: 'Убирает откидывание от ударов и взрывов.', on: true, beta: false }
    ],
    movement: [
      { id: 'Sprint', name: 'AutoSprint', desc: 'Автоматический спринт без потерь скорости.', on: true, beta: false },
      { id: 'ElytraBoost', name: 'ElytraBoost', desc: 'Плавное ускорение на элитрах и стабильный полёт.', on: true, beta: false },
      { id: 'GuiMove', name: 'GuiMove', desc: 'Передвижение с открытым инвентарём и ClickGUI.', on: true, beta: false },
      { id: 'NoSlow', name: 'NoSlow', desc: 'Сохранение скорости при использовании предметов.', on: false, beta: false },
      { id: 'Trails', name: 'Trails (Plasma)', desc: 'Сглаженный плазменный дым за движением игрока.', on: true, beta: false },
      { id: 'JumpCircle', name: 'JumpCircle', desc: 'Энергетические кольца под ногами при прыжке.', on: false, beta: false }
    ],
    misc: [
      { id: 'Optimization', name: 'Optimization', desc: 'Умный куллинг сущностей, теней, ванильных облаков и очистка ОЗУ.', on: true, beta: false },
      { id: 'CustomWorld', name: 'CustomWorld', desc: '3D облака, лучи солнца (шейдер), атмосферный свет и небо.', on: true, beta: false },
      { id: 'Karaoke', name: 'Karaoke 3D', desc: '3D текст песни в мире с фиксацией позиции и подсветкой.', on: true, beta: false },
      { id: 'Animations', name: 'Animations', desc: 'Плавные анимации чата, инвентаря, слотов и GUI.', on: true, beta: false },
      { id: 'FakePlayer', name: 'FakePlayer', desc: 'Тестовый игрок с кучей тотемов для проверки визуалов и урона.', on: false, beta: false },
      { id: 'Pets', name: 'Pets (Sahur 3D)', desc: 'Детализированные 3D питомцы, включая Тунг Тунг Сахура.', on: true, beta: false }
    ]
  }
};

function renderPreviewGui() {
  const grid = document.getElementById('cgGrid');
  if (!grid) return;
  const q = (document.getElementById('cgSearchInput')?.value || '').trim().toLowerCase();
  let list = [];
  if (q) {
    Object.values(previewState.modules).forEach(arr => list.push(...arr));
    list = list.filter(m => m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));
  } else {
    list = previewState.modules[previewState.cat] || [];
  }
  if (previewState.onlyActive) list = list.filter(m => m.on);

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:56px 12px;color:var(--text-3);font-size:13px;">Ничего не найдено по фильтру.</div>`;
    return;
  }

  grid.innerHTML = list.map(m => `
    <div class="cg-card ${m.on ? 'on' : ''} ${m.beta ? 'beta-card' : ''}" onclick="togglePreviewMod('${m.id}')">
      <div class="cg-card-head">
        <span class="cg-card-title">
          <span>${esc(m.name)}</span>
          ${m.beta ? '<span class="cg-beta-pill">BETA</span>' : ''}
        </span>
        <span class="cg-switch"></span>
      </div>
      <div class="cg-card-desc">${esc(m.desc)}</div>
    </div>
  `).join('');
}

function setPreviewCat(cat) {
  previewState.cat = cat;
  document.querySelectorAll('.cg-dock-btn').forEach(b => b.classList.toggle('active', b.dataset.cgcat === cat));
  const inp = document.getElementById('cgSearchInput');
  if (inp) inp.value = '';
  renderPreviewGui();
}

function togglePreviewOnlyActive() {
  previewState.onlyActive = !previewState.onlyActive;
  document.getElementById('cgFilterActive')?.classList.toggle('active', previewState.onlyActive);
  renderPreviewGui();
}

function togglePreviewMod(id) {
  for (const arr of Object.values(previewState.modules)) {
    const m = arr.find(x => x.id === id);
    if (m) { m.on = !m.on; break; }
  }
  renderPreviewGui();
}

function togglePreviewProfile() {
  document.getElementById('cgProfilePopup')?.classList.toggle('hidden');
}

/* ---------------- HELPERS ---------------- */
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function copyText(text) {
  navigator.clipboard?.writeText(text).then(() => toast('Скопировано: ' + text)).catch(() => toast(text));
}

function resolveAssetUrl(pathStr) {
  if (!pathStr) return './logo.png';
  if (/^https?:\/\//i.test(pathStr)) return pathStr;
  if (API_BASE && pathStr.startsWith('/api/')) return API_BASE + pathStr;
  return pathStr;
}

async function api(url, opts = {}) {
  const fullUrl = API_BASE + url;
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.webToken && !headers.Authorization) {
    headers.Authorization = 'Bearer ' + state.webToken;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs || 9000);
  try {
    const res = await fetch(fullUrl, {
      credentials: API_BASE ? 'omit' : 'same-origin',
      headers,
      signal: ctrl.signal,
      ...opts
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Ошибка HTTP ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function fmtDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function fmtSub(u) {
  if (!u || !u.hasActiveSub) return 'Нет подписки';
  if (u.subUntil > Date.now() + 10 * 365 * 86400000 || u.role === 'developer') {
    return 'Навсегда' + (u.betaAccess ? ' · Бета' : '');
  }
  return 'До ' + new Date(u.subUntil).toLocaleDateString('ru-RU') + (u.betaAccess ? ' · Бета' : '');
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

/* ---------------- INIT ---------------- */
async function init() {
  renderPreviewGui();
  renderPricing();

  if (IS_GITHUB_PAGES) {
    document.getElementById('ruMirrorBar')?.classList.remove('hidden');
    document.getElementById('heroMirrorDlBtn')?.classList.remove('hidden');
  }

  try {
    const data = await api('/api/me', { timeoutMs: IS_GITHUB_PAGES ? 3200 : 9000 });
    state.apiOnline = true;
    state.user = data.user;
    if (Array.isArray(data.plans) && data.plans.length) state.plans = data.plans;
    state.betaAddonPrice = data.betaAddonPrice || 499;
    state.roles = data.roles || {};
    state.integrations = data.integrations || { cryptoReady: true, tgBotUsername: 'TechClientShopBot' };
    const tgBtn = document.getElementById('heroTgBtn');
    if (tgBtn && state.integrations.tgBotUsername) {
      tgBtn.href = `https://t.me/${state.integrations.tgBotUsername}`;
    }
    renderAll();
  } catch (e) {
    state.apiOnline = false;
    if (IS_GITHUB_PAGES) {
      // Тихий автономный РФ-режим без ошибок: покупка через @TechClientShopBot + скачивание с GitHub Releases
      document.getElementById('heroRegBtn')?.classList.add('hidden');
      renderAll();
    } else {
      toast('Сервер просыпается, обновите через пару секунд...');
      renderAll();
    }
  }
}

function renderAll() {
  renderNav();
  renderPricing();
  renderCabinet();
  syncPreviewProfile();
  if (state.user && (state.user.role === 'developer' || state.user.role === 'admin')) {
    document.getElementById('ownerWrap').classList.remove('hidden');
    document.getElementById('navOwnerLink').classList.remove('hidden');
    loadAdminOverview();
    if (state.user.role === 'developer') loadAdminIntegrations();
  } else {
    document.getElementById('ownerWrap').classList.add('hidden');
    document.getElementById('navOwnerLink').classList.add('hidden');
  }
}

function syncPreviewProfile() {
  if (!state.user) return;
  const ava = document.getElementById('cgProfAva');
  const nm = document.getElementById('cgProfName');
  const tag = document.getElementById('cgProfTag');
  if (ava) ava.src = resolveAssetUrl(state.user.avatarUrl);
  if (nm) nm.textContent = state.user.displayName || state.user.username;
  if (tag) {
    tag.textContent = state.user.roleTag || 'TECH';
    tag.className = 'role-tag' + (state.user.role === 'developer' ? ' dev' : (state.user.betaAccess ? ' beta-tag' : ''));
  }
}

function renderNav() {
  const u = state.user;
  const guest = document.getElementById('navGuest');
  const authed = document.getElementById('navAuthed');
  const cabLink = document.getElementById('navCabinetLink');
  if (!u) {
    guest.classList.remove('hidden');
    authed.classList.add('hidden');
    cabLink.classList.add('hidden');
    return;
  }
  guest.classList.add('hidden');
  authed.classList.remove('hidden');
  cabLink.classList.remove('hidden');
  document.getElementById('navAvatar').src = resolveAssetUrl(u.avatarUrl);
  document.getElementById('navDisplayName').textContent = u.displayName || u.username;
  const rt = document.getElementById('navRoleTag');
  rt.textContent = u.roleTag || 'TECH';
  rt.className = 'role-tag' + (u.role === 'developer' ? ' dev' : (u.betaAccess ? ' beta-tag' : ''));
}

/* ---------------- PRICING ---------------- */
function setBetaTier(on) {
  state.withBeta = on;
  const st = document.getElementById('tierStable');
  const bt = document.getElementById('tierBeta');
  if (st) st.className = 'tier-btn' + (!on ? ' active' : '');
  if (bt) bt.className = 'tier-btn' + (on ? ' beta-active' : '');
  renderPricing();
}

function selectPay(planId, method) {
  state.selectedPay[planId] = method;
  renderPricing();
}

function renderPricing() {
  const grid = document.getElementById('pricingGrid');
  if (!grid) return;
  grid.innerHTML = state.plans.map((p, idx) => {
    const raw = p.price + (state.withBeta ? state.betaAddonPrice : 0);
    const disc = state.promo ? Math.round(raw * state.promo.discountPercent / 100) : 0;
    const total = Math.max(1, raw - disc);
    const pay = state.selectedPay[p.id] || 'CryptoBot';

    return `
      <div class="price-card ${idx === 1 ? 'featured' : ''}">
        <div class="pc-top">
          <span class="pc-brand">TechClient.com</span>
          <span class="pc-badge">${esc(p.badge || p.label)}</span>
        </div>
        <div class="pc-price">
          <span class="pc-amount">${total.toLocaleString('ru-RU')} ₽</span>
          <span class="pc-period">${esc(p.period || '')}</span>
        </div>
        ${disc > 0 ? `<div class="mono" style="font-size:11px;color:var(--ok);margin-top:-10px;">Промокод ${esc(state.promo.code)}: −${disc} ₽</div>` : ''}
        <div class="pc-chips">
          <span class="chip">Minecraft 1.21.11</span>
          <span class="chip">Fabric</span>
          ${state.withBeta ? '<span class="chip gold">✦ + БЕТА</span>' : ''}
        </div>
        <div class="pc-feats">
          <span>• Все модули</span>
          <span>• ClickGUI 2.0</span>
          <span>• 3D Облака и шейдеры</span>
          <span>• Роли и круглые авы</span>
          <span>• Новый TechLauncher</span>
          <span>• ${state.withBeta ? 'Закрытые бета-билды' : 'Стабильные сборки'}</span>
        </div>
        <div>
          <div class="pc-pay-label">— СПОСОБ ОПЛАТЫ</div>
          <div class="pay-grid">
            ${PAY_METHODS.map(m => `
              <div class="pay-pill ${pay === m ? 'selected' : ''}" onclick="selectPay('${p.id}','${m}')">${m}</div>
            `).join('')}
          </div>
        </div>
        <button class="btn ${state.withBeta ? 'btn-gold' : (idx === 1 ? 'btn-white' : 'btn-outline')} btn-full" onclick="buyPlan('${p.id}')">
          Купить за ${total.toLocaleString('ru-RU')} ₽ →
        </button>
      </div>
    `;
  }).join('');
}

async function checkPromo() {
  const code = document.getElementById('promoInput').value.trim().toUpperCase();
  const st = document.getElementById('promoStatus');
  if (!code) { state.promo = null; st.textContent = ''; renderPricing(); return; }
  if (!state.apiOnline) {
    if (code === 'TECHBETA') {
      state.promo = { code: 'TECHBETA', discountPercent: 10 };
      st.textContent = 'Промокод TECHBETA: скидка 10% (введите его также в @TechClientShopBot)';
      renderPricing();
      return;
    }
    st.textContent = 'Введите этот промокод прямо в Telegram-боте @TechClientShopBot.';
    return;
  }
  try {
    const res = await api('/api/promo/check', { method: 'POST', body: JSON.stringify({ code }) });
    state.promo = res;
    st.textContent = `Промокод ${res.code} активен: скидка ${res.discountPercent}%`;
    renderPricing();
    toast(`Скидка ${res.discountPercent}% применена`);
  } catch (e) {
    state.promo = null;
    st.textContent = e.message;
    renderPricing();
  }
}

async function buyPlan(planId) {
  const plan = state.plans.find(p => p.id === planId) || FALLBACK_PLANS[0];
  const raw = plan.price + (state.withBeta ? state.betaAddonPrice : 0);
  const disc = state.promo ? Math.round(raw * state.promo.discountPercent / 100) : 0;
  const total = Math.max(1, raw - disc);
  const paymentMethod = state.selectedPay[planId] || 'CryptoBot';
  const botUsername = state.integrations.tgBotUsername || 'TechClientShopBot';

  // Если сайт открыт с РФ-зеркала без VPN и Render недоступен — мгновенная покупка через Telegram-бота (работает без VPN!)
  if (!state.apiOnline) {
    const startArg = paymentMethod.includes('Star')
      ? `stars_${plan.id}_${state.withBeta ? 1 : 0}`
      : 'start';
    const botUrl = `https://t.me/${botUsername}?start=${encodeURIComponent(startArg)}`;
    document.getElementById('orderModalTitle').textContent = 'Покупка через Telegram (без VPN)';
    document.getElementById('orderSummary').textContent = `${plan.label}${state.withBeta ? ' + Бета' : ''} · ${total} ₽ · ${paymentMethod}`;
    document.getElementById('orderStarsPayLink').href = botUrl;
    document.getElementById('orderStarsInfo').textContent = `Оплатите через @${botUsername} (${paymentMethod}) — бот работает в РФ без VPN и мгновенно выдаст ключ TECH-XXXX-XXXX-XXXX!`;
    document.getElementById('orderCryptoPending').classList.add('hidden');
    document.getElementById('orderStarsPending').classList.remove('hidden');
    document.getElementById('orderKeyReady').classList.add('hidden');
    document.getElementById('orderModal').classList.add('open');
    return;
  }

  if (!state.user) {
    openAuthModal('register');
    toast('Сначала войдите или зарегистрируйтесь по почте');
    return;
  }
  try {
    const res = await api('/api/checkout/order', {
      method: 'POST',
      body: JSON.stringify({
        planId,
        withBeta: state.withBeta,
        promoCode: state.promo ? state.promo.code : '',
        paymentMethod
      })
    });
    if (res.mode === 'cryptobot' && res.payUrl) {
      state.activeInvoiceId = res.invoiceId;
      document.getElementById('orderModalTitle').textContent = 'Оплата через @CryptoBot';
      document.getElementById('orderSummary').textContent = `${res.planLabel} · ${res.total} ₽ · счёт #${res.invoiceId}`;
      document.getElementById('orderCryptoPayLink').href = res.payUrl;
      document.getElementById('orderCryptoStatus').textContent = 'Нажмите «Оплатить в @CryptoBot» — ключ выдастся автоматически после оплаты.';
      document.getElementById('orderCryptoPending').classList.remove('hidden');
      document.getElementById('orderStarsPending')?.classList.add('hidden');
      document.getElementById('orderKeyReady').classList.add('hidden');
      document.getElementById('orderModal').classList.add('open');
      clearInterval(state.invoicePollTimer);
      state.invoicePollTimer = setInterval(() => checkActiveCryptoInvoice(false), 3500);
      return;
    }
    if (res.mode === 'telegram_stars' && res.botUrl) {
      state.activeInvoiceId = null;
      clearInterval(state.invoicePollTimer);
      document.getElementById('orderModalTitle').textContent = 'Оплата Telegram Stars ⭐';
      document.getElementById('orderSummary').textContent = `${res.planLabel} · ${res.total} ₽ (${res.starsCount} ⭐)`;
      const link = document.getElementById('orderStarsPayLink');
      if (link) link.href = res.botUrl;
      const info = document.getElementById('orderStarsInfo');
      if (info) info.textContent = `К оплате ${res.starsCount} ⭐ в боте @${res.botUsername || botUsername}. После оплаты бот мгновенно пришлёт ключ активации!`;
      document.getElementById('orderCryptoPending').classList.add('hidden');
      document.getElementById('orderStarsPending')?.classList.remove('hidden');
      document.getElementById('orderKeyReady').classList.add('hidden');
      document.getElementById('orderModal').classList.add('open');
      return;
    }
    state.activeInvoiceId = null;
    clearInterval(state.invoicePollTimer);
    document.getElementById('orderModalTitle').textContent = 'Заказ оформлен';
    document.getElementById('orderSummary').textContent = `${res.planLabel} · ${res.paymentMethod} · ${res.total} ₽`;
    document.getElementById('orderKeyCode').textContent = res.keyCode;
    document.getElementById('orderCryptoPending').classList.add('hidden');
    document.getElementById('orderStarsPending')?.classList.add('hidden');
    document.getElementById('orderKeyReady').classList.remove('hidden');
    document.getElementById('orderModal').classList.add('open');
    if (state.user.role === 'developer' || state.user.role === 'admin') loadAdminOverview();
  } catch (e) {
    toast(e.message);
  }
}

async function checkActiveCryptoInvoice(manual = false) {
  if (!state.activeInvoiceId) return;
  try {
    const res = await api(`/api/crypto/status/${encodeURIComponent(state.activeInvoiceId)}`);
    if (res.status === 'paid' && res.keyCode) {
      clearInterval(state.invoicePollTimer);
      state.activeInvoiceId = null;
      document.getElementById('orderModalTitle').textContent = 'Оплата получена';
      document.getElementById('orderSummary').textContent = `${res.planLabel} · оплачено через @CryptoBot`;
      document.getElementById('orderKeyCode').textContent = res.keyCode;
      document.getElementById('orderCryptoPending').classList.add('hidden');
      document.getElementById('orderKeyReady').classList.remove('hidden');
      toast('Оплата подтверждена! Ключ готов к активации');
      if (state.user && (state.user.role === 'developer' || state.user.role === 'admin')) loadAdminOverview();
    } else if (manual) {
      document.getElementById('orderCryptoStatus').textContent = `Пока не оплачено (статус: ${res.status}). Проверьте перевод в @CryptoBot.`;
    }
  } catch (e) {
    if (manual) toast(e.message);
  }
}

function closeOrderModal() {
  clearInterval(state.invoicePollTimer);
  state.invoicePollTimer = null;
  document.getElementById('orderModal').classList.remove('open');
}

async function activateOrderKeyNow() {
  const code = document.getElementById('orderKeyCode').textContent.trim();
  closeOrderModal();
  document.getElementById('keyInput').value = code;
  await activateKey();
}

/* ---------------- AUTH MODAL ---------------- */
function openAuthModal(mode = 'login') {
  if (!state.apiOnline && IS_GITHUB_PAGES) {
    toast('На РФ-зеркале без VPN используйте @TechClientShopBot для покупки или включите VPN для входа в кабинет');
  }
  document.getElementById('authModal').classList.add('open');
  switchAuthMode(mode);
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
}

function switchAuthMode(mode) {
  const err = document.getElementById('authErr');
  err.classList.add('hidden');
  const isReg = mode === 'register';
  document.getElementById('loginForm').classList.toggle('hidden', isReg);
  document.getElementById('registerForm').classList.toggle('hidden', !isReg);
  document.getElementById('authModalTitle').textContent = isReg
    ? 'Регистрация в TechClient.com'
    : 'Добро пожаловать в TechClient.com';
  document.getElementById('authModalSub').innerHTML = isReg
    ? 'Уже есть аккаунт? <a onclick="switchAuthMode(\'login\')">Войти</a>'
    : 'Нет аккаунта? <a onclick="switchAuthMode(\'register\')">Зарегистрироваться</a>';
}

function showAuthError(msg) {
  const el = document.getElementById('authErr');
  el.textContent = msg;
  el.classList.remove('hidden');
}

async function submitLogin(e) {
  e.preventDefault();
  try {
    const res = await api('/api/login', {
      method: 'POST',
      body: JSON.stringify({
        login: document.getElementById('loginIdentifier').value.trim(),
        password: document.getElementById('loginPassword').value
      })
    });
    state.apiOnline = true;
    state.user = res.user;
    if (res.webToken) {
      state.webToken = res.webToken;
      localStorage.setItem('tech_web_token', res.webToken);
    }
    closeAuthModal();
    renderAll();
    toast(`Добро пожаловать, ${state.user.displayName}!`);
  } catch (err) {
    showAuthError(err.message === 'Failed to fetch' ? 'Сервер авторизации недоступен без VPN. Используйте @TechClientShopBot.' : err.message);
  }
}

async function submitRegister(e) {
  e.preventDefault();
  try {
    const res = await api('/api/register', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('regEmail').value.trim(),
        username: document.getElementById('regUsername').value.trim(),
        password: document.getElementById('regPassword').value,
        confirmPassword: document.getElementById('regConfirm').value
      })
    });
    state.apiOnline = true;
    state.user = res.user;
    if (res.webToken) {
      state.webToken = res.webToken;
      localStorage.setItem('tech_web_token', res.webToken);
    }
    closeAuthModal();
    renderAll();
    toast('Аккаунт создан!');
  } catch (err) {
    showAuthError(err.message === 'Failed to fetch' ? 'Сервер авторизации недоступен без VPN. Используйте @TechClientShopBot.' : err.message);
  }
}

async function doLogout() {
  await api('/api/logout', { method: 'POST' }).catch(() => {});
  state.user = null;
  state.webToken = '';
  localStorage.removeItem('tech_web_token');
  renderAll();
  toast('Вы вышли из аккаунта');
}

/* ---------------- CABINET ---------------- */
function renderCabinet() {
  const wrap = document.getElementById('cabinetWrap');
  const u = state.user;
  if (!u) { wrap.classList.add('hidden'); return; }
  wrap.classList.remove('hidden');

  document.getElementById('cabAvatar').src = resolveAssetUrl(u.avatarUrl);
  document.getElementById('cabDisplayName').textContent = u.displayName || u.username;
  document.getElementById('cabEmail').textContent = `${u.email || 'без почты'} · @${u.username}`;
  const regEl = document.getElementById('cabRegDate');
  if (regEl) regEl.textContent = u.createdAt ? `Регистрация: ${fmtDate(u.createdAt)}` : '';

  const rt = document.getElementById('cabRoleTag');
  rt.textContent = u.roleName || u.roleTag;
  rt.className = 'role-tag' + (u.role === 'developer' ? ' dev' : (u.betaAccess ? ' beta-tag' : ''));
  document.getElementById('cabSubBadge').textContent = fmtSub(u);
  document.getElementById('mcNickInput').value = u.mcNickname || '';
  document.getElementById('btnDownloadClient').disabled = !u.hasActiveSub;

  const betaBtn = document.getElementById('btnDownloadBeta');
  if (betaBtn) {
    const canBeta = u.hasActiveSub && (u.betaAccess || u.role === 'developer' || u.role === 'admin');
    betaBtn.classList.toggle('hidden', !canBeta);
  }

  const mc = document.getElementById('mediaCabinet');
  if (u.role === 'media' || u.role === 'developer') {
    mc.classList.remove('hidden');
    loadMediaStats();
  } else {
    mc.classList.add('hidden');
  }
}

function uploadAvatar(input) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { toast('Максимум 2 MB'); return; }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const res = await api('/api/profile/avatar', { method: 'POST', body: JSON.stringify({ dataUrl: reader.result }) });
      state.user = res.user;
      renderNav();
      renderCabinet();
      syncPreviewProfile();
      toast('Аватарка обновлена (скруглена на сайте, в лаунчере и игре)');
    } catch (e) { toast(e.message); }
  };
  reader.readAsDataURL(file);
  input.value = '';
}

async function resetAvatar() {
  try {
    const res = await api('/api/profile/avatar', { method: 'DELETE' });
    state.user = res.user;
    renderNav();
    renderCabinet();
    syncPreviewProfile();
    toast('Аватарка сброшена на логотип Tech');
  } catch (e) { toast(e.message); }
}

async function saveMcNick() {
  const mcNickname = document.getElementById('mcNickInput').value.trim();
  try {
    const res = await api('/api/profile/mcnick', { method: 'POST', body: JSON.stringify({ mcNickname }) });
    state.user = res.user;
    toast('Ник Minecraft сохранён: ' + mcNickname);
  } catch (e) { toast(e.message); }
}

async function changePassword() {
  const currentPassword = document.getElementById('curPassInput').value;
  const newPassword = document.getElementById('newPassInput').value;
  try {
    await api('/api/profile/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) });
    document.getElementById('curPassInput').value = '';
    document.getElementById('newPassInput').value = '';
    toast('Пароль успешно изменён');
  } catch (e) { toast(e.message); }
}

async function activateKey() {
  const code = document.getElementById('keyInput').value.trim();
  if (!code) return;
  try {
    const res = await api('/api/keys/activate', { method: 'POST', body: JSON.stringify({ code }) });
    state.user = res.user;
    document.getElementById('keyInput').value = '';
    renderAll();
    toast(res.message);
  } catch (e) { toast(e.message); }
}

function downloadClient(isBeta = false) {
  if (!state.user || !state.user.hasActiveSub) {
    toast('Нужна активная подписка');
    return;
  }
  const ep = isBeta ? '/api/download/beta' : '/api/download';
  window.location.href = API_BASE ? (isBeta ? DIRECT_BETA_DL : DIRECT_RELEASE_DL) : ep;
}

async function loadMediaStats() {
  try {
    const data = await api('/api/media/stats');
    document.getElementById('mediaBalance').textContent = `${data.balance || 0} ₽`;
    const list = document.getElementById('mediaPromosList');
    if (!data.promos.length) {
      list.textContent = 'Личные промокоды пока не назначены.';
    } else {
      list.innerHTML = 'Ваши промокоды: ' + data.promos.map(p =>
        `<span class="chip">${esc(p.code)} (−${p.discountPercent}% · ваш %: ${p.commissionPercent}% · исп: ${p.uses})</span>`
      ).join(' ');
    }
  } catch {}
}

async function requestPayout() {
  const amount = Number(document.getElementById('payoutAmount').value);
  const method = document.getElementById('payoutMethod').value.trim();
  try {
    await api('/api/media/payout', { method: 'POST', body: JSON.stringify({ amount, method }) });
    document.getElementById('payoutAmount').value = '';
    document.getElementById('payoutMethod').value = '';
    loadMediaStats();
    if (state.user.role === 'developer') loadAdminOverview();
    toast('Заявка на вывод создана');
  } catch (e) { toast(e.message); }
}

/* ---------------- OWNER / ADMIN PANEL ---------------- */
function switchAdminTab(name) {
  document.querySelectorAll('[data-atab]').forEach(b => b.classList.toggle('active', b.dataset.atab === name));
  ['orders', 'users', 'keys', 'promos', 'integrations'].forEach(t => {
    const el = document.getElementById('atab-' + t);
    if (el) el.classList.toggle('hidden', t !== name);
  });
  if (name === 'integrations') loadAdminIntegrations();
}

async function loadAdminIntegrations() {
  try {
    const data = await api('/api/admin/integrations');
    const cBadge = document.getElementById('intCryptoBadge');
    const cBal = document.getElementById('intCryptoBalance');
    const tBadge = document.getElementById('intTgBadge');
    const wh = document.getElementById('intWebhookUrl');
    if (wh) wh.textContent = `${window.location.origin}/api/crypto/webhook`;

    document.getElementById('intCryptoToken').value = '';
    document.getElementById('intCryptoToken').placeholder = data.cryptoPayTokenSet
      ? `Сохранён (${data.cryptoPayTokenMasked}) — введите новый чтобы заменить`
      : 'Вставьте API Token из @CryptoBot';
    document.getElementById('intCryptoTestnet').checked = Boolean(data.cryptoPayTestnet);

    const dlEl = document.getElementById('intDlUrl');
    if (dlEl) dlEl.value = data.downloaderUrl || '';
    const bdlEl = document.getElementById('intBetaDlUrl');
    if (bdlEl) bdlEl.value = data.betaDownloaderUrl || '';

    if (data.crypto && data.crypto.connected) {
      cBadge.textContent = `Подключён (${data.crypto.appName})`;
      cBadge.className = 'role-tag dev';
      const bals = (data.crypto.balances || []).map(b => `${esc(b.asset)}: <strong>${esc(b.available)}</strong>`).join(' · ');
      cBal.innerHTML = `<div style="margin-bottom:4px;color:#fff;">Баланс @${esc(data.crypto.paymentBot || 'CryptoBot')}:</div><div>${bals || '0.00 (пополнится после первых покупок)'}</div>`;
    } else if (data.crypto && data.crypto.error) {
      cBadge.textContent = 'Ошибка токена';
      cBadge.className = 'role-tag banned';
      cBal.textContent = data.crypto.error;
    } else {
      cBadge.textContent = 'Не подключён';
      cBadge.className = 'chip';
      cBal.textContent = 'Укажите Crypto Pay API Token из @CryptoBot, чтобы включить реальные крипто-платежи.';
    }

    document.getElementById('intTgToken').value = '';
    document.getElementById('intTgToken').placeholder = data.tgBotTokenSet
      ? `Сохранён (${data.tgBotTokenMasked}) — введите новый чтобы заменить`
      : '1234567890:AAF...';
    document.getElementById('intTgOwnerId').value = data.tgOwnerId || '';
    document.getElementById('intStarRate').value = data.starRubRate || 2.0;
    document.getElementById('intPublicUrl').value = data.publicSiteUrl || window.location.origin;

    if (data.telegram && data.telegram.running) {
      tBadge.textContent = `Онлайн: @${data.telegram.username}`;
      tBadge.className = 'role-tag dev';
    } else if (data.telegram && data.telegram.lastError) {
      tBadge.textContent = 'Ошибка запуска';
      tBadge.className = 'role-tag banned';
    } else {
      tBadge.textContent = 'Остановлен';
      tBadge.className = 'chip';
    }
  } catch {}
}

async function saveIntegrations() {
  try {
    const payload = {
      cryptoPayToken: document.getElementById('intCryptoToken').value.trim(),
      cryptoPayTestnet: document.getElementById('intCryptoTestnet').checked,
      tgBotToken: document.getElementById('intTgToken').value.trim(),
      tgOwnerId: document.getElementById('intTgOwnerId').value.trim(),
      starRubRate: Number(document.getElementById('intStarRate').value) || 2.0,
      publicSiteUrl: document.getElementById('intPublicUrl').value.trim(),
      downloaderUrl: document.getElementById('intDlUrl')?.value.trim() || '',
      betaDownloaderUrl: document.getElementById('intBetaDlUrl')?.value.trim() || ''
    };
    const res = await api('/api/admin/integrations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    await loadAdminIntegrations();
    if (res.telegram?.running) {
      toast(`Сохранено! Бот @${res.telegram.username} запущен`);
    } else if (res.crypto?.connected) {
      toast(`Сохранено! @CryptoBot (${res.crypto.appName}) подключён`);
    } else {
      toast('Настройки интеграций сохранены');
    }
  } catch (e) {
    toast(e.message);
  }
}

async function loadAdminOverview() {
  try {
    const data = await api('/api/admin/overview');
    state.adminData = data;
    renderAdminKpis(data.stats);
    renderAdminOrders();
    renderAdminUsers();
    renderAdminKeys();
    renderAdminPromos();
  } catch {}
}

function renderAdminKpis(s) {
  document.getElementById('adminKpis').innerHTML = `
    <div class="kpi"><div class="kpi-label">Пользователи</div><div class="kpi-val">${s.totalUsers}</div></div>
    <div class="kpi"><div class="kpi-label">Активные</div><div class="kpi-val">${s.activeSubs}</div></div>
    <div class="kpi"><div class="kpi-label">Забанены</div><div class="kpi-val">${s.bannedUsers}</div></div>
    <div class="kpi"><div class="kpi-label">Ключи (своб.)</div><div class="kpi-val">${s.unusedKeys}</div></div>
    <div class="kpi"><div class="kpi-label">Покупок</div><div class="kpi-val">${s.totalOrders}</div></div>
    <div class="kpi"><div class="kpi-label">Выручка</div><div class="kpi-val">${(s.totalRevenue || 0).toLocaleString('ru-RU')} ₽</div></div>
  `;
}

function renderAdminOrders() {
  const body = document.getElementById('adminOrdersBody');
  const orders = state.adminData?.orders || [];
  if (!orders.length) {
    body.innerHTML = '<tr><td colspan="7" style="color:var(--text-3);text-align:center;padding:24px;">Пока нет покупок и активаций.</td></tr>';
    return;
  }
  body.innerHTML = orders.map(o => `
    <tr>
      <td class="mono" style="font-size:11.5px;color:var(--text-2);">${fmtDate(o.createdAt)}</td>
      <td>
        <div style="font-weight:600;">${esc(o.displayName || o.username)}</div>
        <div class="mono" style="font-size:11px;color:var(--text-3);">${esc(o.email || '—')} ${o.mcNickname ? '· MC: ' + esc(o.mcNickname) : ''}</div>
      </td>
      <td>${esc(o.planLabel)}</td>
      <td>
        <span class="chip">${esc(o.paymentMethod || '—')}</span>
        ${o.promoCode ? `<span class="chip">${esc(o.promoCode)}</span>` : ''}
      </td>
      <td class="mono" style="font-weight:600;">${o.type === 'purchase' ? o.amount + ' ₽' : 'Ключ'}</td>
      <td class="mono" style="font-size:11.5px;cursor:pointer;" onclick="copyText('${esc(o.keyCode)}')">${esc(o.keyCode || '—')}</td>
      <td class="mono" style="font-size:11px;color:var(--text-3);">${esc(o.ip || '—')}</td>
    </tr>
  `).join('');
}

function renderAdminUsers() {
  const body = document.getElementById('adminUsersBody');
  const q = (document.getElementById('adminUserSearch')?.value || '').trim().toLowerCase();
  const users = (state.adminData?.users || []).filter(u =>
    !q || u.username.includes(q) || (u.email || '').toLowerCase().includes(q) || (u.mcNickname || '').toLowerCase().includes(q)
  );
  const roleKeys = ['user', 'beta', 'media', 'admin', 'developer'];

  body.innerHTML = users.map(u => {
    const isOwner = u.username === 'techtikkk';
    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:9px;">
            <img class="avatar-sm" src="${esc(resolveAssetUrl(u.avatarUrl))}" alt="" />
            <div>
              <div style="font-weight:600;">${esc(u.displayName)}</div>
              <div class="mono" style="font-size:11px;color:var(--text-3);">@${esc(u.username)}</div>
            </div>
          </div>
        </td>
        <td>
          <div class="mono" style="font-size:11.5px;">${esc(u.email || '—')}</div>
          <div style="font-size:11.5px;color:var(--text-3);">MC: ${esc(u.mcNickname || '—')}</div>
        </td>
        <td>
          ${isOwner ? '<span class="role-tag dev">ВЛАДЕЛЕЦ / DEV</span>' : `
            <select class="select" style="padding:5px 8px;font-size:12px;width:142px;" onchange="adminSetRole('${esc(u.username)}', this.value)">
              ${roleKeys.map(rk => `<option value="${rk}" ${u.role === rk ? 'selected' : ''}>${esc(state.roles[rk]?.name || rk)}</option>`).join('')}
            </select>
          `}
        </td>
        <td>
          <div style="font-size:12px;margin-bottom:4px;">${fmtSub(u)}</div>
          ${isOwner ? '' : `
            <div class="row-inline" style="gap:4px;">
              <button class="btn btn-outline btn-sm" style="padding:3px 7px;font-size:10.5px;" onclick="adminSetSub('${esc(u.username)}',30)">+30д</button>
              <button class="btn btn-outline btn-sm" style="padding:3px 7px;font-size:10.5px;" onclick="adminSetSub('${esc(u.username)}',36500)">Навс.</button>
              <button class="btn btn-outline btn-sm" style="padding:3px 7px;font-size:10.5px;" onclick="adminSetSub('${esc(u.username)}',-1)">Снять</button>
            </div>
          `}
        </td>
        <td>
          ${isOwner ? '<span class="chip">Полные права</span>' : (u.banned
            ? `<div style="margin-bottom:5px;"><span class="role-tag banned">ЗАБАНЕН</span> <span style="font-size:11px;color:var(--danger);">${esc(u.banReason)}</span></div>
               <button class="btn btn-outline btn-sm" onclick="adminBan('${esc(u.username)}', false)">Разбанить</button>`
            : `<button class="btn btn-danger btn-sm" onclick="adminBan('${esc(u.username)}', true)">Забанить</button>`
          )}
        </td>
      </tr>
    `;
  }).join('');
}

async function adminSetRole(username, role) {
  try {
    await api('/api/admin/users/role', { method: 'POST', body: JSON.stringify({ username, role }) });
    toast(`Роль @${username} изменена на ${role}`);
    loadAdminOverview();
  } catch (e) { toast(e.message); loadAdminOverview(); }
}

async function adminSetSub(username, days) {
  try {
    await api('/api/admin/users/sub', { method: 'POST', body: JSON.stringify({ username, days }) });
    toast(`Подписка @${username} обновлена`);
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

async function adminBan(username, banned) {
  let reason = '';
  if (banned) {
    reason = prompt(`Укажите причину бана для @${username}:`, 'Нарушение правил TechClient.com');
    if (reason === null) return;
  }
  try {
    await api('/api/admin/users/ban', { method: 'POST', body: JSON.stringify({ username, banned, reason }) });
    toast(banned ? `@${username} заблокирован` : `@${username} разблокирован`);
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

function renderAdminKeys() {
  const body = document.getElementById('adminKeysBody');
  const keys = state.adminData?.keys || [];
  body.innerHTML = keys.map(k => `
    <tr>
      <td class="mono" style="font-weight:600;cursor:pointer;" onclick="copyText('${esc(k.code)}')">${esc(k.code)}</td>
      <td>${esc(k.plan)}${k.withBeta ? ' + Бета' : ''}</td>
      <td>${k.usedBy ? `<span class="chip">Активирован: @${esc(k.usedBy)}</span>` : '<span class="role-tag dev">СВОБОДЕН</span>'}</td>
      <td style="color:var(--text-2);">${esc(k.createdBy || '—')}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="copyText('${esc(k.code)}')">Копировать</button>
        <button class="btn btn-danger btn-sm" onclick="adminDeleteKey('${esc(k.code)}')">Удалить</button>
      </td>
    </tr>
  `).join('');
}

async function adminCreateKeys() {
  const planId = document.getElementById('genPlan').value;
  const count = Number(document.getElementById('genCount').value) || 1;
  const withBeta = document.getElementById('genBeta').checked;
  try {
    const res = await api('/api/admin/keys/create', { method: 'POST', body: JSON.stringify({ planId, count, withBeta }) });
    toast(`Создано ключей: ${res.created.length}`);
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

async function adminDeleteKey(code) {
  try {
    await api('/api/admin/keys/delete', { method: 'POST', body: JSON.stringify({ code }) });
    toast('Ключ удалён');
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

function renderAdminPromos() {
  const pl = document.getElementById('adminPromosList');
  const promos = state.adminData?.promos || [];
  pl.innerHTML = promos.map(p => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
      <div>
        <strong class="mono">${esc(p.code)}</strong>
        <span style="font-size:12px;color:var(--text-2);"> −${p.discountPercent}% ${p.mediaOwner ? `· @${esc(p.mediaOwner)} (${p.commissionPercent}%)` : ''} · исп: ${p.uses}</span>
      </div>
      <button class="btn btn-danger btn-sm" onclick="adminDeletePromo('${esc(p.code)}')">Удалить</button>
    </div>
  `).join('') || '<div style="color:var(--text-3);font-size:12.5px;">Нет промокодов.</div>';

  const payList = document.getElementById('adminPayoutsList');
  const payouts = state.adminData?.payouts || [];
  payList.innerHTML = payouts.map(p => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:10px;">
      <div>
        <strong>@${esc(p.username)} · ${p.amount} ₽</strong>
        <div style="font-size:12px;color:var(--text-2);">${esc(p.method)} · ${fmtDate(p.createdAt)}</div>
      </div>
      <div>
        ${p.status === 'pending'
          ? `<button class="btn btn-white btn-sm" onclick="adminPayout('${esc(p.id)}',false)">Выплачено</button>
             <button class="btn btn-danger btn-sm" onclick="adminPayout('${esc(p.id)}',true)">Отклонить</button>`
          : `<span class="chip">${p.status === 'paid' ? 'Выплачено' : 'Отклонено'}</span>`}
      </div>
    </div>
  `).join('') || '<div style="color:var(--text-3);font-size:12.5px;">Заявок на вывод пока нет.</div>';
}

async function adminCreatePromo() {
  try {
    await api('/api/admin/promos/create', {
      method: 'POST',
      body: JSON.stringify({
        code: document.getElementById('newPromoCode').value.trim(),
        discountPercent: Number(document.getElementById('newPromoDisc').value),
        mediaOwner: document.getElementById('newPromoOwner').value.trim(),
        commissionPercent: Number(document.getElementById('newPromoComm').value)
      })
    });
    document.getElementById('newPromoCode').value = '';
    toast('Промокод создан');
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

async function adminDeletePromo(code) {
  try {
    await api('/api/admin/promos/delete', { method: 'POST', body: JSON.stringify({ code }) });
    toast('Промокод удалён');
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

async function adminPayout(id, reject) {
  try {
    await api('/api/admin/payouts/approve', { method: 'POST', body: JSON.stringify({ id, reject }) });
    toast(reject ? 'Заявка отклонена' : 'Выплата подтверждена');
    loadAdminOverview();
  } catch (e) { toast(e.message); }
}

init();
