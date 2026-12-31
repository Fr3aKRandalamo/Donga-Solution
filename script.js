const WHATSAPP = '27837462045'; // international format, no + or spaces
const PRODUCTS = [
  ['vip-toilet','VIP mobile toilet','High-end, spotless comfort for weddings and special guests.'],
  ['plastic-toilet','Plastic portable toilet','Hard-wearing units for festivals, funerals and building sites.'],
  ['mobile-kitchen','Mobile kitchen','A working kitchen wherever you are catering.'],
  ['mobile-freezer','Mobile freezer','Keeps food and drinks cold through long events.']];
const SECTORS = [['Events and festivals','Toilets, kitchens and cold storage for big crowds.'],['Weddings','VIP facilities your guests will be comfortable using.'],['Funerals','Dependable toilets, cooking and cold storage at home or at the venue.'],['Corporate buildings','Temporary facilities for functions and maintenance.'],['Construction sites','Durable toilets for your workforce.']];
// Reviews you have approved go here so every visitor sees them: {name:'', stars:5, text:''}
const APPROVED = [];
const $ = s => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sendWhatsApp = text => location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800) };
const data = f => Object.fromEntries(new FormData(f));

$('#products').innerHTML = PRODUCTS.map(([id,n,d]) => `<article class="card product reveal"><img src="images/${id}.png" alt="Illustration: ${n}"><div><h3>${n}</h3><p>${d}</p><button class="btn" data-add="${id}">Add to cart</button></div></article>`).join('');
$('#sectorList').innerHTML = SECTORS.map(([n,d]) => `<article class="card reveal"><h3>${n}</h3><p>${d}</p></article>`).join('');

let cart = load('donga-cart', {});
function drawCart() {
  const rows = PRODUCTS.filter(p => cart[p[0]] > 0);
  $('#items').innerHTML = rows.map(([id,n]) => `<li><span>${n}</span><span><button data-qty="${id}" data-d="-1" aria-label="One less">−</button> ${+cart[id]} <button data-qty="${id}" data-d="1" aria-label="One more">+</button></span></li>`).join('') || '<li>Your cart is empty. Add a hire option first.</li>';
  $('#count').textContent = rows.reduce((t, p) => t + +cart[p[0]], 0);
  save('donga-cart', cart);
}
addEventListener('click', e => {
  const { add, qty, d } = e.target.dataset;
  if (add) { cart[add] = (+cart[add] || 0) + 1; drawCart(); toast('Added to cart'); const c = $('#count'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop') }
  if (qty) { cart[qty] = Math.max(0, cart[qty] + +d); drawCart() }
});
$('#openCart').onclick = () => $('#cart').showModal();
$('#closeCart').onclick = () => $('#cart').close();

$('#checkout').onsubmit = e => {
  e.preventDefault();
  const lines = PRODUCTS.filter(p => cart[p[0]] > 0).map(p => `- ${cart[p[0]]} x ${p[1]}`);
  if (!lines.length) return $('#items').scrollIntoView(), alert('Please add at least one item to your cart.');
  const f = data(e.target);
  sendWhatsApp(`Hello Donga Sanitation, I would like a quote.\n\n${lines.join('\n')}\n\nName: ${f.name}\nEvent location: ${f.location}\nType: ${f.type}\nStart date: ${f.date}\nDays: ${f.days}${f.notes ? '\nNotes: ' + f.notes : ''}`);
};
$('#enquiry').onsubmit = e => {
  e.preventDefault();
  const f = data(e.target);
  sendWhatsApp(`Hello Donga Sanitation, my name is ${f.name}.\n\n${f.message}`);
};

let mine = load('donga-reviews', []);
const drawReviews = () => $('#reviewList').innerHTML = [...APPROVED, ...mine].map(r => `<article class="card"><p>${'★'.repeat(+r.stars)}</p><p>${esc(r.text)}</p><h3>${esc(r.name)}</h3></article>`).join('') || '<p>No reviews yet. Be the first to share your experience.</p>';
$('#reviewForm').onsubmit = e => {
  e.preventDefault();
  const r = data(e.target);
  mine.push(r); save('donga-reviews', mine); drawReviews(); e.target.reset();
  if (confirm('Review added. Also send it to Donga Sanitation on WhatsApp so it can be published?'))
    sendWhatsApp(`New review from ${r.name} (${r.stars}/5):\n${r.text}`);
};

drawCart(); drawReviews();
const seen = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && x.target.classList.add('in')), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => seen.observe(el));
const tone = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && (document.body.dataset.tone = x.target.dataset.tone)), { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('[data-tone]:not(body)').forEach(el => tone.observe(el));
addEventListener('scroll', () => document.documentElement.style.setProperty('--y', scrollY), { passive: true });
