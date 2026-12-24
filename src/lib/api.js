const BASE_URL = 'https://dummyjson.com';

/**
 * Mengambil data JSON dari endpoint DummyJSON dengan pemeriksaan response.ok.
 */
async function ambilJson(path, pesanDefault) {
  const response = await fetch(`${BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`${pesanDefault} (HTTP ${response.status})`);
  }

  return response.json();
}

/**
 * Mengambil daftar resep dari endpoint GET /recipes.
 */
export async function ambilDaftarResep() {
  const data = await ambilJson('/recipes', 'Gagal memuat daftar resep');
  return Array.isArray(data?.recipes) ? data.recipes : [];
}

/**
 * Mengambil detail satu resep berdasarkan ID dari endpoint GET /recipes/{id}.
 */
export async function ambilDetailResep(id) {
  if (!id) {
    throw new Error('ID resep tidak valid.');
  }

  return ambilJson(
    `/recipes/${encodeURIComponent(String(id))}`,
    'Gagal memuat detail resep'
  );
}

/**
 * Mengambil daftar resep berdasarkan tag dari endpoint GET /recipes/tag/{tag}.
 */
export async function ambilResepBerdasarkanTag(tag) {
  if (!tag) {
    return [];
  }

  const data = await ambilJson(
    `/recipes/tag/${encodeURIComponent(String(tag))}`,
    'Gagal memuat resep terkait'
  );
  return Array.isArray(data?.recipes) ? data.recipes : [];
}
