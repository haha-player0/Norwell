// Sessions 24–25. Work with small positive integer instances only.
function sumSteps(values, target, epsilon) {
  const steps = []
  let list = [0]
  const delta = epsilon / (2 * values.length)
  for (const x of values) {
    const shifted = list.map(y => y + x)
    const merged = [...new Set([...list, ...shifted])].sort((a,b) => a-b)
    const kept = [], removed = []
    for (const y of merged) {
      const last = kept.at(-1)
      if (y > target) removed.push({y, over:true})
      else if (last === undefined || y > last * (1 + delta)) kept.push(y)
      else removed.push({y, last})
    }
    steps.push({x,list,shifted,merged,kept,removed,delta})
    list = kept
  }
  return steps
}

const approxTabs = {Subset:'Subset Sum', Analysis:'Error & ratio', Scaling:'Knapsack', Graph:'Vertex Cover & TSP', Practice:'Practice'}
function sumDiagram(step, epsilon, small) {
  const input = small ? [1,4,5] : [104,102,201,101]
  const target = small ? 10 : 308
  const steps = sumSteps(input,target,epsilon)
  const {x,list,shifted,merged,kept,removed,delta} = steps[step]
  const chips = (a,mark=false) => a.map(y=>{
    const cut = mark && removed.find(r=>r.y===y)
    return cut ? `<del class="${cut.over?'over':''}">${y}</del>` : `<b>${y}</b>`
  }).join(' ')
  const row = (name,data,mark) => `<div class="sum-row"><strong>${name}</strong><div>${chips(data,mark)}</div></div>`
  const result = steps.at(-1).kept.at(-1)
  const opt = sumSteps(input,target,0).at(-1).kept.at(-1)
  return `<div class="panel">
    <span class="eyebrow">STEP ${step+1} / ${input.length} · x = ${x} · t = ${target}</span>
    <p>S = ⟨${input.join(', ')}⟩</p>
    ${row('Skip · L'+String.fromCharCode(8320+step),list)}
    ${row('Take · +'+x,shifted)}
    ${row('Merge',merged,true)}
    ${row('Keep · L'+String.fromCharCode(8321+step),kept)}
    <p>${removed.map(r=>r.over ? `${r.y} &gt; ${target}, melewati target.` : `${r.y} ≤ ${r.last} × ${+(1+delta).toFixed(5)} = ${+(r.last*(1+delta)).toFixed(5)}, jadi cukup simpan ${r.last}.`).join('<br>') || 'Semua jumlah unik masih lolos.'}</p>
    <div class="actions"><button id="sumPrev" ${step===0?'disabled':''}>← Back</button><button class="primary" id="sumNext" ${step===input.length-1?'disabled':''}>Next →</button></div>
    </div><h3>Final result · ${input.length} steps</h3>
    ${[['OPT',opt],['ALG',result]].map(([k,v])=>`<div class="sum-bar">${k} <meter min="0" max="${target}" value="${v}"></meter> ${v}</div>`).join('')}
    <p>ALG mencapai <b>${(100*result/opt).toFixed(2)}%</b> dari optimum. Rasio OPT / ALG = ${(opt/result).toFixed(4)}.</p>`
}

