"use strict";
/* ================= Binary Search (first occurrence) =================
   s  = {steps, cmp}  penghitung langkah & perbandingan
   tr = array jejak langkah untuk visualisasi (null saat pengukuran waktu) */
function bsIterative(a, t, s, tr) {
  let low = 0, high = a.length - 1, res = -1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    s.steps++; s.cmp++;
    if (a[mid] === t) {
      res = mid;                       // kandidat; lanjut ke kiri mencari kemunculan pertama
      tr && tr.push({ low, mid, high, dir: "found" });
      high = mid - 1;
    } else {
      s.cmp++;
      const right = a[mid] < t;
      tr && tr.push({ low, mid, high, dir: right ? "right" : "left" });
      if (right) low = mid + 1; else high = mid - 1;
    }
  }
  return res;
}

function bsRecursive(a, t, low, high, s, tr, depth) {
  if (low > high) return -1;           // base case
  const mid = (low + high) >> 1;
  s.steps++; s.cmp++;
  if (a[mid] === t) {
    tr && tr.push({ low, mid, high, dir: "found", depth });
    const left = bsRecursive(a, t, low, mid - 1, s, tr, depth + 1);
    return left === -1 ? mid : left;
  }
  s.cmp++;
  const right = a[mid] < t;
  tr && tr.push({ low, mid, high, dir: right ? "right" : "left", depth });
  return right ? bsRecursive(a, t, mid + 1, high, s, tr, depth + 1)
               : bsRecursive(a, t, low, mid - 1, s, tr, depth + 1);
}

const FN = {
  iter: (a, t, s) => bsIterative(a, t, s, null),
  rec: (a, t, s) => bsRecursive(a, t, 0, a.length - 1, s, null, 0),
};
const BATCH = 2000; // jumlah pencarian per percobaan (timer browser terlalu kasar untuk 1 pencarian)

function bench(fn, a, t, K) {
  const s = { steps: 0, cmp: 0 };
  let sink = 0, total = 0;
  for (let w = 0; w < 3; w++) for (let i = 0; i < BATCH; i++) sink += fn(a, t, s); // warm-up
  for (let k = 0; k < K; k++) {
    const t0 = performance.now();
    for (let i = 0; i < BATCH; i++) sink += fn(a, t, s);
    total += (performance.now() - t0) / BATCH;
  }
  globalThis.__sink = sink;
  return total / K;                    // rata-rata ms per pencarian
}

if (typeof module !== "undefined") module.exports = { bsIterative, bsRecursive, FN };

