// Thread Nest — shared site behaviour: cart badge, search, category links, image fallback
(function () {
  // Cart badge on every page
  function refreshCartCount() {
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch (e) {}
    const el = document.getElementById('cart-count');
    if (el) el.textContent = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  }
  refreshCartCount();
  window.addEventListener('storage', refreshCartCount);

  // Search box -> shop page filtered by the query
  document.querySelectorAll('form[role="search"]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const q = form.querySelector('.search-input, input[type="text"], input:not([type])');
      const term = q ? q.value.trim() : '';
      window.location.href = 'shop.html' + (term ? '?q=' + encodeURIComponent(term) : '');
    });
  });

  // Home page category buttons -> shop page filtered by that category
  const catMap = {
    'home decor': 'home-decor', 'accessories': 'accessories', 'keychains': 'keychains',
    'bags': 'bags', 'cardigans': 'cardigans', 'bouquets': 'bouquets'
  };
  document.querySelectorAll('.category-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const cat = catMap[btn.textContent.trim().toLowerCase()];
      window.location.href = 'shop.html' + (cat ? '?cat=' + cat : '');
    });
  });

  // Broken / missing product photos -> neat placeholder instead of a broken icon
  const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450"><rect width="100%" height="100%" fill="#f3e9dd"/>' +
    '<text x="50%" y="52%" font-family="Georgia,serif" font-size="34" fill="#a67c52" text-anchor="middle">Thread Nest</text></svg>');
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function h() { img.removeEventListener('error', h); img.src = placeholder; });
    if (img.complete && img.naturalWidth === 0 && img.src) img.src = placeholder;
  });

  // Shop page: apply ?cat= and ?q= from the URL
  if (window.location.pathname.endsWith('shop.html')) {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    const q = (params.get('q') || '').toLowerCase();
    if (cat) {
      const btn = document.querySelector('.filter-btn[data-cat="' + cat + '"]');
      if (btn) setTimeout(function () { btn.click(); }, 0);
    }
    if (q) {
      document.querySelectorAll('.product').forEach(function (p) {
        const text = (p.querySelector('h3') ? p.querySelector('h3').textContent : '').toLowerCase();
        if (!text.includes(q)) p.style.display = 'none';
      });
      const heading = document.getElementById('top-text');
      if (heading) heading.textContent = 'Search results for "' + params.get('q') + '"';
    }
  }
})();
