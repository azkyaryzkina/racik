import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { WARNA } from '@/constants/warna';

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
 * Menampilkan satu kartu resep dalam grid dua kolom.
 */
export default function KartuResep({
  resep,
  tersimpan = false,
  onToggleSimpan,
  onTekan,
}) {
  const totalWaktu = resep.prepTimeMinutes + resep.cookTimeMinutes;
  const warnaKesulitan = GAYA_KESULITAN[resep.difficulty] ?? {
    latar: WARNA.latarGambar,
    teks: WARNA.teksRedup,
  };

  return (
    <Pressable
      onPress={() => onTekan?.(resep)}
      style={({ pressed }) => [styles.kartu, pressed && styles.kartuDitekan]}
      accessibilityRole="button"
      accessibilityLabel={`Buka detail ${resep.name}`}
    >
      <View style={styles.wadahGambar}>
        <Image
          source={{ uri: resep.image }}
          style={styles.gambar}
          resizeMode="cover"
        />
        <Pressable
          onPress={(event) => {
            event?.stopPropagation?.();
            onToggleSimpan?.(resep.id);
          }}
          style={({ pressed }) => [
            styles.tombolBookmark,
            pressed && styles.tombolBookmarkDitekan,
          ]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            tersimpan
              ? `Hapus ${resep.name} dari tersimpan`
              : `Simpan ${resep.name}`
          }
        >
          <Ionicons
            name={tersimpan ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={tersimpan ? WARNA.utama : WARNA.teks}
          />
        </Pressable>
      </View>

      <View style={styles.isi}>
        <View>
          <View style={styles.barisLabel}>
            <View style={styles.labelAsal}>
              <Text style={styles.teksLabelAsal} numberOfLines={1}>
                {resep.cuisine}
              </Text>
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
                numberOfLines={1}
              >
                {resep.difficulty}
              </Text>
            </View>
          </View>

          <Text style={styles.nama} numberOfLines={2}>
            {resep.name}
          </Text>
        </View>

        <View style={styles.barisInfo}>
          <View style={styles.infoItem}>
            <Ionicons
              name="time-outline"
              size={14}
              color={WARNA.teksRedup}
            />
            <Text style={styles.teksInfo}>{totalWaktu} menit</Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="star" size={14} color={WARNA.bintang} />
            <Text style={styles.teksRating}>{resep.rating}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kartu: {
    width: '48%',
    backgroundColor: WARNA.kartu,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: WARNA.garis,
    overflow: 'hidden',
    marginBottom: 14,
  },
  kartuDitekan: {
    opacity: 0.9,
  },
  wadahGambar: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: WARNA.latarGambar,
  },
  gambar: {
    width: '100%',
    height: '100%',
  },
  tombolBookmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: WARNA.garis,
  },
  tombolBookmarkDitekan: {
    opacity: 0.75,
  },
  isi: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    gap: 10,
  },
  barisLabel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  labelAsal: {
    backgroundColor: WARNA.utamaMuda,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  teksLabelAsal: {
    fontSize: 11,
    fontWeight: '600',
    color: WARNA.utama,
  },
  labelKesulitan: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  teksLabelKesulitan: {
    fontSize: 11,
    fontWeight: '600',
  },
  nama: {
    fontSize: 15,
    fontWeight: 'bold',
    color: WARNA.teks,
    lineHeight: 20,
  },
  barisInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: WARNA.garis,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  teksInfo: {
    fontSize: 12,
    color: WARNA.teksRedup,
  },
  teksRating: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.teks,
  },
});
