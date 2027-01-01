import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { WARNA } from '@/constants/warna';

/**
 * Tombol filter berbentuk kapsul dengan ikon dan status aktif/tidak aktif.
 */
export default function TombolFilter({ label, ikon, aktif = false, onTekan }) {
  return (
    <Pressable
      onPress={onTekan}
      style={({ pressed }) => [
        styles.tombol,
        aktif && styles.tombolAktif,
        pressed && styles.tombolDitekan,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: aktif }}
      accessibilityLabel={label}
    >
      <Ionicons
        name={ikon}
        size={15}
        color={aktif ? '#FFFFFF' : WARNA.teksRedup}
      />
      <Text style={[styles.teks, aktif && styles.teksAktif]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: WARNA.kartu,
    borderWidth: 1,
    borderColor: WARNA.garis,
  },
  tombolAktif: {
    backgroundColor: WARNA.utama,
    borderColor: WARNA.utama,
  },
  tombolDitekan: {
    opacity: 0.85,
  },
  teks: {
    fontSize: 13,
    fontWeight: '600',
    color: WARNA.teksRedup,
  },
  teksAktif: {
    color: '#FFFFFF',
  },
});
