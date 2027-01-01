import AsyncStorage from '@react-native-async-storage/async-storage';

const KUNCI_CHECKLIST = 'checklist-bahan-resep';

let antrianTulis = Promise.resolve();

/**
 * Menghasilkan kunci identitas bahan yang stabil dalam satu resep.
 */
export function buatKunciBahan(indeks, bahan) {
  return `${indeks}:${String(bahan)}`;
}

/**
 * Membaca seluruh peta checklist dari AsyncStorage secara aman.
 */
async function bacaPetaChecklist() {
  const mentah = await AsyncStorage.getItem(KUNCI_CHECKLIST);

  if (mentah === null || mentah === '') {
    return {};
  }

  const hasilParse = JSON.parse(mentah);

  if (
    typeof hasilParse !== 'object' ||
    hasilParse === null ||
    Array.isArray(hasilParse)
  ) {
    throw new Error('Format data checklist bahan tidak valid.');
  }

  return hasilParse;
}

/**
 * Menyaring daftar kunci bahan agar unik dan cocok dengan daftar bahan terbaru dari API.
 */
function saringKunciValid(daftarKunci, daftarBahan) {
  if (!Array.isArray(daftarKunci)) {
    return [];
  }

  const kunciValidApi = Array.isArray(daftarBahan)
    ? new Set(daftarBahan.map((bahan, indeks) => buatKunciBahan(indeks, bahan)))
    : null;

  const hasil = [];
  const sudahAda = new Set();

  for (const item of daftarKunci) {
    if (typeof item !== 'string' || item === '') {
      continue;
    }

    if (kunciValidApi && !kunciValidApi.has(item)) {
      continue;
    }

    if (!sudahAda.has(item)) {
      sudahAda.add(item);
      hasil.push(item);
    }
  }

  return hasil;
}

/**
 * Menjalankan operasi tulis secara berurutan agar penyimpanan antar-resep tidak saling menimpa.
 */
function jalankanTulisBerurutan(operasi) {
  const tugasBerikutnya = antrianTulis.then(operasi, operasi);
  antrianTulis = tugasBerikutnya.catch(() => {});
  return tugasBerikutnya;
}

/**
 * Membaca daftar kunci bahan tercentang untuk satu ID resep.
 * Melempar error jika gagal membaca agar hydration guard tidak menimpa data lama.
 */
export async function muatChecklistBahan(idResep, daftarBahan) {
  if (!idResep) {
    return [];
  }

  try {
    const peta = await bacaPetaChecklist();
    const daftarMentah = peta[String(idResep)];
    return saringKunciValid(daftarMentah, daftarBahan);
  } catch (error) {
    console.warn('Gagal memuat checklist bahan:', error);
    throw error;
  }
}

/**
 * Menyimpan daftar kunci bahan tercentang untuk satu ID resep tanpa mengubah resep lain.
 */
export function simpanChecklistBahan(idResep, daftarKunci) {
  if (!idResep) {
    return Promise.resolve();
  }

  return jalankanTulisBerurutan(async () => {
    try {
      const peta = await bacaPetaChecklist();
      const daftarValid = saringKunciValid(daftarKunci, null);
      const petaBaru = {
        ...peta,
        [String(idResep)]: daftarValid,
      };
      await AsyncStorage.setItem(KUNCI_CHECKLIST, JSON.stringify(petaBaru));
    } catch (error) {
      console.warn('Gagal menyimpan checklist bahan:', error);
    }
  });
}

/**
 * Menghapus seluruh centang checklist untuk satu ID resep tanpa menghapus resep lain.
 */
export function resetChecklistBahan(idResep) {
  if (!idResep) {
    return Promise.resolve();
  }

  return jalankanTulisBerurutan(async () => {
    try {
      const peta = await bacaPetaChecklist();
      const petaBaru = { ...peta };
      delete petaBaru[String(idResep)];
      await AsyncStorage.setItem(KUNCI_CHECKLIST, JSON.stringify(petaBaru));
    } catch (error) {
      console.warn('Gagal mereset checklist bahan:', error);
    }
  });
}
