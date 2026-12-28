const SHOP = 'Nitesh Cyber Cafe';
const db = supabase.createClient('https://akngkkvdpqbmeuhuoeej.supabase.co', 'sb_publishable_D8UQEusS7GbIo1qGjdK8SQ_682ST3mO');

// ye pages sirf admin login ke baad khulte hain
if (/passport-photo-maker-admin|passport-admin|qr-poster|repair/.test(location.pathname)) {
  const root = document.documentElement; root.style.visibility = 'hidden';
  db.rpc('is_admin').then(r => r.data === true ? root.style.visibility = '' : location.replace('index.html'), () => location.replace('index.html'));
}
