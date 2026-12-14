/* Standalone learning notes for the graph lesson. */
const guideStyles = `<style>
.g-lesson{line-height:1.65;max-width:76ch;margin:1.4rem auto;color:var(--text)}
.g-lesson h2,.g-lesson h3{line-height:1.3;margin:1.3em 0 .45em}
.g-lesson p,.g-lesson figure{margin:.55em 0 1em}
.g-lesson a{color:var(--link);text-decoration:underline}
.g-lesson pre{background:var(--soft);color:var(--text);border-radius:.65rem;padding:1rem;line-height:1.6;overflow:auto;white-space:pre}
.g-lesson svg{display:block;width:100%;height:auto;max-width:32rem;margin:auto}
.g-lesson figcaption{color:var(--secondary);font-size:.93em}
.g-pairs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:.8rem}
.g-pairs article{padding:.85rem;border:1px solid var(--border);border-radius:.7rem}
.g-pairs h3{margin:.1em 0 .5em}.g-lesson summary{cursor:pointer;color:var(--link)}
</style>`;

function guideDrawing(label, points, edges, arrow = true) {
  const lines = edges.map(([from,to,focus]) => {
    const [x,y] = points[from], [a,b] = points[to];
    const length = Math.hypot(a-x,b-y), dx=(a-x)/length, dy=(b-y)/length;
    const endX=a-18*dx, endY=b-18*dy;
    const color=focus?({Back:"var(--back)",Forward:"var(--forward)",Cross:"var(--cross)",Tree:"var(--tree)"}[label.split(" ")[0]]||"var(--link)"):'var(--edge)';
    const tip=arrow?`<path fill="${color}" d="M${endX} ${endY} l${-9*dx+4*dy} ${-9*dy-4*dx} l${-8*dy} ${8*dx}Z"/>`:'';
    return `<line x1="${x+17*dx}" y1="${y+17*dy}" x2="${endX}" y2="${endY}" stroke="${color}" stroke-width="${focus?3.8:2}"/>${tip}`;
  }).join('');
  const dots=Object.entries(points).map(([n,[x,y]])=>`<circle cx="${x}" cy="${y}" r="16" fill="var(--soft)" stroke="var(--edge)"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="var(--text)" font-size="16">${n}</text>`).join('');
  const width=Math.max(...Object.values(points).map(p=>p[0]))+26, height=Math.max(...Object.values(points).map(p=>p[1]))+26;
  return `<svg role="img" aria-label="${label}" viewBox="0 0 ${width} ${height}">${lines}${dots}</svg>`;
}

function guideOverview() {
  const basics=guideDrawing('Graph tak berarah. A terhubung ke B dan C. B terhubung ke C. C terhubung ke D.',{A:[36,61],B:[119,25],C:[119,98],D:[219,98]},[['A','B'],['A','C'],['B','C'],['C','D']],false);
  return guideStyles+`<section class="g-lesson"><h2>Apa itu graph?</h2>
  <p>Bayangkan empat halte. Setiap halte menjadi satu titik (<strong>vertex</strong>), dan setiap sambungan langsung menjadi satu garis (<strong>edge</strong>). Kumpulan titik dan garis ini disebut graph, ditulis G = (V, E).</p>
  <figure>${basics}<figcaption>V = {A, B, C, D}. Keempat edge adalah AB, AC, BC, dan CD. Garis tanpa panah bisa dilalui dari kedua arah.</figcaption></figure>
  <p>Dari A, lo bisa langsung ke B atau C. Untuk sampai di D, salah satu jalurnya A → C → D. Panjang jalur ini dua edge. Kalau suatu edge digambar dengan panah, ikuti arah panahnya.</p>
  <h2>Pilih pertanyaan yang ingin lo jawab</h2><div class="map-list">
  <a href="#ADA/graph/BFS"><b class="mini-path">A → {B, C}</b><span><strong>Breadth-first search</strong><br>Halte mana yang paling dekat? Jelajahi satu lapisan per giliran.</span></a>
  <a href="#ADA/graph/DFS"><b class="mini-path">u → v → y → x</b><span><strong>Depth-first search</strong><br>Sejauh mana satu cabang bisa ditelusuri sebelum kita kembali?</span></a>
  <a href="#ADA/graph/Kahn"><b class="mini-path">Roof → Floor</b><span><strong>Topological sort</strong><br>Pekerjaan mana yang boleh dimulai jika ada prasyarat?</span></a>
  <a href="#ADA/graph/Jadwal"><b class="mini-path">7 + 3 = 10</b><span><strong>Penjadwalan pada DAG</strong><br>Kalau atap selesai hari ke-7 dan pemasangan lantai perlu 3 hari, kapan lantai selesai?</span></a></div></section>`;
}

