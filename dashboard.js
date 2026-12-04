const D = window.DASH, $ = s => document.querySelector(s);
const pct = x => x == null ? "–" : (x * 100).toFixed(1) + "%", num = x => x == null ? "–" : x.toLocaleString("en");
// a missing value is shown as missing, with the reason; nothing is estimated
const miss = (c, k, txt) => c[k] == null && c.missing && c.missing[k] ? `<span class="legend" title="${esc(c.missing[k])}">n/a: ${esc(c.missing[k])}</span>` : txt;
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const COLORS = ["#1f5fbf", "#c2410c", "#15803d", "#7e22ce"];
$("#agree").onchange = e => $("#go").disabled = !e.target.checked;
$("#go").onclick = () => $("#gate").remove();
$("#niches").innerHTML = D.niches.map(n => `<div class="card"><div class="legend">${esc(n.niche)} · ${esc(n.language)}</div>
  <div class="score">${n.score == null ? '<span class="legend">' + esc(n.not_scored) + '</span>' : n.score}</div><div class="legend">demand ${pct(n.demand)} view growth · opportunity ${pct(n.opportunity)} outlier rate</div></div>`).join("");
$("#pick").innerHTML = D.niches.map((n, i) => `<option value="${i}">${esc(n.niche)} (${esc(n.language)})</option>`).join("");
function show(i) {
  const n = D.niches[i];
  $("#comp").innerHTML = `<tr><th>Channel</th><th>Subscribers <span class="tag">YouTube API</span></th>
    <th>Uploads 12m <span class="tag calc">calculated</span></th><th>Median views 12m <span class="tag calc">calculated</span></th>
    <th>Outlier rate <span class="tag calc">calculated</span></th><th>View growth 12m <span class="tag calc">calculated</span></th>
    <th>Subscriber growth 12m <span class="tag calc">calculated</span></th><th>Rank <span class="tag calc">calculated</span></th></tr>` +
    n.channels.map(c => `<tr><td>${esc(c.name)}</td><td>${c.subs == null ? '<span class="legend">hidden or missing</span>' : num(c.subs)}</td><td>${c.uploads_12m}</td><td>${num(c.median_views_12m)}</td>
    <td>${miss(c, "outlier_rate", pct(c.outlier_rate))}</td><td>${miss(c, "view_growth_12m", pct(c.view_growth_12m))}</td>
    <td>${miss(c, "sub_growth_12m", pct(c.sub_growth_12m))}</td><td>${c.rank ?? '<span class="legend">unranked</span>'}</td></tr>`).join("");
  // channels can start later (new) or have gaps: align on month, break the line where a value is missing
  const months = [...new Set(n.channels.flatMap(c => c.trend.map(t => t.month)))].sort();
  const max = Math.max(...n.channels.flatMap(c => c.trend.map(t => t.views ?? 0))) || 1, W = 860, H = 260;
  const x = m => 30 + months.indexOf(m) * W / (months.length - 1), y = v => 280 - v / max * H;
  const segs = tr => tr.reduce((a, t) => (t.views == null ? a.push([]) : a.at(-1).push(x(t.month) + "," + y(t.views)), a), [[]]).filter(s => s.length);
  $("#chart").innerHTML = `<line x1="30" y1="280" x2="890" y2="280" stroke="#d9dde5"/>` + n.channels.map((c, k) =>
    segs(c.trend).map(s => `<polyline fill="none" stroke-width="2" stroke="${COLORS[k % 4]}" points="${s.join(" ")}"/>`).join("")).join("");
  $("#keys").innerHTML = n.channels.map((c, k) => `<span style="color:${COLORS[k % 4]}">■</span> ${esc(c.name)}`).join(" &nbsp; ") +
    ` &nbsp; · ${months[0]} to ${months.at(-1)}, peak ${num(max)} views/month · gaps = missing snapshots (not interpolated)`;
}
$("#pick").onchange = e => show(+e.target.value); show(0);
$("#out").innerHTML = `<tr><th>Video</th><th>Channel</th><th>Published <span class="tag">YouTube API</span></th><th>Views <span class="tag">YouTube API</span></th>
  <th>Baseline <span class="tag calc">calculated</span></th><th>× baseline <span class="tag calc">calculated</span></th><th>Note</th></tr>` +
  D.outliers.slice(0, 15).map(o => `<tr><td>${esc(o.video)}</td><td>${esc(o.channel)}</td><td>${o.published}</td><td>${num(o.views)}</td>
  <td>${num(o.baseline)}</td><td>${o.ratio == null ? "–" : o.ratio + "×"}</td><td>${o.provisional ? "provisional (<30 days)" : ""}</td></tr>`).join("");
$("#method").innerHTML = "<ul>" + Object.entries(D.method).map(([k, v]) => `<li><strong>${esc(k)}</strong>: ${esc(v)}</li>`).join("") + "</ul>";
const c = D.check;
$("#check").textContent = `This demo dataset contains ${c.planted_found + c.planted_missed} planted breakout videos with 100+ views. ` +
  `The method flagged ${c.planted_found} of them and missed ${c.planted_missed}; it also flagged ${c.unplanted_flagged} videos that were not planted ` +
  `(most of them really reached 2x by random spread). Full 30-seed test: application/OUTLIER_TEST.md in the project.`;
