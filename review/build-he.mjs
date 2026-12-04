// Builds review/he.html — the Hebrew copy next to the English source, for the product owner's review.
// Run from the repo root:  node review/build-he.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const between = (start, end) => {
  const i = src.indexOf(start); if (i < 0) throw new Error('missing ' + start);
  const j = src.indexOf(end, i); return src.slice(i, j + end.length);
};
const HE = new Function(between('const HE = {', '\n};') + '\nreturn HE;')();
const rules = between('const HE_RULES = [', '\n];');
const safety = (src.match(/const SAFETY_RE_HE = \/\((.*?)\)\/;/) || [])[1] || '';
const route = between('const TEXT_MAP_HE = {', '\n};');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const row = (en, he) => `<tr><td class="he" dir="rtl">${esc(he)}</td><td class="en" dir="ltr">${esc(en)}</td></tr>`;

// group by the section comments in the dictionary, in source order
const sections = [];
let cur = null;
for (const line of between('const HE = {', '\n};').split('\n')) {
  const h = line.match(/^\s*\/\*\s*(.*?)\s*\*\/\s*$/);
  if (h) { cur = { title: h[1], keys: [] }; sections.push(cur); continue; }
  for (const m of line.matchAll(/'((?:[^'\\]|\\.)*)'\s*:\s*'/g)) if (cur && m[1] in HE) cur.keys.push(m[1]);
}
const ruleRows = rules.split('\n').slice(1).filter(l => l.trim().startsWith('[/'))
  .map(l => { const m = l.match(/^\s*\[\/(.*?)\/,\s*m => (.*)\],?$/); return m ? row(m[1], m[2].replace(/T\(m\[\d\]\)/g, '…').replace(/\s*\+\s*m\[\d\]\s*\+\s*/g, ' N ').replace(/['()]/g, '').trim()) : ''; }).join('');

const n = Object.keys(HE).length;
const html = `<!doctype html>
<html lang="he" dir="rtl"><meta charset="utf-8">
<title>Anchor — גרסה עברית לבדיקה</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body{font-family:-apple-system,"Segoe UI",system-ui,sans-serif;max-width:980px;margin:0 auto;padding:24px 18px 80px;color:#22302A;background:#F4F5F0;line-height:1.5}
  h1{font-size:26px;margin:0 0 6px} h2{font-size:18px;margin:34px 0 8px;color:#2F6B54;border-bottom:1.5px solid #2F6B54;padding-bottom:3px}
  .note{background:#E9EEE5;border-radius:12px;padding:12px 14px;margin:10px 0;font-size:15px}
  table{border-collapse:collapse;width:100%;font-size:15px;background:#fff;border-radius:12px;overflow:hidden}
  td{border-bottom:1px solid #D8DFD4;padding:8px 12px;vertical-align:top;width:50%}
  td.en{color:#5C6B62;text-align:left} td.he{text-align:right}
  code{font-family:Menlo,monospace;font-size:13px;direction:ltr;unicode-bidi:isolate;background:#E9EEE5;padding:1px 5px;border-radius:5px}
  ul{padding-inline-start:22px}
</style>
<h1>Anchor — הגרסה העברית, לבדיקה שלך</h1>
<p class="note">זו <strong>טיוטת תרגום</strong> של כל הטקסט באפליקציה, מול המקור באנגלית (${n} מחרוזות). האנגלית נשארת המקור; העברית מוצגת מעליה בלבד, והמנוע, הלמידה והסולמות ממשיכים לעבוד על האנגלית. כל שינוי שתרצי — כותבים כאן בעברית, ואני מעדכן.</p>
<div class="note"><strong>בחירות שכדאי לאשר או לשנות:</strong>
<ul>
<li><strong>מגדר:</strong> הניסוח נייטרלי ככל האפשר — עבר בגוף שני (״עשית״), שמות פועל (״להמשיך״), עתיד בגוף ראשון (״לא אדע מה להגיד״) — במקום ״את/ה״. בכמה מקומות זה שינה קצת את הנוסח (למשל ״אני מוזר/ה״ → ״משהו בי מוזר״).</li>
<li><strong>השם:</strong> נשאר Anchor גם בעברית. אפשרות: ״עוגן״.</li>
<li><strong>בטיחות:</strong> מסך הבטיחות עדיין מפנה ל-988 ו-911 (ארה״ב). אם הגרסה העברית מיועדת גם לישראל — ער״ן 1201 / 101? זה חלק מ-Safety Flow שלך.</li>
<li><strong>מילות הפעלה לבטיחות בעברית</strong> (טיוטה, אותו היקף כמו באנגלית): <code>${esc(safety)}</code></li>
</ul></div>

${sections.map(s => `<h2>${esc(s.title)}</h2><table>${s.keys.map(k => row(k, HE[k])).join('')}</table>`).join('\n')}

<h2>משפטים עם מספרים</h2>
<table>${ruleRows}</table>

<h2>ניתוב טקסט חופשי (״משהו אחר״) — מילות מפתח בעברית</h2>
<p class="note">כשמשתמש כותב בעברית במה מדובר, המילים האלה בוחרות את המצב. לא תוכן טיפולי — רק ניתוב.</p>
<pre dir="ltr" style="background:#fff;padding:12px;border-radius:12px;overflow:auto;font-size:12px">${esc(route)}</pre>
</html>`;
writeFileSync(new URL('./he.html', import.meta.url), html);
console.log('review/he.html written —', n, 'strings,', sections.length, 'sections');
