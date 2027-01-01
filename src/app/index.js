import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import KartuResep from '@/components/KartuResep';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import TombolFilter from '@/components/TombolFilter';
import { WARNA } from '@/constants/warna';
import { ambilDaftarResep } from '@/lib/api';
import { muatTersimpan, simpanTersimpan } from '@/lib/tersimpan';

const PILIHAN_KESULITAN = ['Semua', 'Easy', 'Medium'];

function terapkanToggleId(daftar, id) {
  return daftar.includes(id)
    ? daftar.filter((itemId) => itemId !== id)
    : [...daftar, id];
}

/**
 * Halaman utama aplikasi Racik yang mengambil daftar resep dari API,
 * menyediakan pencarian, filter kesulitan, bookmark resep, dan navigasi ke detail.
 */
export default function Beranda() {
  const router = useRouter();
  const [daftarResep, setDaftarResep] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState('');
  const [kataKunci, setKataKunci] = useState('');
  const [kesulitanAktif, setKesulitanAktif] = useState('Semua');
  const [hanyaTersimpan, setHanyaTersimpan] = useState(false);
  const [resepTersimpan, setResepTersimpan] = useState([]);
  const [sudahTerhidrasi, setSudahTerhidrasi] = useState(false);
  const sudahTerhidrasiRef = useRef(false);
  const antreanTogglePraHidrasiRef = useRef([]);
  const lewatiSimpanAwalRef = useRef(true);

  const muatDaftarResep = useCallback(async () => {
    setMemuat(true);
    setPesanError('');

    try {
      const hasil = await ambilDaftarResep();
      setDaftarResep(hasil);
    } catch (error) {
      setPesanError(
        error instanceof Error
          ? error.message
          : 'Tidak dapat memuat daftar resep.'
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatDaftarResep();
  }, [muatDaftarResep]);

  useEffect(() => {
    let aktif = true;

    async function inisialisasiTersimpan() {
      try {
        const data = await muatTersimpan();
        if (!aktif) {
          return;
        }

        const aksiTertunda = antreanTogglePraHidrasiRef.current;
        antreanTogglePraHidrasiRef.current = [];
        lewatiSimpanAwalRef.current = aksiTertunda.length === 0;

        const hasilGabungan = aksiTertunda.reduce(
          (daftar, idTertunda) => terapkanToggleId(daftar, idTertunda),
          data
        );
        setResepTersimpan(hasilGabungan);
      } catch {
        if (!aktif) {
          return;
        }

        const adaAksiTertunda = antreanTogglePraHidrasiRef.current.length > 0;
        antreanTogglePraHidrasiRef.current = [];
        lewatiSimpanAwalRef.current = !adaAksiTertunda;
      } finally {
        if (aktif) {
          sudahTerhidrasiRef.current = true;
          setSudahTerhidrasi(true);
        }
      }
    }

    inisialisasiTersimpan();

    return () => {
      aktif = false;
    };
  }, []);

  useEffect(() => {
    if (!sudahTerhidrasi) {
      return;
    }

    if (lewatiSimpanAwalRef.current) {
      lewatiSimpanAwalRef.current = false;
      return;
    }

    simpanTersimpan(resepTersimpan);
  }, [resepTersimpan, sudahTerhidrasi]);

  if (memuat) {
    return <LayarMemuat pesan="Memuat daftar resep..." />;
  }

  if (pesanError) {
    return <LayarError pesan={pesanError} onCobaLagi={muatDaftarResep} />;
  }

  const toggleSimpan = (id) => {
    if (!sudahTerhidrasiRef.current) {
      antreanTogglePraHidrasiRef.current.push(id);
    }

    setResepTersimpan((sebelumnya) => terapkanToggleId(sebelumnya, id));
  };

  const kunciBersih = kataKunci.trim().toLowerCase();
  const resepTersaring = daftarResep.filter((resep) => {
    const cocokTersimpan =
      !hanyaTersimpan || resepTersimpan.includes(resep.id);
    const cocokKesulitan =
      kesulitanAktif === 'Semua' || resep.difficulty === kesulitanAktif;
    const cocokKataKunci =
      kunciBersih === '' ||
      resep.name.toLowerCase().includes(kunciBersih) ||
      resep.cuisine.toLowerCase().includes(kunciBersih);

    return cocokTersimpan && cocokKesulitan && cocokKataKunci;
  });

  const resetPencarianDanFilter = () => {
    setKataKunci('');
    setKesulitanAktif('Semua');
    setHanyaTersimpan(false);
  };

  const belumAdaTersimpan = hanyaTersimpan && resepTersimpan.length === 0;
  const ikonKosong = belumAdaTersimpan
    ? 'bookmark-outline'
    : 'restaurant-outline';
  const judulKosong = belumAdaTersimpan
    ? 'Belum ada resep tersimpan'
    : 'Resep tidak ditemukan';
  const pesanKosong = belumAdaTersimpan
    ? 'Tekan ikon bookmark pada kartu resep untuk menyimpannya di sini.'
    : hanyaTersimpan
      ? 'Tidak ada resep tersimpan yang cocok dengan pencarian atau filter kesulitan.'
      : 'Coba ubah kata kunci pencarian atau pilih tingkat kesulitan lain.';

  return (
    <View style={styles.layar}>
      <View style={styles.bagianAtas}>
        <View style={styles.header}>
          <Text style={styles.sapaan}>Halo, selamat datang 👋</Text>
          <Text style={styles.judul}>Temukan resep favoritmu</Text>
        </View>

        <View style={styles.kotakCari}>
          <Ionicons name="search" size={18} color={WARNA.teksRedup} />
          <TextInput
            value={kataKunci}
            onChangeText={setKataKunci}
            placeholder="Cari nama resep atau asal masakan..."
            placeholderTextColor={WARNA.teksRedup}
            style={styles.inputCari}
            returnKeyType="search"
            autoCorrect={false}
          />
          {kataKunci.length > 0 && (
            <Pressable
              onPress={() => setKataKunci('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <Ionicons name="close-circle" size={18} color={WARNA.teksRedup} />
            </Pressable>
          )}
        </View>

        <View style={styles.barisFilter}>
          <TombolFilter
            label="Semua"
            ikon="grid-outline"
            aktif={!hanyaTersimpan}
            onTekan={() => setHanyaTersimpan(false)}
          />
          <TombolFilter
            label={`Tersimpan (${resepTersimpan.length})`}
            ikon="bookmark-outline"
            aktif={hanyaTersimpan}
            onTekan={() => setHanyaTersimpan(true)}
          />
        </View>

        <View style={styles.barisFilter}>
          {PILIHAN_KESULITAN.map((pilihan) => {
            const aktif = kesulitanAktif === pilihan;
            return (
              <Pressable
                key={pilihan}
                onPress={() => setKesulitanAktif(pilihan)}
                style={[styles.chipFilter, aktif && styles.chipFilterAktif]}
                accessibilityRole="button"
                accessibilityState={{ selected: aktif }}
              >
                <Text
                  style={[
                    styles.teksChipFilter,
                    aktif && styles.teksChipFilterAktif,
                  ]}
                >
                  {pilihan}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.barisRingkasan}>
          <Text style={styles.teksJumlah}>
            Menampilkan {resepTersaring.length} dari {daftarResep.length} resep
          </Text>
          {resepTersimpan.length > 0 && (
            <View style={styles.infoTersimpan}>
              <Ionicons name="bookmark" size={14} color={WARNA.utama} />
              <Text style={styles.teksTersimpan}>
                {resepTersimpan.length} tersimpan
              </Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={resepTersaring}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.barisGrid}
        contentContainerStyle={styles.kontenDaftar}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <KartuResep
            resep={item}
            tersimpan={resepTersimpan.includes(item.id)}
            onToggleSimpan={() => toggleSimpan(item.id)}
            onTekan={() => router.push(`/resep/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.kosong}>
            <Ionicons name={ikonKosong} size={40} color={WARNA.teksRedup} />
            <Text style={styles.judulKosong}>{judulKosong}</Text>
            <Text style={styles.subjudulKosong}>{pesanKosong}</Text>
            {(kataKunci.length > 0 ||
              kesulitanAktif !== 'Semua' ||
              hanyaTersimpan) && (
              <Pressable
                onPress={resetPencarianDanFilter}
                style={styles.tombolReset}
              >
                <Text style={styles.teksTombolReset}>Reset Filter</Text>
              </Pressable>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layar: {
    flex: 1,
    backgroundColor: WARNA.latar,
  },
  bagianAtas: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  header: {
    marginBottom: 14,
  },
  sapaan: {
    fontSize: 14,
    color: WARNA.teksRedup,
    marginBottom: 4,
  },
  judul: {
    fontSize: 22,
    fontWeight: 'bold',
    color: WARNA.teks,
  },
  kotakCari: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARNA.kartu,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARNA.garis,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
    marginBottom: 12,
  },
  inputCari: {
    flex: 1,
    fontSize: 14,
    color: WARNA.teks,
    paddingVertical: 0,
  },
  barisFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  chipFilter: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: WARNA.kartu,
    borderWidth: 1,
    borderColor: WARNA.garis,
  },
  chipFilterAktif: {
    backgroundColor: WARNA.utama,
    borderColor: WARNA.utama,
  },
  teksChipFilter: {
    fontSize: 13,
    fontWeight: '600',
    color: WARNA.teksRedup,
  },
  teksChipFilterAktif: {
    color: '#FFFFFF',
  },
  barisRingkasan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teksJumlah: {
    fontSize: 13,
    color: WARNA.teksRedup,
  },
  infoTersimpan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  teksTersimpan: {
    fontSize: 13,
    fontWeight: '600',
    color: WARNA.utama,
  },
  kontenDaftar: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    flexGrow: 1,
  },
  barisGrid: {
    justifyContent: 'space-between',
  },
  kosong: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  judulKosong: {
    fontSize: 16,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 12,
    marginBottom: 6,
  },
  subjudulKosong: {
    fontSize: 13,
    color: WARNA.teksRedup,
    textAlign: 'center',
    lineHeight: 19,
  },
  tombolReset: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: WARNA.utama,
  },
  teksTombolReset: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
