// Free euchre rotation chart site: one static page per headcount (8-40), built from the kit's
// verified schedules. Each page shows the standard night on screen and links to the printable kit.
// Usage: node build.mjs [https://base.url]   -> writes ./public
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';

const BASE = (process.argv[2] || '').replace(/\/$/, '');
const KIT = '../euchre-kit/data';
const OUT = 'public';
const etsy = id => `https://www.etsy.com/listing/${id}`;
const BUNDLE = etsy('4600120185');
const EXACT = { 12: '4600121711', 16: '4600122917', 17: '4600124497', 18: '4600150158', 19: '4600127123', 20: '4600128293', 21: '4600153484', 23: '4600155254', 24: '4600132615' };
const slug = n => `euchre-rotation-chart-${n}-players`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const load = (dir, n) => { for (const r of [8, 7]) { try { return JSON.parse(readFileSync(`${KIT}/${dir}/${n}p-${r}r.json`, 'utf8')); } catch {} } throw new Error(`no ${dir} for ${n}`); };

const CSS = `*{box-sizing:border-box}body{margin:0;font:17px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1c1b19;background:#f6f3ec}
main{max-width:860px;margin:0 auto;padding:20px 16px 56px}h1{font:700 2rem/1.15 Georgia,serif;margin:.6em 0 .3em}h2{font:700 1.3rem Georgia,serif;margin:1.6em 0 .4em}
a{color:#9b2222}.lead{font-size:1.1rem}.facts{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.facts li{background:#fff;border:1px solid #ddd6c8;border-radius:8px;padding:6px 12px}
.wrap{overflow-x:auto;background:#fff;border:1px solid #ddd6c8;border-radius:10px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
th,td{padding:8px 10px;border-bottom:1px solid #ece6d9;text-align:center;white-space:nowrap}th{background:#1c1b19;color:#fff;font-weight:600}td:first-child,th:first-child{text-align:left;font-weight:700}
.vs{color:#8a8477;padding:0 4px}.out{color:#9b2222;font-weight:600}.cta{background:#fff;border:2px solid #9b2222;border-radius:12px;padding:16px 18px;margin:28px 0}
.btn{display:inline-block;background:#9b2222;color:#fff;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:8px;margin-top:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;padding:0;list-style:none}.grid a{display:block;background:#fff;border:1px solid #ddd6c8;border-radius:8px;padding:10px;text-align:center;text-decoration:none;font-weight:700}
footer{color:#6d675c;font-size:.9rem;margin-top:40px}nav{font-size:.95rem}@media print{.cta,nav,footer{display:none}body{background:#fff}}`;

