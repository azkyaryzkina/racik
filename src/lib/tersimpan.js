import AsyncStorage from '@react-native-async-storage/async-storage';

const KUNCI_TERSIMPAN = 'resep-tersimpan';

let antrianTulis = Promise.resolve();

/**
 * Menjalankan operasi tulis secara berurutan agar penulisan berturut-turut tidak saling mendahului.
 */
function jalankanTulisBerurutan(operasi) {
  const tugasBerikutnya = antrianTulis.then(operasi, operasi);
  antrianTulis = tugasBerikutnya.catch(() => {});
  return tugasBerikutnya;
}

/**
 * Memastikan nilai daftar ID resep berupa array berisi ID yang valid (number/string) tanpa duplikasi.
 */
function validasiDaftarId(nilai) {
  if (!Array.isArray(nilai)) {
    return [];
  }

  const hasil = [];
  const sudahAda = new Set();

  for (const item of nilai) {
    const tipeValid = typeof item === 'number' || typeof item === 'string';
    if (!tipeValid) {
      continue;
    }

    const kunci = String(item);
    if (!sudahAda.has(kunci)) {
      sudahAda.add(kunci);
      hasil.push(item);
    }
  }

  return hasil;
}

/**
 * Membaca daftar ID resep tersimpan dari AsyncStorage.
 * Melempar error jika proses membaca atau parsing gagal agar pemanggil tidak menimpa data lama.
 */
export async function muatTersimpan() {
  try {
    const mentah = await AsyncStorage.getItem(KUNCI_TERSIMPAN);

    if (mentah === null || mentah === '') {
      return [];
    }

    const hasilParse = JSON.parse(mentah);

    if (!Array.isArray(hasilParse)) {
      throw new Error('Format data resep tersimpan tidak valid.');
    }

    return validasiDaftarId(hasilParse);
  } catch (error) {
    console.warn('Gagal memuat resep tersimpan:', error);
    throw error;
  }
}

/**
 * Menyimpan daftar ID resep tersimpan ke AsyncStorage dalam format JSON secara berurutan.
 */
export function simpanTersimpan(daftarId) {
  const daftarValid = validasiDaftarId(daftarId);

  return jalankanTulisBerurutan(async () => {
    try {
      await AsyncStorage.setItem(KUNCI_TERSIMPAN, JSON.stringify(daftarValid));
    } catch (error) {
      console.warn('Gagal menyimpan resep tersimpan:', error);
    }
  });
}
