const say = t => { msg.textContent = t; msg.hidden = !t; };
const base = new URL('.', location.href).href;
async function load() {
  const r = await db.from('shops').select().order('name');
  if (r.error) return say(r.error.message);
  list.replaceChildren(...r.data.map(s => {
    const d = document.createElement('div'); d.className = 'card';
    const add = (tag, text) => { const x = document.createElement(tag); x.textContent = text; d.append(x); return x; };
    const link = base + 'index.html' + (s.slug === 'main' ? '' : '?shop=' + s.slug);
    add('h2', s.name + (s.active ? '' : ' (band)'));
    add('p', 'Customer website: ' + link);
    add('p', 'Admin panel: ' + base + 'admin.html | Login: ' + (s.email || 'aapka apna'));
    add('button', 'Dono link copy karein').onclick = () => navigator.clipboard.writeText(`${s.name}\nCustomer: ${link}\nAdmin: ${base}admin.html\nEmail: ${s.email || ''}`).then(() => say('Copy ho gaya.'));
    if (s.slug === 'main') return d;
    add('button', s.active ? 'Dukaan band karein' : 'Dukaan chalu karein').onclick = () => update(s.slug, !s.active, null);
    const p = document.createElement('input'); p.placeholder = 'Naya password'; d.append(p);
    add('button', 'Password badlein').onclick = () => update(s.slug, null, p.value);
    return d;
  }));
}
async function update(slug, active, password) {
  const r = await db.rpc('update_shop', {p_slug: slug, p_active: active, p_password: password});
  say(r.error ? r.error.message : 'Ho gaya.'); load();
}
add.onsubmit = async e => {
  e.preventDefault(); say('');
  const r = await db.rpc('create_shop', {p_slug: slug.value, p_name: sname.value.trim(), p_email: email.value, p_password: pass.value, p_upi: upi.value.trim(), p_upi_name: upiName.value.trim(), p_bw: +bw.value, p_color: +color.value});
  if (r.error) return say(r.error.code === '23505' ? 'Ye link ka naam pehle se hai.' : r.error.message);
  add.reset(); say('Dukaan ban gayi.'); load();
};
db.rpc('my_shop').then(r => { if (r.data !== 'main') return say('Pehle main admin se login karein.'); add.hidden = false; load(); });
// link ka naam apne aap sahi format mein
slug.oninput = () => slug.value = slug.value.toLowerCase().replace(/[\s_.]+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 30);