/* ================= UI ================= */
function initUI() {
  const $ = (id) => document.getElementById(id);
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let ALL = [], view = [], tiles = [], results = {}, last = null, token = 0, chart;

  fetch("/api/destinations").then((r) => r.json()).then((d) => { ALL = d; setup(); })
    .catch(() => { $("datasetInfo").textContent = "Gagal memuat dataset. Pastikan server Flask berjalan."; });

  function setup() {
    $("datasetInfo").textContent = `${ALL.length} destinasi (tourism_with_id.csv), diurutkan berdasarkan Rating ascending.`;
    const cnt = {}; ALL.forEach((d) => (cnt[d.rating] = (cnt[d.rating] || 0) + 1));
    $("rating").innerHTML = Object.keys(cnt).map(Number).sort((x, y) => x - y)
      .map((r) => `<option value="${r}"${r === 4.5 ? " selected" : ""}>${r} (${cnt[r]} destinasi)</option>`).join("");
    $("size").max = ALL.length;
    chart = new Chart($("chart"), {
      type: "line",
      data: { datasets: [
        {
          label: "Iterative (Average)",
          data: [],
          borderColor: "#d96f9d",
          backgroundColor: "#d96f9d",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#d96f9d",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 3,
          tension: 0.25,
        },
        {
          label: "Recursive (Average)",
          data: [],
          borderColor: "#8b6680",
          backgroundColor: "#8b6680",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#8b6680",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 3,
          tension: 0.25,
        },
      ] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: "#765568",
              usePointStyle: true,
              pointStyle: "circle",
              boxWidth: 8,
              padding: 22,
              font: { family: "Segoe UI, system-ui, sans-serif", size: 12, weight: "600" },
            },
          },
          tooltip: {
            backgroundColor: "#4c3041",
            titleColor: "#ffffff",
            bodyColor: "#fff1f6",
            padding: 12,
            cornerRadius: 9,
            displayColors: true,
          },
        },
        scales: {
          x: {
            type: "linear",
            title: {
              display: true,
              text: "Ukuran Data (jumlah elemen)",
              color: "#765568",
              font: { weight: "600" },
            },
            ticks: { color: "#8d7181", padding: 8 },
            grid: { color: "#f3e5eb", drawBorder: false },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Rata-rata Waktu Eksekusi (ms)",
              color: "#765568",
              font: { weight: "600" },
            },
            ticks: { color: "#8d7181", padding: 8 },
            grid: { color: "#f3e5eb", drawBorder: false },
          },
        },
      },
    });
    $("btnStart").onclick = visualize;
    $("btnIter").onclick = () => { const i = inputs(); runBench("iter", i.size, i.K, i.target); render(); };
    $("btnRec").onclick = () => { const i = inputs(); runBench("rec", i.size, i.K, i.target); render(); };
    $("btnAll").onclick = () => {
      const i = inputs();
      [10, 25, 50, 100, 200, 300, ALL.length].filter((n) => n <= ALL.length).forEach((n, j) => {
        (j % 2 ? ["rec", "iter"] : ["iter", "rec"]).forEach((k) => runBench(k, n, i.K, i.target)); // urutan bergantian
      });
      render();
    };
    $("btnReset").onclick = () => { results = {}; last = null; render(); };
    $("size").oninput = () => { token++; busy(false); idle(); };
    idle(); render();
  }

  function subset(n) {                 // sampel merata dari data terurut (tetap terurut)
    if (n >= ALL.length) return ALL;
    return Array.from({ length: n }, (_, i) => ALL[Math.round((i * (ALL.length - 1)) / (n - 1))]);
  }
  function inputs() {
    const size = Math.min(ALL.length, Math.max(2, parseInt($("size").value) || 25));
    const K = Math.min(1000, Math.max(1, parseInt($("k").value) || 20));
    $("size").value = size; $("k").value = K;
    return { size, K, target: parseFloat($("rating").value) };
  }
  function idle() {
    view = subset(inputs().size);
    const n = view.length;
    $("tiles").dataset.s = n > 200 ? "s" : n > 100 ? "m" : "l";
    $("tiles").innerHTML = view.map((d, i) => `<div class="tile idle" title="[${i}] ${esc(d.name)} (${d.rating})"><small>${i}</small>${d.rating.toFixed(1)}</div>`).join("");
    tiles = [...$("tiles").children];
    ["vLow", "vMid", "vHigh"].forEach((id) => ($(id).textContent = "–"));
    $("stepText").textContent = "Tekan Start Visualization untuk melihat langkah pencarian."; $("result").innerHTML = "";
  }
  const paint = (f) => tiles.forEach((el, i) => (el.className = "tile " + f(i)));
  const busy = (b) => { $("btnStart").disabled = b; };

  async function visualize() {
    const my = ++token, { target } = inputs();
    idle(); busy(true);
    const a = view.map((d) => d.rating), tr = [], s = { steps: 0, cmp: 0 }, algo = $("vizAlgo").value;
    const idx = algo === "iter" ? bsIterative(a, target, s, tr) : bsRecursive(a, target, 0, a.length - 1, s, tr, 0);
    const same = idx === (algo === "iter" ? FN.rec : FN.iter)(a, target, { steps: 0, cmp: 0 });
    let best = -1;
    for (let i = 0; i < tr.length; i++) {
      if (my !== token) return;
      const t = tr[i];
      if (t.dir === "found" && (best < 0 || t.mid < best)) best = t.mid;
      paint((j) => j === best ? "found" : j < t.low || j > t.high ? "out" : j === t.mid ? "mid" : "in");
      tiles[t.mid].scrollIntoView({ block: "nearest", inline: "nearest" });
      $("vLow").textContent = t.low; $("vMid").textContent = t.mid; $("vHigh").textContent = t.high;
      const v = a[t.mid];
      const move = t.dir === "found" ? `= ${target}: simpan indeks ${t.mid}, lanjut ke kiri untuk kemunculan pertama (High = ${t.mid - 1}).`
        : t.dir === "right" ? `< ${target}: cari ke kanan (Low = ${t.mid + 1}).` : `> ${target}: cari ke kiri (High = ${t.mid - 1}).`;
      $("stepText").textContent = `Langkah ${i + 1}${t.depth !== undefined ? ` (kedalaman rekursi ${t.depth})` : ""}: Low=${t.low}, Mid=${t.mid}, High=${t.high}, nilai Mid = ${v} ${move}`;
      await sleep(700);
    }
    if (my !== token) return;
    busy(false);
    if (idx < 0) {
      paint(() => "out");
      $("stepText").textContent = `Selesai setelah ${s.steps} langkah: area pencarian habis.`;
      $("result").innerHTML = `<b>Rating ${target} tidak ditemukan</b> pada ${a.length} data ini. Naikkan Input Size untuk mencari di lebih banyak data.`;
      return;
    }
    let end = idx; while (end + 1 < a.length && a[end + 1] === target) end++;
    paint((j) => (j >= idx && j <= end ? "found" : "out"));
    $("stepText").textContent = `Selesai: ${s.steps} langkah, ${s.cmp} perbandingan.`;
    $("result").innerHTML = `<b>Ditemukan:</b> rating ${target} pertama di indeks ${idx} (${esc(view[idx].name)}), total ${end - idx + 1} destinasi.
      ${same ? "Iterative dan Recursive memberi indeks yang sama." : "PERINGATAN: hasil kedua versi berbeda!"}
      <ul>${view.slice(idx, end + 1).map((d) => `<li>${esc(d.name)} – ${esc(d.city)}, ${esc(d.category)} – rating ${d.rating}</li>`).join("")}</ul>`;
  }

  function runBench(kind, size, K, target) {
    const a = subset(size).map((d) => d.rating);
    const avg = bench(FN[kind], a, target, K);
    const s = { steps: 0, cmp: 0 }, idx = FN[kind](a, target, s);
    const ok = idx === a.indexOf(target) && FN.iter(a, target, { steps: 0, cmp: 0 }) === FN.rec(a, target, { steps: 0, cmp: 0 });
    last = (results[size] ||= {})[kind] = { avg, K, target, n: a.length, steps: s.steps, cmp: s.cmp, idx, ok, kind };
  }

  function render() {
    const sizes = Object.keys(results).map(Number).sort((x, y) => x - y);
    const pts = (k) => sizes.filter((n) => results[n][k]).map((n) => ({ x: n, y: results[n][k].avg }));
    chart.data.datasets[0].data = pts("iter"); chart.data.datasets[1].data = pts("rec"); chart.update();
    const f = (n, k) => (results[n][k] ? results[n][k].avg.toFixed(5) : "–");
    $("recBody").innerHTML = sizes.length ? sizes.map((n) => `<tr><td>${n}</td><td>${f(n, "iter")}</td><td>${f(n, "rec")}</td></tr>`).join("")
      : `<tr><td colspan="3" class="muted">Belum ada data. Jalankan Run Iterative / Run Recursive.</td></tr>`;
    $("recTitle").textContent = "Rekap Rata-rata Waktu Eksekusi" + (last ? ` (K = ${last.K})` : "");
    $("recInfo").textContent = last ? `${last.kind === "iter" ? "Iterative" : "Recursive"} | Input Size: ${last.n}, K: ${last.K}, Rating: ${last.target}, ` +
      `Steps: ${last.steps}, Comparisons: ${last.cmp}, Avg Time: ${last.avg.toFixed(5)} ms | Hasil: ${last.idx < 0 ? "tidak ditemukan" : "indeks " + last.idx} | ${last.ok ? "Valid (sama dengan linear scan & versi lain)" : "TIDAK KONSISTEN"}` : "";
    const both = sizes.filter((n) => results[n].iter && results[n].rec);
    if (!both.length) return;
    let it = 0, rc = 0;
    both.forEach((n) => { const d = results[n].iter.avg - results[n].rec.avg; if (d < 0) it++; else if (d > 0) rc++; });
    const b = results[both[both.length - 1]];
    $("analysis").textContent = `Dari ${both.length} ukuran data yang diuji di kedua versi, Iterative lebih cepat pada ${it} ukuran dan Recursive pada ${rc} ukuran. ` +
      `Pada ${both[both.length - 1]} data: Iterative ${b.iter.avg.toFixed(5)} ms (${b.iter.steps} langkah), Recursive ${b.rec.avg.toFixed(5)} ms (${b.rec.steps} langkah). ` +
      `Selisihnya sangat kecil dan dapat dipengaruhi resolusi timer serta optimasi JIT, jadi hasilnya bisa berubah antar pengujian; ini adalah hasil ukur apa adanya.`;
  }
}
if (typeof document !== "undefined") window.addEventListener("DOMContentLoaded", initUI);
