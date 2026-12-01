/*
 * Footer bağlantılarının bölüm içindeki seçimi (K-22): bağlantı sayfayı bölüme kaydırırken (Lenis
 * anchors) aynı anda bu olayı yollar, bölüm o hizmetin sekmesini ya da o paketi öne getirir.
 */
export const SELECT_SERVICE = "cd:select-service";
export const SELECT_PACKAGE = "cd:select-package";

export function select(name: string, index: number) {
  window.dispatchEvent(new CustomEvent<number>(name, { detail: index }));
}
