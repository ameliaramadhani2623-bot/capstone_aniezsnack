/* =========================================================
   ANIEZ SNACK — Multi-Page Router Shim
   ---------------------------------------------------------
   app.js was originally written as a single-file hash router
   (SPA). This file turns it into a proper multi-page app:
   every "view" now lives in its own .html file, and this
   router translates the old `navigate('#/xxx')` calls and
   `href="#/xxx"` links scattered around app.js into real
   page loads (location.href = 'xxx.html').

   Include this file AFTER app.js on every page, and put
   `data-page="KEY"` on <body> (KEY = one of the keys below).
   ========================================================= */

const PAGES = {
  landing:            { file: 'index.html',            render: (app) => renderLanding(app) },
  register:           { file: 'register.html',         render: (app) => renderRegister(app) },
  login:               { file: 'login.html',            render: (app) => renderLogin(app) },
  forgot:              { file: 'forgot.html',            render: (app) => renderForgot(app) },

  home:                { file: 'home.html',              render: (app) => renderHome(app),          auth: 'user' },
  produk:              { file: 'produk.html',            render: (app) => renderProdukList(app),    auth: 'user' },
  'produk-detail':     { file: 'produk-detail.html',     render: (app, id) => renderProdukDetail(app, id), auth: 'user' },
  keranjang:           { file: 'keranjang.html',         render: (app) => renderKeranjang(app),     auth: 'user' },
  checkout:            { file: 'checkout.html',          render: (app) => renderCheckout(app),      auth: 'user' },
  pesanan:             { file: 'pesanan.html',           render: (app) => renderPesanan(app),       auth: 'user' },
  profil:              { file: 'profil.html',            render: (app) => renderProfil(app),        auth: 'user' },

  'admin-login':       { file: 'admin-login.html',       render: (app) => renderAdminLogin(app) },
  'admin-forgot':      { file: 'admin-forgot.html',      render: (app) => renderAdminForgot(app) },
  'admin-dashboard':   { file: 'admin-dashboard.html',   render: (app) => renderAdminDashboard(app),  auth: 'admin' },
  'admin-produk':      { file: 'admin-produk.html',      render: (app) => renderAdminProduk(app),     auth: 'admin' },
  'admin-kategori':    { file: 'admin-kategori.html',    render: (app) => renderAdminKategori(app),   auth: 'admin' },
  'admin-user':        { file: 'admin-user.html',        render: (app) => renderAdminUser(app),       auth: 'admin' },
  'admin-pesanan':     { file: 'admin-pesanan.html',     render: (app) => renderAdminPesanan(app),    auth: 'admin' },
  'admin-pembayaran':  { file: 'admin-pembayaran.html',  render: (app) => renderAdminPembayaran(app), auth: 'admin' },
  'admin-laporan':     { file: 'admin-laporan.html',     render: (app) => renderAdminLaporan(app),    auth: 'admin' },
  'admin-pengaturan':  { file: 'admin-pengaturan.html',  render: (app) => renderAdminPengaturan(app), auth: 'admin' },
  'admin-profil':      { file: 'admin-profil.html',      render: (app) => renderAdminProfil(app),     auth: 'admin' },
};

/* Converts an old-style hash (e.g. '#/admin/produk', '#/produk/12')
   into { key, id } used by PAGES above. */
function hashToPageKey(hash) {
  hash = (hash || '#/').replace(/^#/, '');
  const parts = hash.split('/').filter(Boolean);

  if (parts.length === 0) return { key: 'landing' };
  if (parts[0] === 'register') return { key: 'register' };
  if (parts[0] === 'login') return { key: 'login' };
  if (parts[0] === 'lupa-password') return { key: 'forgot' };
  if (parts[0] === 'home') return { key: 'home' };
  if (parts[0] === 'produk' && !parts[1]) return { key: 'produk' };
  if (parts[0] === 'produk' && parts[1]) return { key: 'produk-detail', id: parts[1] };
  if (parts[0] === 'keranjang') return { key: 'keranjang' };
  if (parts[0] === 'checkout') return { key: 'checkout' };
  if (parts[0] === 'pesanan') return { key: 'pesanan' };
  if (parts[0] === 'profil') return { key: 'profil' };

  if (parts[0] === 'admin' && parts[1] === 'login') return { key: 'admin-login' };
  if (parts[0] === 'admin' && parts[1] === 'lupa-password') return { key: 'admin-forgot' };
  if (parts[0] === 'admin' && !parts[1]) return { key: 'admin-dashboard' };
  if (parts[0] === 'admin' && parts[1] === 'produk') return { key: 'admin-produk' };
  if (parts[0] === 'admin' && parts[1] === 'kategori') return { key: 'admin-kategori' };
  if (parts[0] === 'admin' && parts[1] === 'user') return { key: 'admin-user' };
  if (parts[0] === 'admin' && parts[1] === 'pesanan') return { key: 'admin-pesanan' };
  if (parts[0] === 'admin' && parts[1] === 'pembayaran') return { key: 'admin-pembayaran' };
  if (parts[0] === 'admin' && parts[1] === 'laporan') return { key: 'admin-laporan' };
  if (parts[0] === 'admin' && parts[1] === 'pengaturan') return { key: 'admin-pengaturan' };
  if (parts[0] === 'admin' && parts[1] === 'profil') return { key: 'admin-profil' };

  return { key: 'landing' };
}

/* Overrides the original navigate('#/xxx') so it opens the matching
   real .html file instead of just changing location.hash. If we're
   already on that page, it just re-renders in place (e.g. after
   toggling dark mode) instead of doing a full page reload. */
window.navigate = function (hash) {
  const { key, id } = hashToPageKey(hash);
  const page = PAGES[key];
  if (!page) { location.href = 'index.html'; return; }

  const current = document.body.dataset.page;
  if (current === key && !id) {
    renderCurrentPage();
    window.scrollTo({ top: 0 });
    return;
  }
  location.href = id ? `${page.file}?id=${encodeURIComponent(id)}` : page.file;
};

/* Overrides the original hash-reading route() so internal calls like
   Actions.toggleAdminDark() / Actions.addToCart() (which just want to
   re-render the current view) keep working without a hash router. */
window.route = function () {
  renderCurrentPage();
};

function renderCurrentPage() {
  if (typeof closeModal === 'function') closeModal();
  if (typeof destroyCharts === 'function') destroyCharts();

  const key = document.body.dataset.page;
  const page = PAGES[key];
  const app = document.getElementById('app');
  if (!page || !app) return;

  if (page.auth === 'user' && !Session.currentUser()) { navigate('#/login'); return; }
  if (page.auth === 'admin' && !Session.currentAdmin()) { navigate('#/admin/login'); return; }

  if (key === 'produk-detail') {
    const params = new URLSearchParams(location.search);
    page.render(app, params.get('id'));
  } else {
    page.render(app);
  }
}

/* All the render-function templates in app.js still generate plain
   `<a href="#/xxx">` links (instead of real filenames) because that
   was the original SPA convention. Rather than rewriting hundreds of
   template strings, we intercept clicks on them here and hand off to
   the overridden navigate(). */
document.addEventListener('click', function (e) {
  const a = e.target.closest('a[href^="#/"]');
  if (!a) return;
  e.preventDefault();
  navigate(a.getAttribute('href'));
});

window.addEventListener('DOMContentLoaded', renderCurrentPage);
