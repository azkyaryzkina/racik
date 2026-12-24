import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import { WARNA } from '@/constants/warna';
import { ambilDetailResep, ambilResepBerdasarkanTag } from '@/lib/api';

const GAYA_KESULITAN = {
  Easy: {
    latar: WARNA.mudahLatar,
    teks: WARNA.mudahTeks,
  },
  Medium: {
    latar: WARNA.sedangLatar,
    teks: WARNA.sedangTeks,
  },
};

/**
 * Halaman detail resep yang mengambil data dari API berdasarkan parameter id,
 * menampilkan informasi lengkap resep serta daftar resep terkait berdasarkan tag pertama.
 */
export default function DetailResep() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const idResep = Array.isArray(id) ? id[0] : id;

  const [resep, setResep] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState('');
  const [resepTerkait, setResepTerkait] = useState([]);
  const [memuatTerkait, setMemuatTerkait] = useState(false);

  const muatDetail = useCallback(async () => {
    setMemuat(true);
    setPesanError('');
    setResepTerkait([]);

    try {
      const detail = await ambilDetailResep(idResep);
      setResep(detail);

      const tagUtama =
        Array.isArray(detail?.tags) && detail.tags.length > 0
          ? detail.tags[0]
          : null;

      if (tagUtama) {
        setMemuatTerkait(true);
        try {
          const daftarTag = await ambilResepBerdasarkanTag(tagUtama);
          const tersaring = daftarTag.filter(
            (item) => String(item.id) !== String(detail.id)
          );
          setResepTerkait(tersaring);
        } catch {
          setResepTerkait([]);
        } finally {
          setMemuatTerkait(false);
        }
      }
    } catch (error) {
      setPesanError(
        error instanceof Error
          ? error.message
          : 'Tidak dapat memuat detail resep.'
      );
    } finally {
      setMemuat(false);
    }
  }, [idResep]);

  useEffect(() => {
    muatDetail();
  }, [muatDetail]);

  if (memuat) {
    return <LayarMemuat pesan="Memuat detail resep..." />;
  }

  if (pesanError || !resep) {
    return (
      <LayarError
        pesan={pesanError || 'Resep tidak ditemukan.'}
        onCobaLagi={muatDetail}
      />
    );
  }

  const totalWaktu =
    (resep.prepTimeMinutes ?? 0) + (resep.cookTimeMinutes ?? 0);
  const warnaKesulitan = GAYA_KESULITAN[resep.difficulty] ?? {
    latar: WARNA.latarGambar,
    teks: WARNA.teksRedup,
  };
  const daftarBahan = Array.isArray(resep.ingredients) ? resep.ingredients : [];
  const daftarLangkah = Array.isArray(resep.instructions)
    ? resep.instructions
    : [];
  const tagPertama =
    Array.isArray(resep.tags) && resep.tags.length > 0 ? resep.tags[0] : null;

  return (
    <ScrollView
      style={styles.gulir}
      contentContainerStyle={styles.konten}
      showsVerticalScrollIndicator={false}
    >
      <Image
        source={{ uri: resep.image }}
        style={styles.gambarUtama}
        resizeMode="cover"
      />

      <View style={styles.bagianIsi}>
        <View style={styles.barisLabel}>
          <View style={styles.labelAsal}>
            <Text style={styles.teksLabelAsal}>{resep.cuisine}</Text>
          </View>
          <View
            style={[
              styles.labelKesulitan,
              { backgroundColor: warnaKesulitan.latar },
            ]}
          >
            <Text
              style={[
                styles.teksLabelKesulitan,
                { color: warnaKesulitan.teks },
              ]}
            >
              {resep.difficulty}
            </Text>
          </View>
          <View style={styles.labelRating}>
            <Ionicons name="star" size={14} color={WARNA.bintang} />
            <Text style={styles.teksRating}>{resep.rating}</Text>
          </View>
        </View>

        <Text style={styles.judulResep}>{resep.name}</Text>

        <View style={styles.kartuStatistik}>
          <View style={styles.itemStatistik}>
            <Ionicons name="time-outline" size={20} color={WARNA.utama} />
            <Text style={styles.nilaiStatistik}>{totalWaktu} mnt</Text>
            <Text style={styles.labelStatistik}>Waktu</Text>
          </View>

          <View style={styles.pemisahStatistik} />

          <View style={styles.itemStatistik}>
            <Ionicons name="people-outline" size={20} color={WARNA.utama} />
            <Text style={styles.nilaiStatistik}>{resep.servings} porsi</Text>
            <Text style={styles.labelStatistik}>Porsi</Text>
          </View>

          <View style={styles.pemisahStatistik} />

          <View style={styles.itemStatistik}>
            <Ionicons name="flame-outline" size={20} color={WARNA.utama} />
            <Text style={styles.nilaiStatistik}>
              {resep.caloriesPerServing} kkal
            </Text>
            <Text style={styles.labelStatistik}>Kalori/porsi</Text>
          </View>
        </View>

        <View style={styles.seksi}>
          <Text style={styles.judulSeksi}>Bahan-bahan ({daftarBahan.length})</Text>
          <View style={styles.kartuDaftar}>
            {daftarBahan.map((bahan, indeks) => (
              <View
                key={`${indeks}-${bahan}`}
                style={[
                  styles.barisBahan,
                  indeks === daftarBahan.length - 1 && styles.tanpaGarisBawah,
                ]}
              >
                <View style={styles.titikBahan} />
                <Text style={styles.teksBahan}>{bahan}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.seksi}>
          <Text style={styles.judulSeksi}>
            Langkah Memasak ({daftarLangkah.length})
          </Text>
          <View style={styles.kartuDaftar}>
            {daftarLangkah.map((langkah, indeks) => (
              <View
                key={`${indeks}-${langkah}`}
                style={[
                  styles.barisLangkah,
                  indeks === daftarLangkah.length - 1 && styles.tanpaGarisBawah,
                ]}
              >
                <View style={styles.nomorLangkah}>
                  <Text style={styles.teksNomorLangkah}>{indeks + 1}</Text>
                </View>
                <Text style={styles.teksLangkah}>{langkah}</Text>
              </View>
            ))}
          </View>
        </View>

        {tagPertama ? (
          <View style={styles.seksi}>
            <View style={styles.headerTerkait}>
              <Text style={[styles.judulSeksi, styles.judulSeksiTanpaBawah]}>
                Resep Terkait
              </Text>
              <Text style={styles.tagTerkait}>#{tagPertama}</Text>
            </View>

            {memuatTerkait ? (
              <Text style={styles.teksStatusTerkait}>
                Memuat resep terkait...
              </Text>
            ) : resepTerkait.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.daftarHorizontal}
              >
                {resepTerkait.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/resep/${item.id}`)}
                    style={({ pressed }) => [
                      styles.kartuTerkait,
                      pressed && styles.kartuTerkaitDitekan,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Buka resep terkait ${item.name}`}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={styles.gambarTerkait}
                      resizeMode="cover"
                    />
                    <View style={styles.isiTerkait}>
                      <Text style={styles.asalTerkait} numberOfLines={1}>
                        {item.cuisine}
                      </Text>
                      <Text style={styles.namaTerkait} numberOfLines={2}>
                        {item.name}
                      </Text>
                      <View style={styles.ratingTerkait}>
                        <Ionicons name="star" size={12} color={WARNA.bintang} />
                        <Text style={styles.teksRatingTerkait}>
                          {item.rating}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.teksStatusTerkait}>
                Belum ada rekomendasi resep terkait lainnya.
              </Text>
            )}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  gulir: {
    flex: 1,
    backgroundColor: WARNA.latar,
  },
  konten: {
    paddingBottom: 32,
  },
  gambarUtama: {
    width: '100%',
    height: 250,
    backgroundColor: WARNA.latarGambar,
  },
  bagianIsi: {
    padding: 16,
  },
  barisLabel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  labelAsal: {
    backgroundColor: WARNA.utamaMuda,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  teksLabelAsal: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.utama,
  },
  labelKesulitan: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  teksLabelKesulitan: {
    fontSize: 12,
    fontWeight: '600',
  },
  labelRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: WARNA.kartu,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: WARNA.garis,
  },
  teksRating: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.teks,
  },
  judulResep: {
    fontSize: 24,
    fontWeight: 'bold',
    color: WARNA.teks,
    lineHeight: 30,
    marginBottom: 16,
  },
  kartuStatistik: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARNA.kartu,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: WARNA.garis,
    paddingVertical: 14,
    marginBottom: 20,
  },
  itemStatistik: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  pemisahStatistik: {
    width: 1,
    height: 36,
    backgroundColor: WARNA.garis,
  },
  nilaiStatistik: {
    fontSize: 14,
    fontWeight: 'bold',
    color: WARNA.teks,
  },
  labelStatistik: {
    fontSize: 12,
    color: WARNA.teksRedup,
  },
  seksi: {
    marginBottom: 20,
  },
  judulSeksi: {
    fontSize: 17,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginBottom: 10,
  },
  judulSeksiTanpaBawah: {
    marginBottom: 0,
  },
  kartuDaftar: {
    backgroundColor: WARNA.kartu,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: WARNA.garis,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  barisBahan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: WARNA.garis,
  },
  titikBahan: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: WARNA.utama,
  },
  teksBahan: {
    flex: 1,
    fontSize: 14,
    color: WARNA.teks,
    lineHeight: 20,
  },
  barisLangkah: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: WARNA.garis,
  },
  nomorLangkah: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: WARNA.utamaMuda,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  teksNomorLangkah: {
    fontSize: 12,
    fontWeight: 'bold',
    color: WARNA.utama,
  },
  teksLangkah: {
    flex: 1,
    fontSize: 14,
    color: WARNA.teks,
    lineHeight: 21,
  },
  tanpaGarisBawah: {
    borderBottomWidth: 0,
  },
  headerTerkait: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tagTerkait: {
    fontSize: 13,
    fontWeight: '600',
    color: WARNA.utama,
  },
  teksStatusTerkait: {
    fontSize: 13,
    color: WARNA.teksRedup,
  },
  daftarHorizontal: {
    gap: 12,
    paddingRight: 4,
  },
  kartuTerkait: {
    width: 164,
    backgroundColor: WARNA.kartu,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARNA.garis,
    overflow: 'hidden',
  },
  kartuTerkaitDitekan: {
    opacity: 0.9,
  },
  gambarTerkait: {
    width: '100%',
    height: 104,
    backgroundColor: WARNA.latarGambar,
  },
  isiTerkait: {
    padding: 10,
    gap: 4,
  },
  asalTerkait: {
    fontSize: 11,
    fontWeight: '600',
    color: WARNA.utama,
  },
  namaTerkait: {
    fontSize: 13,
    fontWeight: 'bold',
    color: WARNA.teks,
    lineHeight: 18,
    minHeight: 36,
  },
  ratingTerkait: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  teksRatingTerkait: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.teks,
  },
});
