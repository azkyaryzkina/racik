import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WARNA } from '@/constants/warna';

/**
 * Menampilkan indikator memuat di tengah layar saat mengambil data dari API.
 */
export function LayarMemuat({ pesan = 'Memuat resep...' }) {
  return (
    <View style={styles.wadah}>
      <ActivityIndicator size="large" color={WARNA.utama} />
      <Text style={styles.teksMemuat}>{pesan}</Text>
    </View>
  );
}

/**
 * Menampilkan pesan kesalahan dan tombol Coba Lagi saat permintaan API gagal.
 */
export function LayarError({
  pesan = 'Terjadi kesalahan saat mengambil data.',
  onCobaLagi,
}) {
  return (
    <View style={styles.wadah}>
      <View style={styles.lingkaranIkon}>
        <Ionicons name="cloud-offline-outline" size={36} color={WARNA.favorit} />
      </View>
      <Text style={styles.judulError}>Gagal Memuat Data</Text>
      <Text style={styles.pesanError}>{pesan}</Text>
      {onCobaLagi ? (
        <Pressable
          onPress={onCobaLagi}
          style={({ pressed }) => [
            styles.tombolCobaLagi,
            pressed && styles.tombolDitekan,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Coba Lagi"
        >
          <Ionicons name="refresh" size={18} color="#FFFFFF" />
          <Text style={styles.teksTombol}>Coba Lagi</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wadah: {
    flex: 1,
    backgroundColor: WARNA.latar,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 32,
  },
  teksMemuat: {
    marginTop: 12,
    fontSize: 14,
    color: WARNA.teksRedup,
  },
  lingkaranIkon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  judulError: {
    fontSize: 17,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginBottom: 6,
    textAlign: 'center',
  },
  pesanError: {
    fontSize: 14,
    color: WARNA.teksRedup,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  tombolCobaLagi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: WARNA.utama,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  tombolDitekan: {
    opacity: 0.85,
  },
  teksTombol: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