function guideBefore(k) {
  const starts={
    BFS:['Bayangkan antrean dari A','Pada graph A–D tadi, mulai dengan antrean [A]. Ambil A dari depan. Tandai B dan C sebagai ditemukan, lalu masukkan keduanya dari belakang. Antrean sekarang [B, C]. Saat B keluar, C sudah ditandai. Saat C keluar, barulah D ditemukan. Jadi jarak D dari A adalah 2.','Di simulasi A–G di bawah, perhatikan isi antrean tepat setelah A dan B keluar.'],
    DFS:['Bayangkan menelusuri satu cabang','Mulai dari u. Ambil panah u → v, lalu v → y, lalu y → x. Di x, panah ke v mengarah ke vertex yang masih aktif. Selesaikan x dan kembali ke y. Stack menyimpan jejak pemanggilan: [u, v, y, x] menjadi [u, v, y].','Ikuti waktu masuk dan keluar di simulasi, lalu cocokkan dengan interval di bawah.'],
    Kahn:['Kapan sebuah pekerjaan siap?','Anggap Floor memerlukan Pipes dan Roof. Dua panah masuk berarti in-degree Floor = 2. Begitu Pipes selesai, tinggal satu prasyarat. Setelah Roof selesai, Floor siap masuk antrean.','Simulasi memakai DAG, singkatan dari directed acyclic graph, yaitu graph berarah tanpa siklus. Setiap panah mengarah dari prasyarat ke pekerjaan yang menunggunya.']
  };
  const s=starts[k];return s?guideStyles+`<section class="g-lesson"><h2>${s[0]}</h2><p>${s[1]}</p><p>${s[2]}</p></section>`:'';
}

function guideIntervals() {
  const rows=[['u',1,8],['v',2,7],['y',3,6],['x',4,5],['w',9,12],['z',10,11]];
  const pos=t=>35+(t-1)*27;
  const ticks=Array.from({length:12},(_,i)=>`<text x="${pos(i+1)}" y="16" text-anchor="middle">${i+1}</text>`).join('');
  const bars=rows.map(([n,d,f],i)=>{const y=34+i*23;return `<text x="8" y="${y+5}">${n}</text><line x1="${pos(d)}" x2="${pos(f)}" y1="${y}" y2="${y}" stroke="var(--link)" stroke-width="8" opacity=".7"/><circle cx="${pos(d)}" cy="${y}" r="4" fill="var(--link)"/><circle cx="${pos(f)}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--link)" stroke-width="2"/>`}).join('');
  return `<figure><svg viewBox="0 0 350 162" role="img" aria-label="Interval DFS: u 1–8, v 2–7, y 3–6, x 4–5, w 9–12, z 10–11" fill="var(--text)" font-size="13">${ticks}${bars}</svg><figcaption>Titik penuh menandai waktu masuk d, titik kosong waktu selesai f. Interval x [4,5] berada di dalam y [3,6]. Interval u [1,8] sudah berakhir saat w mulai pada waktu 9.</figcaption></figure>`;
}