const page = ({ title, desc, path, body }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${BASE ? `<link rel="canonical" href="${BASE}/${path}">` : ''}
<style>${CSS}</style></head><body><main>${body}
<footer><p>Charts are calculated by software and checked by a second, separate program. Free to use for your own euchre nights. The printable kits are sold by TheSortedSheets on Etsy.</p></footer></main></body></html>`;

const counts = []; for (let n = 8; n <= 40; n++) counts.push(n);
rmSync(OUT, { recursive: true, force: true });

for (const n of counts) {
  const s = load('schedules', n), p = load('proof', n);
  const T = s.tables, R = s.schedule.length, out = s.sitOutsPerRound;
  const head = `<tr><th>Round</th>${Array.from({ length: T }, (_, i) => `<th>Table ${i + 1}</th>`).join('')}${out ? '<th>Sits out</th>' : ''}</tr>`;
  const rows = s.schedule.map(r => `<tr><td>${r.round}</td>${r.tables.map(t => `<td>${t.teamA.join(' &amp; ')}<span class="vs">vs</span>${t.teamB.join(' &amp; ')}</td>`).join('')}${out ? `<td class="out">${r.byes.join(', ')}</td>` : ''}</tr>`).join('');
  const kit = EXACT[n] ? { url: etsy(EXACT[n]), name: `the ${n}-player printable kit` } : { url: BUNDLE, name: 'the 8 to 40 player printable bundle' };
  const sitText = out ? `${out} ${out === 1 ? 'player sits' : 'players sit'} out each round, and the sit-outs are spread evenly: nobody sits out twice before everyone has sat out once, and never two rounds in a row.` : 'Nobody sits out.';
  const body = `<nav><a href="../">All euchre rotation charts, 8 to 40 players</a></nav>
<h1>${n} Player Euchre Rotation Chart</h1>
<p class="lead">A free progressive euchre rotation for ${n} players: ${R} rounds on ${T} tables, with a new partner every round. Nobody partners the same person twice. ${sitText}</p>
<ul class="facts"><li>${n} players</li><li>${T} tables of 4</li><li>${R} rounds</li><li>Same partner: never twice</li><li>Same opponent: ${p.maxTimesSameOpponent} times at most</li>${out ? `<li>${out} sit out per round</li>` : '<li>No sit-outs</li>'}</ul>
<h2>The chart</h2>
<p>Number your players 1 to ${n} (draw numbers from a hat). Each cell shows one table: the two partners, then the pair they play against. Partners sit across from each other.</p>
<div class="wrap"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>
<div class="cta"><strong>Hosting a real night? Get the printable version.</strong>
<p>This page is the rotation only. ${esc(kit.name[0].toUpperCase() + kit.name.slice(1))} adds a tally card for every player showing their own table and partner each round, a "Where do I sit?" wall chart, numbered table tents, a host score sheet, a host guide, a scoreboard spreadsheet${n >= 16 ? ', a 12-round long night' : ''}${EXACT[n] ? ' and the charts for one fewer and one more player in case your numbers change' : ' and every other headcount from 8 to 40 in case your numbers change'}. US Letter and A4, instant download.</p>
<a class="btn" href="${kit.url}">See ${esc(kit.name)} on Etsy</a></div>
<h2>How to run a ${n} player euchre night</h2>
<ol><li>Give every player a number from 1 to ${n}.</li><li>Each round, players go to the table the chart shows and sit across from their partner.</li><li>A round is 8 hands (each player deals twice) or a 15-minute timer, your choice. Allow about 2&frac12; hours with the timer.</li><li>Each player keeps their own running total of their team's points.${out ? ' Anyone sitting out a round gets a set sit-out score for it. 5 points works well; announce it before round 1.' : ''}</li><li>After round ${R}, the highest total wins. Break ties by most loners, then most points in the final round, then a high-card draw.</li></ol>
<h2>What "checked" means</h2>
<p>A separate program re-reads this chart round by round and confirms that nobody partners the same person twice, nobody faces the same opponent more than twice, and everyone plays between ${p.roundsPlayed.min} and ${p.roundsPlayed.max} rounds. Each player meets ${p.peopleMet.min === p.peopleMet.max ? p.peopleMet.min : `${p.peopleMet.min} to ${p.peopleMet.max}`} of the other ${n - 1} players as a partner or opponent.</p>
<h2>Different number of players?</h2>
<ul class="grid">${[n - 2, n - 1, n + 1, n + 2].filter(k => k >= 8 && k <= 40).map(k => `<li><a href="../${slug(k)}/">${k} players</a></li>`).join('')}</ul>`;
  mkdirSync(`${OUT}/${slug(n)}`, { recursive: true });
  writeFileSync(`${OUT}/${slug(n)}/index.html`, page({ title: `${n} Player Euchre Rotation Chart (Free, No Repeat Partners)`, desc: `Free ${n} player progressive euchre rotation chart: ${R} rounds, ${T} tables, no repeat partners${out ? `, ${out} sitting out each round` : ''}. Checked by computer. Printable kit available.`, path: `${slug(n)}/`, body }));
}

const home = `<h1>Free Euchre Rotation Charts, 8 to 40 Players</h1>
<p class="lead">Progressive euchre rotations for every headcount from 8 to 40. A new partner every round, nobody partners the same person twice, and sit-outs are shared fairly when your numbers don't divide by four. Every chart is checked by computer.</p>
<h2>Pick your number of players</h2>
<ul class="grid">${counts.map(n => `<li><a href="${slug(n)}/">${n}</a></li>`).join('')}</ul>
<div class="cta"><strong>Never sure how many will turn up?</strong><p>The printable bundle has every headcount from 8 to 40 with player tally cards, wall charts, table tents, score sheets, a host guide and a scoreboard spreadsheet, so you can count heads at the door and pick up the right chart.</p><a class="btn" href="${BUNDLE}">See the 8 to 40 player bundle on Etsy</a></div>
<h2>How progressive euchre rotation works</h2>
<p>Tables seat four. Each round you play with a different partner against a different pair, then move to the table the chart gives you. With 9, 13, 17 or any count that leaves people over, the extras sit out a round and get a set sit-out score, and the chart rotates who sits out so it is fair. A standard night is 8 rounds (7 for 8 players) and takes about two and a half hours with a 15-minute timer per round.</p>`;
writeFileSync(`${OUT}/index.html`, page({ title: 'Free Euchre Rotation Charts for 8 to 40 Players (No Repeat Partners)', desc: 'Free progressive euchre rotation charts for every headcount from 8 to 40 players. No repeat partners, fair sit-outs, checked by computer.', path: '', body: home }));
writeFileSync(`${OUT}/.nojekyll`, '');
// Google Search Console ownership file: must stay on the site or verification lapses.
writeFileSync(`${OUT}/google20bbab70093a3470.html`, 'google-site-verification: google20bbab70093a3470.html');
if (BASE) {
  writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...counts.map(n => slug(n) + '/')].map(u => `<url><loc>${BASE}/${u}</loc></url>`).join('')}</urlset>`);
  writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
}
console.log(`built ${counts.length + 1} pages -> ${OUT}/${BASE ? '' : '  (no base URL: sitemap skipped)'}`);
