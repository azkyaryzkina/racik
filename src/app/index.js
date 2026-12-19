import { ScrollView, StyleSheet, Text, View } from 'react-native';
import KartuResep from '@/components/KartuResep';
import { WARNA } from '@/constants/warna';
import { DAFTAR_RESEP } from '@/data/resep';

/**
 * Halaman utama aplikasi Racik yang menampilkan daftar resep dalam grid dua kolom.
 */
export default function Beranda() {
  return (
    <ScrollView
      style={styles.gulir}
      contentContainerStyle={styles.konten}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.sapaan}>Halo, selamat datang 👋</Text>
        <Text style={styles.judul}>Temukan resep favoritmu</Text>
      </View>

      <View style={styles.daftarGrid}>
        {DAFTAR_RESEP.map((resep) => (
          <KartuResep key={resep.id} resep={resep} />
        ))}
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
    padding: 16,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 16,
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
  daftarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