function guideAfter(k) {
  const bfs=`<h2>Cara membaca pseudocode BFS</h2><p>s adalah vertex awal, Q adalah antrean, dan Adj[u] berisi tetangga u. Nilai ∞ berarti vertex belum ditemukan. Parent menyimpan vertex yang pertama kali menemukannya.</p><pre><code>BFS(G, s)
  untuk setiap vertex v:
    d[v] ← ∞
    parent[v] ← NIL
  d[s] ← 0
  Q ← antrean berisi s
  selama Q belum kosong:
    u ← ambil dari depan Q
    untuk setiap v dalam Adj[u]:
      jika d[v] = ∞:
        d[v] ← d[u] + 1
        parent[v] ← u
        masukkan v ke belakang Q</code></pre>
    <p>Saat B menemukan D di simulasi, d[B] = 1 sehingga d[D] = 1 + 1 = 2 dan parent[D] = B. Untuk menulis jalurnya, telusuri parent dari D ke B ke A, lalu balik urutannya menjadi A → B → D.</p>
    <details><summary>Mengapa jarak pertama sudah terpendek?</summary><p>Antrean memproses semua vertex berjarak 1 sebelum yang berjarak 2. Jika ada jalur yang lebih pendek ke D, pendahulu D di jalur itu sudah mendapat giliran lebih dulu. Ini berlaku jika jarak dihitung dari jumlah edge.</p></details>`;
  if(k==='BFS')return `<section class="g-lesson">${bfs}</section>`;
  if(k==='DFS'){
    const cards=[
      ['Tree edge','u → v','Saat u memeriksa v, v masih belum ditemukan. Panah ini menjadi bagian pohon DFS.',{u:[30,28],v:[113,28]},[['u','v',true]]],
      ['Back edge','x → v','x kembali ke leluhur v yang masih aktif. Bersama v → y → x, panah ini membentuk siklus.',{v:[30,26],y:[134,26],x:[82,89]},[['v','y'],['y','x'],['x','v',true]]],
      ['Forward edge','u → x','x sudah ditemukan lewat u → v → y → x. Saat u memeriksa panah langsung ke x, keturunannya itu sudah selesai.',{u:[30,26],v:[124,26],y:[124,96],x:[30,96]},[['u','v'],['v','y'],['y','x'],['u','x',true]]],
      ['Cross edge','w → y','w mulai pada waktu 9. y sudah selesai pada waktu 6 dan berada di pohon DFS lain. Panah ini melintasi kedua pohon.',{w:[30,30],y:[121,30]},[['w','y',true]]]
    ];
    return `<section class="g-lesson"><h2>Parenthesis theorem · membaca interval DFS</h2><p>Jam bertambah satu saat vertex ditemukan dan satu saat selesai. Membaca panah ke vertex yang sudah ditemukan tidak mengubah jam.</p>${guideIntervals()}<h2>Empat jenis edge pada graph berarah</h2><p>Jenis edge mengikuti urutan kunjungan DFS. Pada setiap gambar, panah tebal adalah edge yang sedang diperiksa.</p><div class="g-pairs">${cards.map(([title,edge,note,pts,lines])=>`<article><h3>${title}</h3>${guideDrawing(title+' '+edge,pts,lines)}<p><strong>${edge}.</strong> ${note}</p></article>`).join('')}</div></section>`;
  }
  if(k==='Kahn')return `<section class="g-lesson"><h2>Menyusun urutan pekerjaan</h2><p>Pada DAG pembangunan rumah, Base satu-satunya vertex dengan in-degree 0. Kita bisa mulai dari sana.</p><ol><li>Keluarkan Base. Walls dan Pipes sama-sama siap. Masukkan Walls dulu sesuai urutan tetangga di simulasi.</li><li>Keluarkan Walls. Wires dan Roof siap, sehingga antrean menjadi [Pipes, Wires, Roof].</li><li>Keluarkan Pipes. Floor masih menunggu Roof. Keluarkan Wires. Keys masih menunggu Floor.</li><li>Keluarkan Roof. Sekarang Floor siap. Keluarkan Floor, lalu Keys.</li></ol><p><strong>Salah satu urutan valid</strong><br>Base → Walls → Pipes → Wires → Roof → Floor → Keys.</p><p>Periksa setiap panah pada DAG. Misalnya, Pipes dan Roof sama-sama muncul sebelum Floor. Dua pekerjaan yang sama-sama siap boleh bertukar giliran.</p><details><summary>Bagaimana jika ada siklus?</summary><p>Bayangkan A menunggu B dan B menunggu A. Keduanya memiliki satu panah masuk sehingga tidak ada yang siap. Jika antrean Kahn kosong dan jumlah vertex di output masih kurang dari jumlah vertex graph, graph memiliki siklus.</p></details></section>`;
  return '';
}