function renderApprox(tab) {
  if (!Object.hasOwn(approxTabs,tab)) tab='Subset'
  const pages = {
    Subset:`<h2>Subset Sum · optimization</h2>
    <p>Cari jumlah terbesar yang tidak melebihi target t. Tiap angka boleh dipakai paling banyak sekali. Versi keputusan hanya bertanya apakah jumlah tepat t bisa dibuat. Di sini, kalau t tidak tercapai, kita tetap mencari hasil terbaik di bawahnya.</p>
    <p><b>Exact</b> menyimpan semua jumlah unik yang masih mungkin. Mulai dari L₀ = {0} karena belum mengambil apa pun. Setiap angka x memberi dua pilihan. Lewati x dan pertahankan L lama, atau ambil x dengan menambahkan x ke setiap jumlah lama. Gabungkan, urutkan, hapus duplikat dan buang hasil di atas t. Semua angka positif, jadi jumlah yang terlalu besar tak akan turun lagi.</p>
    <div class="panel"><b>Contoh · S = ⟨1, 4, 5⟩, t = 10</b><p>Setelah 1 → {0, 1}<br>Setelah 4 → {0, 1, 4, 5}<br>Setelah 5 → {0, 1, 4, 5, 6, 9, 10}</p>Angka 5 muncul dari 1 + 4 dan dari 5 sendiri. Cukup simpan satu. Nilai terbesar adalah 10.</div>
    <h2>Approximation · trimming</h2><p>Algoritma aproksimasi memberi solusi layak dengan batas kualitas yang bisa dibuktikan. Untuk memperpendek daftar, satu nilai kecil mewakili nilai lebih besar yang cukup dekat. Nilai kecil masih menyisakan ruang untuk angka berikutnya.</p>
    <p>Hitung δ = ε / (2n). Simpan angka pertama. Untuk setiap y berikutnya, simpan hanya jika <b>y &gt; last × (1 + δ)</b>. Bandingkan dengan angka terakhir yang <em>disimpan</em>. Pada ε = 0.4 dan n = 4, batas setelah 102 adalah 107.1, jadi 104 dicoret.</p>
    <div class="tabs"><button id="sumSmall">Exact · t = 10</button><button id="sumLarge">Approx · t = 308</button></div>
    <label for="sumE">Error budget · ε = <b id="sumLabel">0.4</b></label>
    <input id="sumE" type="range" min="0" max="0.8" step="0.1" value="0.4">
    <div id="sumView" aria-live="polite"></div>
    <p>Geser ε ke 0 untuk melihat semua jumlah. Di contoh 308, jalur 104 + 102 + 101 = 307 hilang saat 206 diwakili 201 pada langkah ketiga. Jalur 201 + 101 menghasilkan 302. Coba bandingkan kedua daftar.</p>`,
    Analysis:`<h2>How much do we lose?</h2><p>OPT adalah nilai terbaik yang mungkin. ALG adalah hasil algoritma. Rasio mendekati 1 berarti hasilnya mendekati optimum. Untuk nilai positif, bagi angka yang lebih besar dengan yang lebih kecil.</p>
    <div class="panel"><b>Maximize · Subset Sum</b><p>OPT / ALG = 307 / 302 ≈ 1.0166.<br>Persentase tercapai = 302 / 307 ≈ 98.37%.</p><b>Minimize · Vertex Cover</b><p>ALG / OPT = 9 / 5 = 1.8.</p></div>
    <h2>Why the guarantee holds</h2><p>Setiap y yang dicoret punya wakil z dengan z ≤ y ≤ (1 + δ)z. Menambah x ≥ 0 ke keduanya tidak memperbesar faktor ini. Setelah i langkah, jumlah asli y punya wakil minimal y / (1 + δ)ⁱ. Karena wakilnya lebih kecil, ia tetap muat.</p>
    <p>Setelah n langkah, ALG ≥ OPT / (1 + δ)ⁿ ≥ (1 − ε)OPT. Alasannya, (1 + ε/(2n))ⁿ ≤ exp(ε/2) dan exp(−ε/2) ≥ 1 − ε/2 ≥ 1 − ε.</p>
    <p>Untuk ε = 0.4, jaminannya minimal 60% dari 307, yaitu 184.2 atau setidaknya 185 untuk hasil bulat. Rasio paling besar 1 / 0.6 ≈ 1.667. Hasil 302 jauh melampaui batas bawah itu.</p>
    <h2>Time & space</h2><p>Exact bisa menyimpan 2ⁿ jumlah berbeda, misalnya untuk pangkat dua dengan target besar. Merge dua daftar terurut secara linear memberi waktu dan ruang terburuk Θ(2ⁿ).</p>
    <p>Setelah trim, nilai positif berikutnya tumbuh lebih dari faktor 1 + δ. Dari 1 sampai t ≥ 2, ada O(n ln t / ε) nilai. Dengan merge linear selama n putaran, waktu O(n² ln t / ε), ruang O(n ln t / ε) jika hanya menyimpan putaran aktif. Simulator kecil ini mengurutkan ulang dan menyimpan riwayat untuk tombol Back.</p>`,
    Scaling:`<h2>PTAS vs FPTAS</h2><p>PTAS berjalan dalam waktu polinomial terhadap ukuran input untuk setiap ε tetap. Contohnya n<sup>1/ε</sup>. FPTAS juga polinomial terhadap 1/ε, misalnya n²/ε. Kalau ε turun dari 0.2 ke 0.1, pangkat pada contoh pertama naik dari 5 ke 10, sedangkan waktu pada contoh kedua hanya dua kali lipat.</p>
    <h2>0/1 Knapsack · value scaling</h2><p>Pilih barang agar nilai total maksimum tanpa melewati kapasitas. Buang barang yang sendirian sudah terlalu berat. Untuk nilai positif, hitung K = ε × vₘₐₓ / n, lalu bulatkan setiap vᵢ / K ke bawah. Berat tetap sama.</p>
    <div class="panel"><b>W = 50 · ε = 0.5 · K = 0.5 × 120 / 3 = 20</b><p>Item 1 · berat 10 · nilai 60 → 3<br>Item 2 · berat 20 · nilai 100 → 5<br>Item 3 · berat 30 · nilai 120 → 6</p><p>DP menyimpan berat minimum untuk tiap total nilai skala. Batas total turun dari 280 ke 14. Pasangan 1+2 bernilai 8, 1+3 bernilai 9, 2+3 bernilai 11. Ketiganya sekaligus terlalu berat.</p><b>Ambil 2 dan 3 → berat 50, nilai asli 220.</b></div>
    <p>Pembulatan kehilangan kurang dari K per barang. Total kehilangan kurang dari nK = εvₘₐₓ ≤ εOPT. Di sini rasio aktual 220/220 = 1, sementara batas terburuknya 2.</p>`,
    Graph:`<h2>Vertex Cover · 2-approximation</h2><p>Pilih sesedikit mungkin simpul agar setiap sisi punya minimal satu ujung terpilih. Ambil satu sisi yang belum tertutup, pilih kedua ujungnya, lalu hapus semua sisi yang menyentuh keduanya. Ulangi sampai habis.</p>
    <svg viewBox="0 0 320 84" role="img" aria-label="Path A B C D E, chosen edges AB and CD"><path d="M24 32H296" stroke="currentColor" stroke-width="2"/><path d="M24 32H92M160 32H228" stroke="#1aa88c" stroke-width="7"/>${[...'ABCDE'].map((v,i)=>`<circle cx="${24+68*i}" cy="32" r="17" fill="${i<4?'#95e4cc':'#ddd'}"/><text x="${24+68*i}" y="38" text-anchor="middle" fill="#112b2b">${v}</text>`).join('')}</svg>
    <p>Pilih AB, maka AB dan BC tertutup. Pilih CD, maka CD dan DE tertutup. Hasilnya 4 simpul. B dan D saja sudah cukup, jadi rasionya 4/2 = 2. Sisi yang dipilih tidak berbagi ujung. OPT perlu minimal satu simpul per sisi itu, sedangkan algoritma mengambil dua.</p>
    <h2>Metric TSP · twice around the tree</h2><p>Cari tur termurah yang mengunjungi setiap kota sekali lalu kembali. Pada graf lengkap simetris dengan ketaksamaan segitiga, buat minimum spanning tree (MST), telusuri tiap sisi pergi-pulang, lalu lewati kota yang sudah dikunjungi.</p>
    <div class="panel">Empat sudut persegi berurutan, sisi 1.<p>MST · A–B–C–D = 3<br>Walk · A–B–C–D–C–B–A = 6<br>Shortcut · A–B–C–D–A = 4</p></div>
    <p>Menghapus satu sisi tur optimal menghasilkan pohon, sehingga MST ≤ OPT. Perjalanan ganda berbiaya 2 × MST. Shortcut tidak menambah biaya karena jarak langsung ≤ jarak memutar. Jadi biaya akhir ≤ 2 × OPT. Tanpa syarat metrik, langkah terakhir ini tidak terjamin.</p>`,
    Practice:`<h2>Check your understanding</h2>${[
      ['Jika last = 100, δ = 0.05 dan y = 105, simpan?','Tidak. Syaratnya harus lebih besar dari 105. Jika angka berikutnya 106, simpan karena last masih 100.'],
      ['Nilai 30, 45, 75 dan ε = 0.3. Berapa K dan jaminannya?','K = 0.3 × 75 / 3 = 7.5. Nilai skala 4, 6, 10. Total 150 turun menjadi 20. ALG ≥ 0.7 OPT, rasio ≤ 1/0.7 ≈ 1.429.'],
      ['Mengapa greedy Set Cover bisa meleset? U = {1,…,6}, A = {1,2,3}, B = {4,5,6}, C = {1,2,4,5}.','Greedy mengambil C karena mencakup empat elemen. Tersisa 3 dan 6, sehingga A dan B tetap diperlukan. OPT cukup A dan B. Rasio 3/2 = 1.5 masih di bawah H₄ ≈ 2.083.'],
      ['Apakah semua heuristik punya jaminan rasio?','Tidak. Nearest neighbor memilih kota terdekat tanpa jaminan faktor konstan untuk metric TSP secara umum. Greedy Set Cover punya bukti batas harmonik. Hasil bagus pada satu input belum membuktikan batas terburuk.']
    ].map(([q,a])=>`<details class="panel"><summary>${q}</summary><p>${a}</p></details>`).join('')}`
  }
  const menu = Object.entries(approxTabs).map(([key,label])=>`<a class="btn ${tab===key?'sel':''}" href="#ADA/approximation/${key}">${label}</a>`).join('')
  page.innerHTML = `<div class="lesson approx"><span class="eyebrow">ADA · SESSIONS 24–25</span><h1>Approximation Algorithms</h1><div class="tabs">${menu}</div>${pages[tab]}<p class="muted">BINUS · Session 25 — Subset-Sum & Analysis · Session 24 — Vertex Cover & TSP</p></div>`
  if (tab!=='Subset') return
  const el = id => document.getElementById('sum'+id)
  let step=0, small=false
  const draw = () => {
    const epsilon = Number(el('E').value)
    el('Label').textContent=epsilon
    el('View').innerHTML=sumDiagram(step,epsilon,small)
    el('Prev').onclick=()=>{if(step>0){step--;draw()}}
    el('Next').onclick=()=>{if(step<(small?2:3)){step++;draw()}}
  }
  const reset = exact => {
    small=exact
    step=0
    el('E').value=exact?'0':'0.4'
    el('E').disabled=exact
    draw()
  }
  el('Small').onclick=()=>reset(true)
  el('Large').onclick=()=>reset(false)
  el('E').oninput=draw
  reset(false)
}
