const SUPABASE_URL = 'https://qqlnczznrtowwyiazhid.supabase.co';
const SUPABASE_KEY = 'sb_publishable_k30TmTFNw3FNbwdmPKTG6Q_QNBVfIfQ';

// kaunsi dukaan: link ke ?shop= se (bina iske main dukaan)
const SHOP_SLUG = new URLSearchParams(location.search).get('shop') || sessionStorage.getItem('shop') || 'main';
sessionStorage.setItem('shop', SHOP_SLUG);
const isAdminPage = /admin|super|qr-poster|repair/.test(location.pathname);
let SHOP = (SHOP_SLUG === 'main' && 'Nitesh Cyber Cafe') || localStorage.getItem('name-' + SHOP_SLUG) || 'Cyber Cafe';

const db = window.supabase ? supabase.createClient(https://qqlnczznrtowwyiazhid.supabase.co, sb_publishable_k30TmTFNw3FNbwdmPKTG6Q_QNBVfIfQ) : null;
let myShop = null; // login kiye hue admin ki dukaan

if (db) {
  const rpc = db.rpc.bind(db), from = db.storage.from.bind(db.storage);
  db.rpc = (name, args) => name === 'create_job' ? rpc(name, {...args, p_shop: SHOP_SLUG, p_path: SHOP_SLUG + '/' + args.p_path}) : rpc(name, args);
  db.storage.from = bucket => {
    const s = from(bucket);
    return {
      upload: (path, file, o) => s.upload(SHOP_SLUG + '/' + path, file, o),
      download: path => s.download(path),
      remove: paths => s.remove(paths),
      // apni dukaan ki files, poore path ke saath
      list: async (folder, o) => {
        const me = (await rpc('my_shop')).data;
        if (!me) return {data: [], error: null};
        const r = await s.list(me, o);
        return {data: (r.data || []).map(x => ({...x, name: me + '/' + x.name})), error: r.error};
      }
    };
  };
}

// customer pages: dukaan ka naam, UPI aur rate
const shopReady = isAdminPage ? Promise.resolve(null) : fetch(https://qqlnczznrtowwyiazhid.supabase.co + '/rest/v1/rpc/shop_info', {
  method: 'POST', headers: {apikey: sb_publishable_k30TmTFNw3FNbwdmPKTG6Q_QNBVfIfQ, 'Content-Type': 'application/json'}, body: JSON.stringify({p_slug: SHOP_SLUG})
}).then(r => r.ok ? r.json() : undefined).catch(() => undefined);

addEventListener('DOMContentLoaded', async () => {
  if (isAdminPage) return;
  // har andar wale link mein dukaan bani rahe
  if (SHOP_SLUG !== 'main') document.querySelectorAll('a[href$=".html"]').forEach(a => a.href = a.getAttribute('href') + '?shop=' + SHOP_SLUG);
  const info = await shopReady;
  if (info === null) document.body.innerHTML = '<h2 style="text-align:center;padding:40px">यह दुकान अभी बंद है या link गलत है।</h2>';
  if (!info) return;
  SHOP = info.name;
  localStorage.setItem('name-' + SHOP_SLUG, SHOP);
  const title = document.getElementById('shop');
  if (title && title.tagName !== 'INPUT') title.textContent = SHOP;
});
