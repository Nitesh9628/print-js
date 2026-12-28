const SUPABASE_URL = 'https://akngkkvdpqbmeuhuoeej.supabase.co';
const SUPABASE_KEY = 'sb_publishable_D8UQEusS7GbIo1qGjdK8SQ_682ST3mO';

// dukaan ki setting: yahan badlein
const SHOP = 'Nitesh Cyber Cafe';
const SHOP_INFO = {
  name: SHOP,
  bw: 5,        // black & white, per page
  color: 10,    // color, per page
  upi: '',      // apni UPI ID (khali = sirf cash)
  upi_name: ''  // UPI par dikhne wala naam
};

const db = window.supabase ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const shopReady = Promise.resolve(SHOP_INFO);
