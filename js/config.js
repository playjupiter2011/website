// The only file to edit when the shop goes live. Everything else reads from here.
window.SITE = {
  // Paste the Stripe Payment Link here (Stripe dashboard → Payment Links → Create → $5.00 → copy the https://buy.stripe.com/... link).
  // While it is empty the buy buttons say COMING SOON and do nothing.
  stripeLink: 'https://buy.stripe.com/00w5kD0am9Owaw0gD73wQ00',

  // Price shown on the page.
  price: '$5',

  // Launch date shown on the page and used by the countdown. Leave '' to show only COMING SOON.
  // Format: '2026-12-05T18:00:00' (your local time).
  // Empty since 2026-12-12: the game is out, the buttons say BUY NOW (a date in the future would make them PRE-ORDER).
  launch: '',

  // Not used by the site: the download is never shown on a page. Every buyer gets the download link by email.
  // Leave both empty.
  downloadUrl: '',
  downloadSize: '',

  // The trailer: a path like 'media/trailer.mp4'. Leave '' to show the "feed incoming" screen instead.
  trailer: 'media/trailer.mp4',

  // Social links. Leave '' to hide one.
  tiktok: '',

  // Where buyers write for help or a refund.
  contact: 'jupiter2011.co@gmail.com'
};
