/**
 * js/bta/metin-olcegi.js — İşletim sistemi metin ölçeği farkındalığı
 * Kaynak: Modern Web Guidance → accessibility/respect-os-text-scale
 * ---------------------------------------------------------------------------
 * KURAL: Ölçeği BİZ uygulamayız. `<meta name="text-scale" content="scale">`
 * opt-in'i ile tarayıcı kök font-size'ı kendisi büyütür. Burada yalnız
 * `env(preferred-text-scale)` DEĞERİNİ okuruz (uygulamayız) — böylece
 * çift ölçekleme olmaz, ama düzen metin büyüklüğüne göre kendini ayarlayabilir.
 *
 * Kullanım alanı: sabit yükseklikli şeritlerde (ör. üst duyuru bandı) metin
 * %200'e çıkarsa taşmayı önlemek için satır sayısını artırmak.
 */

/** @returns {number} 1 = normal, 1.3 = %130 gibi */
export function metinOlcegi() {
  if (typeof CSS === 'undefined' || !CSS.supports?.('font-size', '1rem * env(preferred-text-scale)')) {
    return 1;
  }
  const sonda = document.createElement('div');
  sonda.style.cssText =
    'position:absolute;visibility:hidden;pointer-events:none;font-size:calc(1rem * env(preferred-text-scale, 1))';
  document.body.append(sonda);
  const olcek = parseFloat(getComputedStyle(sonda).fontSize) / 16;
  sonda.remove();
  return Number.isFinite(olcek) && olcek > 0 ? olcek : 1;
}

/**
 * Büyük metin ölçeğinde düzeni gevşetir: <html data-metin-olcegi="buyuk">.
 * CSS tarafı bu niteliğe göre sabit yükseklikleri esnetir.
 */
export function metinOlceginiUygula() {
  const olcek = metinOlcegi();
  if (olcek >= 1.25) document.documentElement.setAttribute('data-metin-olcegi', 'buyuk');
  else document.documentElement.removeAttribute('data-metin-olcegi');
  return olcek;
}
