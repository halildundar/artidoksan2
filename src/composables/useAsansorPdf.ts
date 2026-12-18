import { ref } from 'vue';
import { getAsansor, type Asansor } from '@/services/asansorService';
import { getSmmFirmalari } from '@/services/smmFirmaService';
import { getFirma } from '@/services/firmaService';
import { uploadDosya, createDosyaLinkleri } from '@/services/dosyaService';
import { asansorPdfBlob, asansorDosyaSlotlari } from '@/utils/denetimPdf';
import { asansorSemaCizimleri } from '@/utils/semaPdf';
import { asansorJson } from '@/utils/asansorJson';

// Asansör bilgi raporu: asansörün tüm bilgileri tablo düzeniyle PDF'e dökülür, yüklenir ve paylaşılabilir
// (7 gün geçerli) indirme linki popup'ı (LinkPopup) için durum üretilir — asansör bilgi popup'ı ve
// asansör detay sayfası ortak kullanır.
export function useAsansorPdf() {
  const pdfAcik = ref(false);
  const pdfUrl = ref('');
  const pdfHata = ref('');
  const pdfDosyaAdi = ref('Asansor-Bilgileri.pdf');

  // Asansör JSON dosyası: oluşturulur, yüklenir, kısa indirme linki popup'ta (LinkPopup) verilir
  const jsonAcik = ref(false);
  const jsonUrl = ref('');
  const jsonHata = ref('');
  async function jsonOlustur(asansorKaydi: Asansor | null) {
    if (!asansorKaydi) return;
    jsonAcik.value = true;
    jsonUrl.value = '';
    jsonHata.value = '';
    try {
      // Ekrandaki kopya eski kalmış olabilir: asansör, firma ve SMM havuzu kaydı sunucudan taze okunur
      const a = await getAsansor(asansorKaydi._id).catch(() => asansorKaydi);
      const ad = `Asansor-${(a.seriNo || a.yapiRuhsatNo || 'Bilgileri').replace(/[\/:*?"<>|\s]+/g, '-')}.json`;
      const firmaId = typeof a.firmaId === 'object' && a.firmaId ? a.firmaId._id : (a.firmaId as string | null);
      const firma = firmaId ? await getFirma(firmaId).catch(() => null) : null;
      // Firmanın güncel SMM firması önce gelir; asansördeki eski seçim yalnız firmada SMM yoksa kullanılır
      const smmId = firma?.smmFirmaId || a.smmFirmaId || null;
      const havuz = smmId ? ((await getSmmFirmalari().catch(() => [])).find((x) => x._id === smmId) ?? null) : null;
      const icerik = JSON.stringify(asansorJson(a, firma, havuz), null, 2);
      const slot = await uploadDosya(new File([icerik], ad, { type: 'application/json' }));
      const linkler = await createDosyaLinkleri([slot], true);
      jsonUrl.value = linkler[slot.dosyaAnahtari];
    } catch (e) {
      jsonHata.value = e instanceof Error ? e.message : 'JSON oluşturulamadı';
    }
  }

  async function pdfOlustur(a: Asansor | null) {
    if (!a) return;
    pdfAcik.value = true;
    pdfUrl.value = '';
    pdfHata.value = '';
    try {
      // Asansörün firması (firma + SMM bilgileri) raporda yer alır; alınamazsa firmasız devam edilir
      const firmaId = typeof a.firmaId === 'object' && a.firmaId ? a.firmaId._id : (a.firmaId as string | null);
      const firma = firmaId ? await getFirma(firmaId).catch(() => null) : null;
      const slotlar = asansorDosyaSlotlari(a, firma);
      const linkler = slotlar.length
        ? await createDosyaLinkleri(slotlar.map((s) => ({ dosyaAnahtari: s.dosyaAnahtari, dosyaAdi: s.dosyaAdi })))
        : {};
      const blob = await asansorPdfBlob({ asansor: a, firma, linkler, semalar: asansorSemaCizimleri(a) });
      const ad = `Asansor-${(a.seriNo || a.yapiRuhsatNo || 'Bilgileri').replace(/[\/:*?"<>|\s]+/g, '-')}.pdf`;
      pdfDosyaAdi.value = ad;
      const slot = await uploadDosya(new File([blob], ad, { type: 'application/pdf' }));
      const pdfLinkler = await createDosyaLinkleri([slot], true);
      pdfUrl.value = pdfLinkler[slot.dosyaAnahtari];
    } catch (e) {
      pdfHata.value = e instanceof Error ? e.message : 'PDF oluşturulamadı';
    }
  }

  return { pdfAcik, pdfUrl, pdfHata, pdfDosyaAdi, pdfOlustur, jsonAcik, jsonUrl, jsonHata, jsonOlustur };
}
