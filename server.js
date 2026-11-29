// Thread Nest — working website server (no external packages needed, just Node.js)
// Run:  node server.js        then open http://localhost:3000
// Admin: http://localhost:3000/admin.html   (code: set ADMIN_CODE env var, default below)

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ADMIN_CODE = process.env.ADMIN_CODE || 'threadnest-admin'; // CHANGE THIS before going live
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { orders: [], messages: [], nextOrder: 1001 }; }
}
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml',
  '.ico':'image/x-icon', '.json':'application/json' };

function sendJSON(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  // ---------- API ----------
  if (url.pathname === '/api/orders' && req.method === 'POST') {
    try {
      const b = await readBody(req);
      const name = clean(b.name, 100), email = clean(b.email, 150), phone = clean(b.phone, 30),
            address = clean(b.address, 300), city = clean(b.city, 60), postal = clean(b.postal, 20),
            payment = ['cod','bank'].includes(b.payment) ? b.payment : 'cod';
      const products = Array.isArray(b.products) ? b.products : [];
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !phone || !address || !city)
        return sendJSON(res, 400, { error: 'Please fill in name, a valid email, phone, address and city.' });
      if (!products.length) return sendJSON(res, 400, { error: 'Your cart is empty.' });

      const items = products.map(p => ({
        name: clean(p.name, 120),
        price: Math.max(0, parseInt(p.price) || 0),
        quantity: Math.min(99, Math.max(1, parseInt(p.quantity) || 1)),
        image: clean(p.image, 300)
      }));
      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const shipping = subtotal > 0 ? 200 : 0; // matches the site's flat Rs. 200 shipping

      const db = loadDB();
      const order = {
        id: 'TN-' + db.nextOrder++, name, email, phone, address, city, postal, payment,
        products: items, subtotal, shipping, total: subtotal + shipping,
        status: 'New', createdAt: new Date().toISOString()
      };
      db.orders.push(order); saveDB(db);
      return sendJSON(res, 201, { ok: true, order });
    } catch { return sendJSON(res, 400, { error: 'Could not read your order. Please try again.' }); }
  }

  if (url.pathname === '/api/contact' && req.method === 'POST') {
    try {
      const b = await readBody(req);
      const name = clean(b.name, 100), email = clean(b.email, 150),
            subject = clean(b.subject, 150), message = clean(b.message, 2000);
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message)
        return sendJSON(res, 400, { error: 'Please fill in your name, a valid email and a message.' });
      const db = loadDB();
      db.messages.push({ name, email, subject, message, createdAt: new Date().toISOString() });
      saveDB(db);
      return sendJSON(res, 201, { ok: true });
    } catch { return sendJSON(res, 400, { error: 'Could not send your message. Please try again.' }); }
  }

  if ((url.pathname === '/api/orders' || url.pathname === '/api/messages') && req.method === 'GET') {
    if (url.searchParams.get('key') !== ADMIN_CODE) return sendJSON(res, 401, { error: 'Wrong admin code.' });
    const db = loadDB();
    return sendJSON(res, 200, url.pathname === '/api/orders' ? { orders: db.orders.slice().reverse() } : { messages: db.messages.slice().reverse() });
  }

  // ---------- Static files ----------
  let filePath = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  filePath = path.join(ROOT, filePath);
  if (!filePath.startsWith(ROOT) || filePath.startsWith(DATA_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(filePath, (err, data) => {
    if (err && url.pathname.startsWith('/public/')) {
      // Photos were uploaded to the repo root instead of inside public/ — serve them from there
      const alt = path.join(ROOT, decodeURIComponent(url.pathname.slice('/public/'.length)));
      return fs.readFile(alt, (err2, data2) => {
        if (err2) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<h1>Page not found</h1><p><a href="/">Go home</a></p>'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(alt).toLowerCase()] || 'application/octet-stream' });
        res.end(data2);
      });
    }
    if (err) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<h1>Page not found</h1><p><a href="/">Go home</a></p>'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`Thread Nest is running at http://localhost:${PORT}  (admin code: ${ADMIN_CODE === 'threadnest-admin' ? 'threadnest-admin — change it with ADMIN_CODE before going live' : 'set via ADMIN_CODE'})`));
