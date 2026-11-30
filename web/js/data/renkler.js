/**
 * js/data/renkler.js — Renk kataloğu (saf veri, DOM yok)
 * 13 renk: 2 standart (Kraft, Beyaz) + 11 özel renk.
 * `standart: true` → kısıtlı ölçülerde de sunulur.
 */
export const RENKLER = Object.freeze([
  { id: 'kraft', ad: 'Kraft (Doğal)', hex: '#c9a06b', kenar: '#ad8a5c', yazi: '#1d1b18', standart: true },
  { id: 'beyaz', ad: 'Beyaz', hex: '#ffffff', kenar: '#dbdbdb', yazi: '#1d1b18', standart: true },
  { id: 'siyah', ad: 'Siyah', hex: '#1b1b1b', kenar: '#171717', yazi: '#ffffff', standart: false },
  { id: 'kirmizi', ad: 'Kırmızı', hex: '#c62828', kenar: '#aa2222', yazi: '#ffffff', standart: false },
  { id: 'bordo', ad: 'Bordo', hex: '#5e1024', kenar: '#510e1f', yazi: '#ffffff', standart: false },
  { id: 'lacivert', ad: 'Lacivert', hex: '#1c2a52', kenar: '#182447', yazi: '#ffffff', standart: false },
  { id: 'mavi', ad: 'Mavi', hex: '#2a64c4', kenar: '#2456a9', yazi: '#ffffff', standart: false },
  { id: 'yesil', ad: 'Yeşil', hex: '#2e7d4f', kenar: '#286c44', yazi: '#ffffff', standart: false },
  { id: 'sari', ad: 'Sarı', hex: '#e8b923', kenar: '#c89f1e', yazi: '#1d1b18', standart: false },
  { id: 'turuncu', ad: 'Turuncu', hex: '#e8731a', kenar: '#c86316', yazi: '#1d1b18', standart: false },
  { id: 'pembe', ad: 'Pembe', hex: '#f2a7c3', kenar: '#d090a8', yazi: '#1d1b18', standart: false },
  { id: 'fusya', ad: 'Fuşya', hex: '#c2185b', kenar: '#a7154e', yazi: '#ffffff', standart: false },
  { id: 'mor', ad: 'Mor', hex: '#6a3fa0', kenar: '#5b368a', yazi: '#ffffff', standart: false },
]);

export const VARSAYILAN_RENK = RENKLER[0];

/** Yalnızca standart renkler (Kraft, Beyaz). */
export function standartRenkler() {
  return RENKLER.filter((r) => r.standart);
}

/** id ile renk; bulunamazsa varsayılan. */
export function renkBul(id) {
  return RENKLER.find((r) => r.id === id) ?? VARSAYILAN_RENK;
}

/**
 * Bir rengin fiyat varyantı: kraft → 'kraft', beyaz → 'beyaz', diğerleri → 'renkli'.
 * Böylece renk ile fiyat matrisi arasındaki bağ tek yerde durur.
 */
export function renkVaryanti(renkId) {
  if (renkId === 'kraft') return 'kraft';
  if (renkId === 'beyaz') return 'beyaz';
  return 'renkli';
}
