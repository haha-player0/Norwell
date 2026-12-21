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

const approxTabs = {
  Intro:'Start here', Ratio:'Ratios', Graph:'Vertex Cover', Tour:'Metric TSP',
  Bounds:'Bounds & limits', Subset:'Subset Sum', Analysis:'Error analysis',
  Scaling:'Knapsack', Greedy:'Set Cover', Practice:'Practice'
}

const coverEdges=['ab','bc','cd','ce','de','df','ef','dg']
const coverSteps=[
  ['', 'Mulai dengan 7 persimpangan dan 8 jalan. Belum ada kamera. Pilih satu jalan yang belum terpantau.'],
  ['bc','Pilih bc. Kamera di b dan c memantau ab, bc, cd, ce. Tersisa de, df, ef, dg.'],
  ['bcef','Pilih ef. Kamera di e dan f memantau de, df, ef. Hanya dg yang tersisa.'],
  ['bcefdg','Pilih dg. Kini semua jalan terpantau. Algoritma memakai 6 kamera.'],
  ['bde','Bandingkan dengan optimum. b memantau ab dan bc. d mencakup cd, de, df, dg. e mencakup ce dan ef. Tiga kamera cukup.']
]
function coverFrame(i) {
  const [chosen,caption]=coverSteps[i]
  const xy={a:[28,106],b:[103,106],c:[179,106],d:[265,37],e:[265,175],f:[357,175],g:[357,37]}
  const left=coverEdges.filter(([u,v])=>!chosen.includes(u)&&!chosen.includes(v))
  const lines=coverEdges.map(edge=>{
    const [u,v]=edge,[x,y]=xy[u],[a,b]=xy[v]
    const picked=i<4&&['bc','ef','dg'].slice(0,i).includes(edge)
    return `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${picked?'#b56a08':'currentColor'}" stroke-width="${picked?6:3}" ${left.includes(edge)||picked?'':'opacity=".55" stroke-dasharray="6 5"'}/>`
  }).join('')
  return `<svg viewBox="0 0 388 214" role="img" aria-label="Kamera di ${chosen||'belum ada'}. Jalan tersisa ${left.join(', ')||'tidak ada'}">${lines}${Object.entries(xy).map(([name,[x,y]])=>graphPoint(name,x,y,chosen.includes(name))).join('')}</svg>
    <div class="al-stats"><b>C = {${[...chosen].sort().join(', ')}}</b><span>${left.length} / 8 remaining</span></div><p>${caption}</p>`
}
function graphPoint(name,x,y,active){
  return `<circle cx="${x}" cy="${y}" r="19" stroke="#244347" stroke-width="2" fill="${active?'#ffcd63':'#d9efec'}"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="19" font-weight="700" fill="#112e30">${name}</text>`
}
const tourSteps=[
 ['AB AC AD BC BD CD','Complete graph','Garis menunjukkan perjalanan langsung. Setiap pasangan kota punya biaya. Urutan dari yang termurah adalah AB, AC, CD, AD, BC, BD.'],
 ['AB AC CD','MST · 2 + 3 + 3 = 8','Kruskal memilih AB, AC, CD. Ketiga sisi menghubungkan empat kota tanpa siklus. Pohon ini belum menjadi tur karena belum kembali ke awal.'],
 ['AB AC CD','A → B → A → C → D → C → A','Mulai DFS di A, kunjungi B dulu. B buntu, jadi kembali ke A dan masuk ke C lalu D. Kembali lewat C ke A. Biaya = 2 + 2 + 3 + 3 + 3 + 3 = 16.'],
 ['AB BC CD AD','A → B → C → D → A','Catat hanya kemunculan pertama tiap kota, lalu tutup tur di A. B → A → C seharga 5 diganti BC seharga 4. D → C → A seharga 6 diganti DA seharga 4. Hemat 3.'],
 ['AB BC CD AD','2 + 4 + 3 + 4 = 13','Dua tur lain, A–B–D–C–A dan A–C–B–D–A, bernilai 13 dan 16. Membalik arah tidak mengubah biaya. Jadi OPT = 13 dan rasio aktual = 1.']
]
function tourFrame(i) {
  const [selected,label,text]=tourSteps[i]
  const xy={A:[54,38],B:[300,38],C:[54,209],D:[300,209]}
  const costs={AB:2,AC:3,AD:4,BC:4,BD:5,CD:3}
  const labels={AB:[177,38],AC:[54,124],AD:[114,80],BC:[240,80],BD:[300,124],CD:[177,209]}
  return `<svg viewBox="0 0 354 246" role="img" aria-label="${label}. Sisi aktif ${selected}">${Object.entries(costs).map(([key,w])=>{
    const [u,v]=key,[x,y]=xy[u],[a,b]=xy[v],[cx,cy]=labels[key]
    const on=selected.includes(key)
    return `<g opacity="${on?1:0.24}"><line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="currentColor" stroke-width="${on?3:1}" ${on?'':'stroke-dasharray="5 6"'}/><circle cx="${cx}" cy="${cy}" r="13" fill="var(--surface)"/><text x="${cx}" y="${cy+6}" font-size="17" fill="currentColor" text-anchor="middle">${w}</text></g>`
  }).join('')}${Object.entries(xy).map(([k,[x,y]])=>graphPoint(k,x,y,k==='A')).join('')}</svg><b>${label}</b><p>${text}</p>`
}
function approxPlayer(tab){
  const el=id=>document.getElementById('al'+id)
  const frames=tab==='Graph'?coverSteps:tourSteps
  let i=0
  function paint(){
    el('Frame').innerHTML=(tab==='Graph'?coverFrame:tourFrame)(i)
    el('Count').textContent=(i+1)+' / '+frames.length
    el('Back').disabled=i===0
    el('Next').disabled=i===frames.length-1
  }
  el('Back').onclick=()=>{if(i>0){i--;paint()}}
  el('Next').onclick=()=>{if(i<frames.length-1){i++;paint()}}
  el('Reset').onclick=()=>{i=0;paint()}
  paint()
}
const approxDemo=`<div class="panel al-demo"><div id="alFrame" aria-live="polite"></div><div class="al-stats"><button id="alBack">← Back</button><span id="alCount"></span><button class="primary" id="alNext">Next →</button><button id="alReset">Reset</button></div></div>`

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
  if (!Object.hasOwn(approxTabs,tab)) tab='Intro'
  const pages = {
    Intro:`<h2>1. Apa itu approximation algorithm?</h2>
    <p><b>Approximation algorithm</b> adalah algoritma yang mencari solusi valid untuk masalah optimasi dalam waktu polinomial, dengan jaminan matematis tentang seberapa jauh hasilnya bisa meleset dari solusi terbaik.</p>
    <p>Masalah optimasi punya aturan dan tujuan. Aturan menentukan pilihan mana yang boleh dipakai. Tujuan menentukan pilihan mana yang paling bagus. Kita bisa saja punya banyak jawaban valid dengan kualitas berbeda.</p>
    <div class="panel"><span class="eyebrow">EXAMPLE · DELIVERY ROUTE</span><h3>Mana rute yang paling murah?</h3>
    <p>Kurir harus berangkat dari A, mampir ke B, C, D masing-masing sekali, lalu pulang ke A. Angkanya menunjukkan biaya perjalanan.</p>
    <div class="al-list"><div>A → B → D → A <b>Invalid</b></div><div>A → C → B → D → A <b>16</b></div><div>A → B → C → D → A <b>13</b></div></div>
    <p>Rute pertama melewatkan C, jadi langsung gugur. Dua sisanya valid. Kalau 13 adalah biaya minimum, rute kedua valid tapi lebih mahal 3. Di bagian Metric TSP kita hitung semua jaraknya.</p></div>
    <h3>Kenapa tidak selalu cari yang optimal?</h3><p>Pada TSP simetris dengan 12 kota, jika kota awal tetap dan rute terbalik dihitung sekali, ada 11! / 2 = 19.958.400 kemungkinan tur. Memeriksa satu rute itu mudah. Menemukan yang terbaik bisa jauh lebih mahal.</p>
    <p>Versi optimasi TSP dan minimum Vertex Cover termasuk NP-hard. Belum diketahui algoritma eksak yang selalu menyelesaikannya dalam waktu polinomial. Kita bisa memilih pendekatan sesuai kebutuhan.</p>
    <div class="al-list"><div><b>Exact</b><span>Mencari optimum dan menjamin hasil terbaik. Cocok saat input cukup kecil.</span></div><div><b>Heuristic</b><span>Memakai aturan praktis, seperti selalu menuju kota terdekat. Tanpa pembuktian, kita belum tahu seberapa buruk kasus terburuknya.</span></div><div><b>Approximation</b><span>Menghasilkan solusi valid dengan batas kualitas yang sudah dibuktikan. Pada sebagian input hasilnya bisa optimal.</span></div></div>
    <h3>Tiga hal yang perlu dicek</h3><ol><li><b>Feasibility.</b> Apakah semua aturan dipenuhi?</li><li><b>Running time.</b> Apakah waktu pengerjaan polinomial terhadap panjang input?</li><li><b>Guarantee.</b> Seberapa jauh nilai solusi bisa menyimpang dari optimum untuk semua input yang memenuhi syarat?</li></ol>
    <p>Keputusan seperti “apakah tiga kamera cukup?” punya jawaban ya atau tidak. Untuk menghitung rasio, kita pakai versi optimasi, yaitu “berapa kamera paling sedikit yang cukup?”</p>`,
    Ratio:`<h2>2. Cara membaca approximation ratio</h2>
    <p><b>ALG</b> atau C adalah nilai solusi yang kita dapat. <b>OPT</b> atau C* adalah nilai solusi terbaik. Untuk nilai positif, bagi nilai yang lebih besar dengan yang lebih kecil supaya rasionya selalu minimal 1.</p>
    <div class="panel"><span class="eyebrow">MINIMIZATION · SMALLER IS BETTER</span><h3>Biaya, jarak, jumlah kamera</h3>
    <p>Jika optimum 40 dan algoritma menghasilkan 60, rasionya <b>ALG / OPT = 60 / 40 = 1.5</b>. Artinya biaya kita 50% lebih mahal.</p>
    <div class="al-bars"><span>OPT</span><i style="width:50%">40</i><span>ALG</span><i style="width:75%">60</i><span>2 × OPT</span><i>80</i></div>
    <p>Jaminan faktor ρ berarti ALG ≤ ρ × OPT. Untuk ρ = 2, biaya maksimal 80. Hasil 40, 60, atau 80 sama-sama memenuhi jaminan.</p></div>
    <div class="panel"><span class="eyebrow">MAXIMIZATION · LARGER IS BETTER</span><h3>Keuntungan atau jumlah yang dikumpulkan</h3>
    <p>Jika optimum 100 dan hasil kita 80, rasionya <b>OPT / ALG = 100 / 80 = 1.25</b>. Kita memperoleh 80% nilai terbaik.</p>
    <div class="al-bars"><span>OPT</span><i>100</i><span>ALG</span><i style="width:80%">80</i><span>OPT / 2</span><i style="width:50%">50</i></div>
    <p>Untuk faktor ρ, ALG ≥ OPT / ρ. Faktor 2 menjamin setidaknya separuh optimum.</p></div>
    <h3>Rasio aktual dan jaminan terburuk</h3><p>Rasio aktual dihitung dari satu input. Jaminan ρ berlaku untuk semua input yang memenuhi asumsi. Hasil 1 pada satu contoh tidak membuktikan algoritmanya selalu optimal.</p>
    <h3>Kalau OPT belum diketahui?</h3><p>Misalnya rute valid kita berbiaya 60. Kita bisa membuktikan bahwa semua rute pasti menghabiskan minimal 40. Angka 40 disebut <b>lower bound</b>. Angka 60 menjadi <b>upper bound</b> karena kita sudah menemukan satu rute seharga itu.</p>
    <div class="panel"><b>40 ≤ OPT ≤ 60</b><p>60 / OPT ≤ 60 / 40 = 1.5. Kalau OPT sebenarnya 50, rasio aktual hanya 1.2. Kita tetap bisa menjamin batas 1.5 tanpa tahu OPT persis.</p></div>
    <p>Untuk maksimisasi, solusi valid memberi batas bawah. Gunakan batas atas U untuk membuktikan OPT / ALG ≤ U / ALG.</p>`,
    Graph:`<h2>3. Minimum Vertex Cover</h2>
    <p><b>Vertex cover</b> adalah himpunan simpul C yang menyentuh setiap sisi pada graf. Untuk setiap sisi (u,v), minimal salah satu dari u atau v harus masuk C. Tujuannya meminimalkan |C|, yaitu banyaknya simpul terpilih.</p>
    <p>Bayangkan simpul sebagai persimpangan dan sisi sebagai jalan. Kamera CCTV di satu persimpangan memantau semua jalan yang langsung terhubung dengannya. Kita mau semua <em>jalan</em> terpantau. Persimpangan tanpa kamera tetap boleh ada.</p>
    <h3>Kenapa memilih dua ujung sekaligus?</h3><p>Untuk menutup jalan bc, solusi terbaik pasti mengambil b, c, atau keduanya. Kita belum tahu ujung mana yang lebih menguntungkan. Ambil keduanya, lalu abaikan semua jalan yang sudah terpantau. Setiap pilihan berikutnya pasti memakai dua simpul baru.</p>
    <pre>APPROX-VERTEX-COVER(G)
  C ← ∅
  E′ ← copy of E
  while E′ is not empty
    choose any edge (u,v) in E′
    C ← C ∪ {u,v}
    remove all edges incident to u or v from E′
  return C</pre>
    <p>E′ adalah daftar jalan yang masih perlu ditutup. Garis tebal emas menunjukkan sisi pilihan. Garis putus-putus sudah ikut tertutup. Tekan Next untuk memilih bc, ef, lalu dg.</p>
    ${approxDemo}
    <h3>Bagaimana kita tahu tiga kamera sudah optimal?</h3>
    <p>Sisi pilihan A = {bc, ef, dg} tidak berbagi ujung. Kumpulan sisi seperti ini disebut <b>matching</b>. Tidak ada satu kamera yang dapat menutup dua sisi dalam A sekaligus.</p>
    <div class="al-list"><div><b>bc</b><span>Wajib mengambil b atau c.</span></div><div><b>ef</b><span>Wajib mengambil e atau f.</span></div><div><b>dg</b><span>Wajib mengambil d atau g.</span></div></div>
    <p>Maka |C*| ≥ 3. Pilihan {b,d,e} menutup seluruh delapan sisi dengan tepat tiga kamera, sehingga |C*| = 3. Algoritma mengambil enam. Rasio 6 / 3 = 2.</p>
    <h3>Bukti untuk semua graf</h3><ol><li>Algoritma hanya menghapus sisi yang menyentuh simpul terpilih. Ketika E′ kosong, seluruh sisi tertutup.</li><li>Setiap sisi pilihan memerlukan minimal satu simpul yang berbeda dalam solusi optimal. Jadi |A| ≤ |C*|.</li><li>Algoritma membayar dua simpul per sisi pilihan. Karena itu <b>|C| = 2|A| ≤ 2|C*|</b>.</li></ol>
    <p>Matching ini <em>maximal</em>, artinya tidak ada sisi lagi yang bisa ditambahkan tanpa berbagi ujung. Kita tidak perlu membuktikan ukurannya paling besar. Batas 2 juga <em>tight</em> karena contoh tadi benar-benar mencapainya.</p>
    <p><b>Waktu O(V + E).</b> Tandai simpul terpilih dalam array. Lewati sisi yang salah satu ujungnya sudah ditandai. Inisialisasi memerlukan O(V) dan satu pemindaian sisi O(E). Ruang tambahan O(V).</p>
    <details class="panel"><summary>Contoh pendek · A–B–C–D–E</summary><p>Pilih AB lalu CD. Hasil {A,B,C,D}. Optimum {B,D}. Kalau mulai dari BC, sisi DE masih perlu ditutup. Urutan bisa mengubah himpunan akhir, tetapi batas faktor dua tetap berlaku.</p></details>`,
    Tour:`<h2>4. Metric Traveling Salesperson Problem</h2>
    <p><b>TSP</b> mencari tur berbiaya minimum yang mengunjungi setiap kota tepat sekali dan kembali ke awal. Tur ini disebut siklus Hamilton. Dalam metric TSP, graf lengkap, biaya nonnegatif dan simetris, serta berlaku ketaksamaan segitiga.</p>
    <div class="panel"><b>c(B,C) ≤ c(B,A) + c(A,C)</b><p>Langsung B → C biayanya 4. Lewat A biayanya 2 + 3 = 5. Menghapus persinggahan di A aman karena 4 ≤ 5.</p></div>
    <h3>Dari pohon menjadi tur</h3>
    <p><b>Minimum spanning tree (MST)</b> menghubungkan semua kota dengan biaya terkecil tanpa siklus. Untuk n kota, pohon punya n − 1 sisi. Kita memakai pohon sebagai panduan urutan kunjungan.</p>
    <pre>APPROX-TSP-TOUR(G, c)
  choose a root r
  T ← minimum spanning tree of G
  H ← first visits in DFS(T, r)
  append r to H
  return H</pre>
    <p>Preorder mencatat kota saat pertama kali dimasuki. Full walk juga mencatat saat DFS kembali dari suatu cabang. Tekan Next untuk melihat perbedaannya.</p>
    ${approxDemo}
    <h3>Kenapa jaminannya faktor dua?</h3>
    <div class="al-list"><div><b>MST ≤ OPT</b><span>Hapus satu sisi dari tur optimal. Sisanya adalah pohon merentang. MST pasti semurah atau lebih murah dari pohon itu.</span></div><div><b>Walk = 2 × MST</b><span>DFS melewati tiap sisi pohon dua kali, pergi dan kembali. Total 2 × 8 = 16.</span></div><div><b>Tour ≤ Walk</b><span>Setiap shortcut melewati kota berulang tanpa menaikkan biaya, berkat ketaksamaan segitiga.</span></div></div>
    <p><b>c(H) ≤ 2w(T) ≤ 2 OPT.</b> Contohnya 13 ≤ 16 ≤ 26. Hasilnya optimal walaupun jaminan umumnya hanya faktor dua.</p>
    <p><b>Waktu.</b> Graf lengkap memiliki V(V−1)/2 sisi. Kruskal mengurutkannya dalam O(V² log V). Prim dengan array cukup O(V²). Mengambil preorder dan menutup tur memerlukan O(V).</p>
    <details class="panel"><summary>Contoh lain · persegi sisi 1</summary><p>Ambil tiga sisi berurutan A–B–C–D sebagai MST seharga 3. Walk A–B–C–D–C–B–A berbiaya 6. Shortcut menjadi A–B–C–D–A berbiaya 4.</p></details>`,
    Bounds:`<h2>5. Memperkuat batas bawah dengan 1-tree</h2>
    <p>Biaya MST tadi hanya 8. Dari tur seharga 13, rasio yang bisa kita jamin adalah maksimal 13/8 = 1.625. Kita bisa memperketat batas dengan memanfaatkan fakta bahwa tur harus masuk dan keluar dari setiap kota.</p>
    <p><b>1-tree</b> dibentuk dengan menyisihkan satu kota v, membuat MST pada kota lain, lalu memasang kembali dua sisi termurah dari v ke dua tetangga berbeda.</p>
    <div class="panel"><h3>Sisihkan A</h3><p>Di antara B, C, D, pilih CD = 3 dan BC = 4. Total 7. Pasang kembali AB = 2 dan AC = 3. Total 7 + 5 = <b>12</b>.</p><p>Setelah A dihapus dari tur mana pun, sisanya adalah jalur yang menghubungkan B, C, D. Jalur itu minimal seharga MST mereka. Dua sisi tur di A juga tidak bisa lebih murah dari dua yang termurah.</p></div>
    <div class="al-list">${['A · 7 + 2 + 3','B · 6 + 2 + 4','C · 6 + 3 + 3','D · 5 + 3 + 4'].map(x=>`<div><span>${x}</span><b>12</b></div>`).join('')}</div>
    <p>Ambil batas bawah terbesar. Sekarang 12 ≤ OPT ≤ 13, sehingga rasio ≤ 13/12 ≈ 1.083. Nilai 12 belum tentu biaya tur valid. Pada contoh A, simpul C punya tiga sisi dan D hanya satu.</p>
    <h2>6. Saat shortcut justru merugikan</h2>
    <p>Pada general TSP, biaya langsung bisa melebihi biaya memutar. Misalkan semua sisi seharga 1 kecuali BC = 100. Maka BC &gt; BA + AC = 2. Gunakan MST berbentuk bintang dengan pusat A dan urutan B,C,D.</p>
    <div class="al-list"><div>Walk A–B–A–C–A–D–A <b>6</b></div><div>Shortcut A–B–C–D–A <b>103</b></div><div>Optimal A–B–D–C–A <b>4</b></div></div>
    <p>Tur optimal membutuhkan empat sisi dan setiap sisi minimal 1. Rasionya 103 / 4 = <b>25.75</b>. Langkah pembuktian yang gagal adalah c(H) ≤ c(W).</p>
    <details class="panel"><summary>Kenapa general TSP tidak punya jaminan faktor konstan jika P ≠ NP?</summary><p>Andaikan ada algoritma polinomial dengan faktor tetap ρ ≥ 1. Dari graf n simpul, beri harga 1 pada sisi asli dan harga M &gt; ρn pada setiap sisi yang hilang. Jika graf punya siklus Hamilton, OPT = n dan hasil algoritma paling mahal ρn. Kalau tidak, setiap tur memakai minimal satu sisi mahal sehingga hasilnya melebihi ρn. Kita bisa memutuskan Hamiltonian Cycle dalam waktu polinomial. Itu bertentangan dengan asumsi P ≠ NP.</p></details>`,

    Subset:`<h2>Subset Sum · optimization</h2>
    <p>Cari jumlah terbesar yang tidak melebihi target t. Tiap angka boleh dipakai paling banyak sekali. Versi keputusan hanya bertanya apakah jumlah tepat t bisa dibuat. Di sini, kalau t tidak tercapai, kita tetap mencari hasil terbaik di bawahnya.</p>
    <p><b>Exact</b> menyimpan semua jumlah unik yang masih mungkin. Mulai dari L₀ = {0} karena belum mengambil apa pun. Setiap angka x memberi dua pilihan. Lewati x dan pertahankan L lama, atau ambil x dengan menambahkan x ke setiap jumlah lama. Gabungkan, urutkan, hapus duplikat dan buang hasil di atas t. Semua angka positif, jadi jumlah yang terlalu besar tak akan turun lagi.</p>
    <div class="panel"><b>Contoh · S = ⟨1, 4, 5⟩, t = 10</b><p>Setelah 1 → {0, 1}<br>Setelah 4 → {0, 1, 4, 5}<br>Setelah 5 → {0, 1, 4, 5, 6, 9, 10}</p>Angka 5 muncul dari 1 + 4 dan dari 5 sendiri. Cukup simpan satu. Nilai terbesar adalah 10.</div>
    <h2>Approximation · trimming</h2><p>Algoritma aproksimasi memberi solusi layak dengan batas kualitas yang bisa dibuktikan. Untuk memperpendek daftar, satu nilai kecil mewakili nilai lebih besar yang cukup dekat. Nilai kecil masih menyisakan ruang untuk angka berikutnya.</p>
    <p>Hitung δ = ε / (2n). Simpan angka pertama. Untuk setiap y berikutnya, simpan hanya jika <b>y &gt; last × (1 + δ)</b>. Bandingkan dengan angka terakhir yang <em>disimpan</em>. Pada ε = 0.4 dan n = 4, batas setelah 102 adalah 107.1, jadi 104 dicoret.</p>
    <div class="panel"><h3>Latihan TRIM · δ = 0.1</h3>
    <p>Daftar sudah diurutkan. Masukkan 10 sebagai last. Setelah itu periksa angka dari kiri ke kanan.</p>
    <div class="sum-row"><div><b>10</b> <del>11</del> <b>12</b> <b>15</b> <b>20</b> <del>21</del> <del>22</del> <b>23</b> <del>24</del> <b>29</b></div></div>
    <p>11 sama dengan 10 × 1.1, jadi hapus. Karena last tetap 10, angka 12 lolos. Setelah menyimpan 20, ambangnya 22. Angka 21 dan 22 terhapus, 23 lolos. Berikutnya 24 ≤ 25.3, jadi hapus.</p>
    <b>Hasil = ⟨10, 12, 15, 20, 23, 29⟩</b><p>TRIM memeriksa setiap angka sekali. Waktunya O(m) untuk daftar terurut sepanjang m.</p></div>
    <pre>SUBSET-SUM(S, t, ε)
  L ← [0]
  δ ← ε / (2 × length(S))
  for x in S
    L ← mergeUnique(L, L + x)
    if ε &gt; 0
      L ← trim(L, δ)
    remove all y &gt; t from L
  return max(L)</pre>
    <p>Di sini L + x berarti menambah x ke setiap anggota daftar lama. Pakai ε = 0 untuk mode exact. Di mode approximate gunakan 0 &lt; ε &lt; 1. Semua angka yang tersisa benar-benar bisa dibuat dari subset asli.</p>
    <h3>Simulator · coba kedua contoh</h3><p>Baris Skip melewatkan x, Take mengambilnya. Di Merge, merah berarti diwakili angka lain dan abu-abu dicoret berarti melampaui target. Keep menjadi input putaran berikutnya.</p>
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
    <div class="panel"><h3>Apa kaitannya dengan DP?</h3><p>DP Subset Sum dengan tabel sampai target t membutuhkan O(nt). Angka t hanya memerlukan sekitar log₂ t bit untuk ditulis. Menambah satu bit bisa menggandakan ukuran tabel. Waktu semacam ini disebut <b>pseudo-polynomial</b>. Trimming membuat ukuran daftar bergantung pada log t dan 1/ε.</p></div>
    <h2>0/1 Knapsack · value scaling</h2><p>Pilih barang agar nilai total maksimum tanpa melewati kapasitas. Buang barang yang sendirian sudah terlalu berat. Untuk nilai positif, hitung K = ε × vₘₐₓ / n, lalu bulatkan setiap vᵢ / K ke bawah. Berat tetap sama.</p>
    <div class="panel"><b>W = 50 · ε = 0.5 · K = 0.5 × 120 / 3 = 20</b><p>Item 1 · berat 10 · nilai 60 → 3<br>Item 2 · berat 20 · nilai 100 → 5<br>Item 3 · berat 30 · nilai 120 → 6</p><p>DP menyimpan berat minimum untuk tiap total nilai skala. Batas total turun dari 280 ke 14. Pasangan 1+2 bernilai 8, 1+3 bernilai 9, 2+3 bernilai 11. Ketiganya sekaligus terlalu berat.</p><b>Ambil 2 dan 3 → berat 50, nilai asli 220.</b></div>
    <p>Pembulatan kehilangan kurang dari K per barang. Total kehilangan kurang dari nK = εvₘₐₓ ≤ εOPT. Di sini rasio aktual 220/220 = 1, sementara batas terburuknya 2.</p>
    <p>Tiap nilai skala maksimal n/ε. Jumlah nilai skala maksimal n²/ε. Dengan satu baris DP yang diperbarui dari nilai besar ke kecil untuk setiap barang, waktu O(n³/ε) dan ruang O(n²/ε).</p>
    <h3>Apakah semua masalah NP-hard punya FPTAS?</h3><p>Subset Sum dan 0/1 Knapsack bersifat weakly NP-hard dan keduanya punya FPTAS. Sifat weakly NP-hard saja belum cukup untuk membuktikan keberadaan FPTAS. Untuk masalah seperti minimum Vertex Cover dengan optimum bulat ≤ n, ε yang sangat kecil seperti 1/(2n) akan memaksa hasil dengan selisih kurang dari 1, berarti eksak. Jika P ≠ NP, FPTAS semacam itu tidak mungkin ada untuk minimum Vertex Cover.</p>`,
    Greedy:`<h2>Greedy Set Cover</h2><p><b>Set Cover</b> mencari sesedikit mungkin himpunan agar gabungannya memuat semua elemen target U. Setiap pilihan di contoh ini biayanya sama. Greedy selalu memilih himpunan yang menyumbang elemen <b>baru</b> paling banyak.</p>
    <p>Misalnya kita harus melayani 12 wilayah. Enam paket layanan tersedia. Membeli dua paket yang melayani wilayah sama tidak menambah cakupan di wilayah itu.</p>
    <div class="al-list">${['1, 2, 3, 4, 5, 6','5, 6, 8, 9','1, 4, 7, 10','2, 5, 7, 8, 11','3, 6, 9, 12','10, 11'].map((s,i)=>`<div><b>S${i+1}</b><span>{${s}}</span></div>`).join('')}</div>
    <h3>Ikuti perubahan cakupannya</h3><p>Hijau bertanda ✓ sudah tercakup. Pada setiap baris, perhatikan wilayah yang masih tersisa.</p>
    ${[[1,[1,2,3,4,5,6]],[4,[7,8,11]],[5,[9,12]],[3,[10]]].map(([set,added],i,rows)=>{
       const seen=rows.slice(0,i+1).flatMap(r=>r[1])
       return `<div class="panel"><b>S${set} · +${added.length} wilayah</b><div class="al-cells">${Array.from({length:12},(_,j)=>`<span class="${seen.includes(j+1)?'hit':''}">${j+1}${seen.includes(j+1)?' ✓':''}</span>`).join('')}</div>Baru tercakup · ${added.join(', ')}</div>`
    }).join('')}
    <p>Setelah S1 dipilih, S4 menyumbang 7, 8, 11. Setelah S5, hanya 10 yang tersisa. S3 dan S6 sama-sama bisa menutupnya. Pilih S3 agar sesuai dengan slide.</p>
    <p><b>Greedy memakai 4 paket, OPT cukup 3.</b> S3 ∪ S4 ∪ S5 sudah mencakup semuanya. Dua paket terbesar sekalipun berukuran total 6 + 5 = 11, jadi dua tidak mungkin cukup. Rasionya 4/3 ≈ 1.33.</p>
    <h3>Kapan greedy punya jaminan?</h3><p>Aturan greedy saja belum menjamin kualitas. Untuk Set Cover tanpa bobot, ada bukti faktor H<sub>d</sub> = 1 + 1/2 + … + 1/d dengan d ukuran himpunan terbesar. Di sini d = 6, jadi batasnya 2.45.</p>
    <details class="panel"><summary>Intuisi bukti harmonik</summary><p>Bagikan biaya 1 secara rata kepada elemen baru setiap kali memilih paket. Jika satu paket optimal masih memiliki k elemen belum tercakup, greedy bisa memperoleh minimal k elemen baru. Tiap elemen yang baru tercakup saat itu dikenai biaya maksimal 1/k. Menjumlahkan biaya elemen satu paket optimal menghasilkan paling banyak H<sub>d</sub>. Menjumlahkan seluruh paket optimal memberi ALG ≤ H<sub>d</sub> × OPT.</p></details>`,
    Practice:`<h2>Check your understanding</h2>${[
      ['Vertex Cover memakai 8 kamera, optimum 5. Berapa rasio?', 'Minimisasi, jadi 8/5 = 1.6. Masih di dalam batas 2.'],
      ['Subset Sum menghasilkan 95 dari optimum 100. Apakah rasionya 0.95?', 'Pencapaiannya 95%. Rasio dengan konvensi ≥ 1 adalah 100/95 ≈ 1.053.'],
      ['Tur berbiaya 31, optimum 14. Apakah sesuai jaminan faktor dua?', '31/14 ≈ 2.214. Biaya maksimal seharusnya 28. Periksa syarat metrik, implementasi, dan perhitungan tur.'],
      ['Path 1–2–3–4–5–6. Pilih sisi paling kiri yang tersisa setiap kali.', 'Ambil 12, 34, 56. Hasil enam simpul. Matching tiga sisi membuktikan minimal tiga simpul. {2,4,6} cukup, sehingga rasionya 2.'],
      ['Kota pada posisi 0, 1, 2, 3. Jarak |i − j|. Berapa biaya tur dari 0?', 'MST adalah rantai berbiaya 3. Tur 0–1–2–3–0 berbiaya 6. Semua tur harus mencapai ujung 3 lalu kembali ke 0, jadi OPT = 6. Jika akhir bebas, hilangkan sisi pulang. Rute terbuka berbiaya 3.'],
      ['Knapsack W = 10, barang (6,6), (5,5), (5,5). Jika rasio nilai per berat seri, ambil sesuai urutan.','Greedy mengambil barang pertama, sisa kapasitas 4. ALG = 6. Dua barang terakhir bernilai 10 dan muat. Rasio 10/6 ≈ 1.667.'],
      ['Jika last = 100, δ = 0.05 dan y = 105, simpan?','Tidak. Syaratnya harus lebih besar dari 105. Jika angka berikutnya 106, simpan karena last masih 100.'],
      ['Nilai 30, 45, 75 dan ε = 0.3. Berapa K dan jaminannya?','K = 0.3 × 75 / 3 = 7.5. Nilai skala 4, 6, 10. Total 150 turun menjadi 20. ALG ≥ 0.7 OPT, rasio ≤ 1/0.7 ≈ 1.429.'],
      ['Mengapa greedy Set Cover bisa meleset? U = {1,…,6}, A = {1,2,3}, B = {4,5,6}, C = {1,2,4,5}.','Greedy mengambil C karena mencakup empat elemen. Tersisa 3 dan 6, sehingga A dan B tetap diperlukan. OPT cukup A dan B. Rasio 3/2 = 1.5 masih di bawah H₄ ≈ 2.083.'],
      ['Apakah semua heuristik punya jaminan rasio?','Tidak. Nearest neighbor memilih kota terdekat tanpa jaminan faktor konstan untuk metric TSP secara umum. Greedy Set Cover punya bukti batas harmonik. Hasil bagus pada satu input belum membuktikan batas terburuk.']
    ].map(([q,a])=>`<details class="panel"><summary>${q}</summary><p>${a}</p></details>`).join('')}`
  }
  const order=Object.keys(approxTabs), pos=order.indexOf(tab)
  const link=(k,prefix)=>k?`<a class="btn" href="#ADA/approximation/${k}">${prefix} ${approxTabs[k]}</a>`:''
  const menu = Object.entries(approxTabs).map(([key,label])=>`<a class="btn ${tab===key?'sel':''}" href="#ADA/approximation/${key}">${label}</a>`).join('')
  page.innerHTML = `<div class="lesson approx"><span class="eyebrow">ADA · SESSIONS 24–25</span><h1>Approximation Algorithms</h1><div class="tabs">${menu}</div><span class="eyebrow">${pos<5?'SESSION 24':pos===9?'REVIEW':'SESSION 25'} · ${pos+1} / ${order.length}</span>${pages[tab]}<div class="al-stats">${link(order[pos-1],'←')}${link(order[pos+1],'Next →')}</div><p class="muted">BINUS · Session 25 — Subset-Sum & Analysis · Session 24 — Vertex Cover & TSP</p></div>`
  if (tab==='Graph'||tab==='Tour') approxPlayer(tab)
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