const houseDays={Base:2,Walls:3,Pipes:4,Wires:1,Roof:2,Floor:3,Keys:2};
function houseSchedule(durations){
 const graph=lessons.Kahn, parents=Object.fromEntries(graph.nodes.map(n=>[n,[]]));
 for(const edge of graph.edges){const [from,to]=edge.split(' ');parents[to].push(from)}
 const start={},finish={},paths={};
 for(const n of graph.nodes){
  start[n]=Math.max(0,...parents[n].map(p=>finish[p]));
  finish[n]=start[n]+durations[n];
  paths[n]=parents[n].length?parents[n].filter(p=>finish[p]===start[n]).flatMap(p=>paths[p].map(path=>[...path,n])):[[n]];
 }
 return {parents,start,finish,critical:paths.Keys,total:finish.Keys};
}
function schedulingLesson(){
 return '<section class="g-lesson"><h2>Penjadwalan pada DAG</h2><p>Bayangkan tukang pipa dan tukang dinding bisa bekerja bersamaan. Setelah fondasi (Base) selesai, keduanya boleh mulai. Pemasangan lantai (Floor) baru boleh mulai setelah pipa dan atap sama-sama selesai.</p><h3>Kenapa pakai maksimum?</h3><p>Pada contoh slide 31, Pipes selesai pada hari ke-6 dan Roof pada hari ke-7. Jadi lantai mulai pada hari ke-7. Kalau lantai perlu 3 hari, waktu selesai paling awalnya adalah <strong>max(6, 7) + 3 = 10 hari</strong>.</p><p>Mulai dari hari 0. Untuk setiap pekerjaan, <strong>ES</strong> adalah waktu mulai paling awal dan <strong>EF = ES + durasi</strong> adalah waktu selesai paling awal. Pekerjaan tanpa prasyarat punya ES = 0. Contoh ini mengasumsikan tenaga kerja tersedia untuk pekerjaan yang bisa berjalan bersamaan.</p><section class="panel schedule"><h3>Coba ubah durasi</h3><p>Pilih pekerjaan dan atur durasinya. Coba ubah Pipes dari 4 ke 5, lalu ke 6 hari. Perhatikan kapan Floor mulai bergeser.</p><label>Pekerjaan <select id="job">'+Object.keys(houseDays).map(n=>'<option '+(n==='Pipes'?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label for="duration">Durasi <output id="days"></output></label><input type="range" min="1" max="12" id="duration"><div id="scheduleResult"></div><button id="restoreSchedule">Reset durasi</button></section><p class="muted">Durasi awal mengikuti PPT BINUS Graph Algorithms, Session 19, slide 31. Perubahan slider adalah percobaan lo sendiri.</p></section>';
}
function setupSchedule(){
 const durations={...houseDays},job=document.querySelector('#job'),slider=document.querySelector('#duration');
 function update(){
  slider.value=durations[job.value];document.querySelector('#days').textContent=slider.value+' hari';
  const {start,finish,critical,total}=houseSchedule(durations),selected=job.value;
  const onPath=new Set(critical.flat());
  const rows=Object.keys(durations).map(n=>'<tr><th scope="row">'+n+'</th><td>'+start[n]+'</td><td>'+finish[n]+'</td><td><div class="track" aria-hidden="true"><i class="'+(onPath.has(n)?'critical':'')+'" style="left:'+100*start[n]/total+'%;width:'+100*durations[n]/total+'%"></i></div></td></tr>').join('');
  document.querySelector('#scheduleResult').innerHTML='<p class="status" aria-live="polite"><strong>Proyek selesai dalam '+total+' hari.</strong> '+selected+' mulai pada hari ke-'+start[selected]+' dan selesai pada hari ke-'+finish[selected]+'.</p><div class="scroll"><table><caption>Jadwal paling awal · satuan hari</caption><thead><tr><th>Pekerjaan</th><th>ES</th><th>EF</th><th>Hari 0–'+total+'</th></tr></thead><tbody>'+rows+'</tbody></table></div><h3>Jalur kritis</h3><p>'+critical.map(p=>p.join(' → ')).join('<br>')+'</p><p>Batang hijau menandai pekerjaan di jalur terpanjang. Menambah durasi salah satunya akan menunda proyek.</p>';
 }
 job.onchange=update;slider.oninput=()=>{durations[job.value]=Number(slider.value);update()};
 document.querySelector('#restoreSchedule').onclick=()=>{Object.assign(durations,houseDays);job.value='Pipes';update()};update();
}
