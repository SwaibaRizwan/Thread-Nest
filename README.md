# Thread Nest — working website

Your original frontend, plus a small backend so orders and messages actually reach you.

## Run it on your computer
1. Install Node.js (free, from nodejs.org) if you don't have it.
2. In this folder, run:  `node server.js`
3. Open http://localhost:3000 in your browser.

Important: open the site through that address, not by double-clicking the HTML files —
the order and contact forms talk to the server.

## See your orders and messages
- Open http://localhost:3000/admin.html
- Admin code: `threadnest-admin` — CHANGE IT before going live by setting the
  ADMIN_CODE environment variable, e.g. `ADMIN_CODE=my-secret-code node server.js`
- Orders and messages are stored in `data/db.json` in this folder. Back that file up.

## Put it online
Any Node host works (e.g. Render.com free tier, Railway, or a VPS):
1. Push this folder to GitHub.
2. On Render: New → Web Service → connect the repo → Start command: `node server.js`
3. Set the environment variable ADMIN_CODE to your own secret code.
Note: on free hosts the disk can reset, which clears data/db.json. For a busy shop,
ask me to move orders to a hosted database (e.g. Supabase) — it's a small upgrade.

## What's working now
- Shop with category filters, plus search (top bar) and home-page category buttons
- Cart that saves between pages, with quantities, remove, and correct totals
- Checkout that validates the form and SENDS the order to you (Cash on Delivery / Bank Transfer)
- Confirmation page with a real, stable order number (e.g. TN-1001)
- Contact form that actually delivers messages to your admin page
- Missing product photos show a Thread Nest placeholder instead of a broken icon

## Still needed from you
- Your `public/` images folder — it wasn't in the upload, so product photos are
  placeholders until you add that folder next to these files.
- Real card / JazzCash / EasyPaisa payments need a payment provider account;
  right now the site takes Cash on Delivery and Bank Transfer, like your original.
