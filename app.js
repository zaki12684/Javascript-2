// =============================================================
// LAB 2 - app.js
// DOM + event + async/await
// =============================================================

// Memilih elemen HTML
const tbody = document.querySelector('#tabel-body');
const form = document.querySelector('#form-mahasiswa');
const inputCari = document.querySelector('#cari');
const pesan = document.querySelector('#pesan');

let semuaData = [];

// =============================================================
// LANGKAH 3a: mengambil data dari API
// =============================================================
async function muatData() {
  try {
    const daftar = await ambilMahasiswa();
    semuaData = buatRekap(daftar);
    tampilkan();
  } catch (err) {
    tampilkanPesan(`Gagal memuat data: ${err.message}`, 'error');
  }
}

// =============================================================
// Menampilkan data dan statistik
// =============================================================
function tampilkan() {
  const hasilCari = cariMahasiswa(semuaData, inputCari.value);
  renderTabel(hasilCari);
  renderStatistik(semuaData);
}

// =============================================================
// LANGKAH 3b: menampilkan data ke tabel
// =============================================================
function renderTabel(data) {
  tbody.replaceChildren();

  if (data.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');

    td.textContent = 'Tidak ada data';
    td.colSpan = 8;

    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const m of data) {
    const tr = document.createElement('tr');

    tr.classList.add(m.lulus ? 'lulus' : 'tidak-lulus');

    const nilai = [
      m.nim,
      m.nama,
      m.tugas,
      m.uts,
      m.uas,
      m.nilaiAkhir,
      m.grade
    ];

    for (const isi of nilai) {
      const td = document.createElement('td');
      td.textContent = isi;
      tr.appendChild(td);
    }

    // Tombol hapus
    const tdAksi = document.createElement('td');
    const tombol = document.createElement('button');

    tombol.textContent = 'Hapus';
    tombol.classList.add('btn-hapus');
    tombol.dataset.nim = m.nim;

    tdAksi.appendChild(tombol);
    tr.appendChild(tdAksi);

    tbody.appendChild(tr);
  }
}

// =============================================================
// LANGKAH 4: statistik mahasiswa
// =============================================================
function renderStatistik(data) {
  const jumlah = data.length;
  const jumlahLulus = data.filter(m => m.lulus).length;
  const rataRata = hitungRataRata(data);
  const tertinggi = cariTertinggi(data);
  const distribusi = hitungDistribusiGrade(data);

  document.querySelector('#stat-jumlah').textContent = jumlah;

  document.querySelector('#stat-lulus').textContent =
    `${jumlahLulus}/${jumlah}`;

  document.querySelector('#stat-rata').textContent = rataRata;

  document.querySelector('#stat-tertinggi').textContent =
    tertinggi
      ? `${tertinggi.nama} (${tertinggi.nilaiAkhir})`
      : 'Belum ada data';

  document.querySelector('#stat-distribusi').textContent =
    Object.entries(distribusi)
      .map(([grade, jumlah]) => `${grade}: ${jumlah}`)
      .join(' · ');
}

// =============================================================
// Menampilkan pesan
// =============================================================
function tampilkanPesan(teks, jenis) {
  pesan.textContent = teks;
  pesan.className = jenis;
}

// =============================================================
// LANGKAH 5: pencarian mahasiswa
// =============================================================
inputCari.addEventListener('input', () => {
  tampilkan();
});

// =============================================================
// LANGKAH 6: tambah mahasiswa
// =============================================================
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const f = new FormData(form);

  const baru = {
    nim: f.get('nim').trim(),
    nama: f.get('nama').trim(),
    tugas: f.get('tugas') === '' ? NaN : Number(f.get('tugas')),
    uts: f.get('uts') === '' ? NaN : Number(f.get('uts')),
    uas: f.get('uas') === '' ? NaN : Number(f.get('uas'))
  };

  // Validasi data mahasiswa
  const errors = validasiMahasiswa(baru);

  if (errors.length > 0) {
    tampilkanPesan(errors.join(', '), 'error');
    return;
  }

  // Menyimpan mahasiswa ke API
  try {
    const hasil = await tambahMahasiswa(baru);

    const [r] = buatRekap([hasil]);

    tampilkanPesan(
      `${r.nama} tersimpan: nilai ${r.nilaiAkhir} (${r.grade})`,
      'sukses'
    );

    form.reset();

    await muatData();

  } catch (err) {
    tampilkanPesan(`Gagal menyimpan: ${err.message}`, 'error');
  }
});

// =============================================================
// LANGKAH 7: hapus mahasiswa (BONUS)
// =============================================================
tbody.addEventListener('click', async (event) => {
  const tombol = event.target.closest('.btn-hapus');

  if (!tombol) return;

  const nim = tombol.dataset.nim;

  if (!confirm(`Yakin ingin menghapus mahasiswa dengan NIM ${nim}?`)) {
    return;
  }

  try {
    const teks = await hapusMahasiswa(nim);

    tampilkanPesan(teks, 'sukses');

    await muatData();

  } catch (err) {
    tampilkanPesan(`Gagal menghapus: ${err.message}`, 'error');
  }
});

// =============================================================
// Memulai aplikasi
// =============================================================
muatData();
