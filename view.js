// admin panel se khuli file poore tab mein
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const $id = x => document.getElementById(x);
let job, zoom = 1;
const size = () => $id('pagebox').querySelectorAll('canvas').forEach(c => c.style.width = Math.min(900, $id('pagebox').clientWidth - 32) * zoom + 'px');
async function draw(scale, each) {
  const doc = await pdfjsLib.getDocument({data: job.bytes.slice(), isEvalSupported: false}).promise;
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), v = page.getViewport({scale}), c = document.createElement('canvas');
    c.width = v.width; c.height = v.height;
    await page.render({canvasContext: c.getContext('2d'), viewport: v, intent: scale > 2 ? 'print' : 'display'}).promise;
    each(c);
  }
  await doc.destroy();
}
$id('minus').onclick = () => { zoom = Math.max(.5, zoom - .25); size(); };
$id('plus').onclick = () => { zoom = Math.min(3, zoom + .25); size(); };
$id('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
$id('close').onclick = () => { window.close(); location.href = 'admin.html'; };
addEventListener('resize', size);
$id('pr').onclick = async () => {
  $id('pr').disabled = true;
  const imgs = [], sheet = $id('sheet');
  await draw(/^(ID-card|Document)/.test(job.name) ? 4 : 2.5, c => imgs.push(c.toDataURL('image/jpeg', .92)));
  sheet.replaceChildren();
  for (let k = 0; k < job.copies; k++) for (const s of imgs) { const im = new Image(); im.src = s; sheet.append(im); }
  await Promise.all([...sheet.children].map(im => im.decode()));
  $id('pr').disabled = false; window.print();
};
$id('dl').onclick = async () => {
  const out = await PDFLib.PDFDocument.create(), src = await PDFLib.PDFDocument.load(job.bytes.slice());
  for (let k = 0; k < job.copies; k++) (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([await out.save()], {type: 'application/pdf'}));
  a.download = `print-${job.otp}.pdf`; document.body.append(a); a.click(); a.remove();
};
(async () => {
  try {
    const d = await window.opener.viewData(new URLSearchParams(location.search).get('otp'));
    job = {...d, bytes: new Uint8Array(d.bytes)};
    $id('name').textContent = `OTP ${job.otp} | ${job.name}`;
    document.title = 'OTP ' + job.otp;
    await draw(2, c => { $id('pagebox').append(c); size(); });
    $id('pr').disabled = $id('dl').disabled = false;
  } catch (e) { $id('name').textContent = 'File nahi khuli. Admin panel se "View" dobara dabayein.'; }
})();
