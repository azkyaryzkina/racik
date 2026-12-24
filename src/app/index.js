import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import { WARNA } from '@/constants/warna';
import { ambilDaftarResep } from '@/lib/api';

const PILIHAN_KESULITAN = ['Semua', 'Easy', 'Medium'];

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
  const [resepTersimpan, setResepTersimpan] = useState([]);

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

  if (memuat) {
    return <LayarMemuat pesan="Memuat daftar resep..." />;
  }

  if (pesanError) {
    return <LayarError pesan={pesanError} onCobaLagi={muatDaftarResep} />;
  }

  const toggleSimpan = (id) => {
    setResepTersimpan((sebelumnya) =>
      sebelumnya.includes(id)
        ? sebelumnya.filter((itemId) => itemId !== id)
        : [...sebelumnya, id]
    );
  };

  const kunciBersih = kataKunci.trim().toLowerCase();
  const resepTersaring = daftarResep.filter((resep) => {
    const cocokKesulitan =
      kesulitanAktif === 'Semua' || resep.difficulty === kesulitanAktif;
    const cocokKataKunci =
      kunciBersih === '' ||
      resep.name.toLowerCase().includes(kunciBersih) ||
      resep.cuisine.toLowerCase().includes(kunciBersih);

    return cocokKesulitan && cocokKataKunci;
  });

  const resetPencarianDanFilter = () => {
    setKataKunci('');
    setKesulitanAktif('Semua');
  };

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
            <Ionicons
              name="restaurant-outline"
              size={40}
              color={WARNA.teksRedup}
            />
            <Text style={styles.judulKosong}>Resep tidak ditemukan</Text>
            <Text style={styles.subjudulKosong}>
              Coba ubah kata kunci pencarian atau pilih tingkat kesulitan lain.
            </Text>
            {(kataKunci.length > 0 || kesulitanAktif !== 'Semua') && (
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
