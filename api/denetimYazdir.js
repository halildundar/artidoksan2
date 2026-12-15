import express from 'express';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { Denetim } from './denetim.js';
import { kayitKorumasi } from './gorunurluk.js';
import { Denetci } from './denetciler.js';
import { AksamBelgesi } from './katalog.js';
import { buildObjectKey, putObject } from './storage.js';
import {
  isBaslat, aktifTopluIs, tescildeAktifIsVar, isIptal, tescilIsleri,
} from './yazdirKuyruk.js';
import {
  sablonDoldur, convertDocxToPdf, topluPdfCevir, kaynakOzeti, sablonVerisi, anahtarlariSil,
  slotOlustur, aksamGrubu, bos, tarihStr, ceModulKodu, MODUL_METIN, MAKINA_KONUMU_ETIKET,
  TEMPLATES_DIR, DOCX_MIME, isaretlenecekCheckboxTagleri,
} from './yazdir.js';

// Denetim > Yazdır: Modül G dosya listesi. Tescil Yazdır'ın altyapısı
// (kuyruk, iki aşamalı toplu üretim, kaynak özeti ile atlama, ilerleme
// paneli) aynen kullanılır; kalem listesi ve şablon verisi denetime özgüdür.
// Şablonlar: templates/tuv-temp1 (TÜV formları) ve templates/ce-td-temp1
// (CE teknik dosya). `hazir: false` olan şablonların alan eşlemesi sonraki
// adımda eklenecek (listede görünür, yazdırılamaz).
const TUV = 'tuv-temp1';
const CE = 'ce-td-temp1';
// Seçilebilir şablon setleri (değer = templates/ altındaki klasör)
export const TEKNIK_DOSYA_SETLERI = [{ deger: 'ce-td-temp1', etiket: 'Teknik Dosya 1' }];
export const TUV_FORMS_SETLERI = [{ deger: 'tuv-temp1', etiket: 'Tüv Forms 1' }];
const setSecimi = (secim, setler, varsayilan) => (setler.some((s) => s.deger === secim) ? secim : varsayilan);

// Beyan şablonu denetimin modülüne göre seçilir. Çift NoBo bloklu "B VE E" şablonu
// yalnız Modül E'de kullanılır (E beyanı dayanak B belgesini de gösterir); Modül B
// dahil diğerleri tek NoBo alanlı 7.1 şablonunu kullanır (kullanıcı kararı, 30 Kas 2026)
function abBeyaniDosyasi({ denetim }) {
  return ceModulKodu(denetim.modul) === 'E' ? '7-AB UYGUNLUK BEYANI B VE E.docx' : '7.1-AB UYGUNLUK BEYANI G VE H.docx';
}

// Risk analizinin gerekli olup olmadığı asansör ölçülerinden hesaplanır
// (AsansorDetayPage'deki kuyuDipRiskVar / kuyuUstRiskVar / makineDairesiRiskVar ile aynı kurallar).
// Ölçüler değişip risk ortadan kalkarsa o analizin seçili maddeleri de rapordan çıkar.
function riskDurumu(a) {
  const nedenler = { dip: [], ust: [], makine: [], kapi: [] };
  const sonuc = () => ({ dip: nedenler.dip.length > 0, ust: nedenler.ust.length > 0, makine: nedenler.makine.length > 0, kapi: nedenler.kapi.length > 0, nedenler });
  if (!a) return sonuc();
  const sayi = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
  const hiz = sayi(a.hiz);
  const sonParca = (str) => { const p = String(str ?? '').split('x'); return Number(p[p.length - 1]); };

  const kabinAlt = sayi(a.kuyuDipKabinEnAltNokta), b = sayi(a.kuyuDipBosluk), s = sayi(a.kuyuDipTamponStroke);
  const durmaSonCm = sonParca(a.kuyuDipDurmaAlani);
  if (kabinAlt !== null && b !== null && s !== null && hiz !== null && Number.isFinite(durmaSonCm) && a.kuyuDipDurmaAlani) {
    const sonHareketMm = b + s + 0.035 * hiz * hiz * 1000;
    const etek = sayi(a.kuyuDipEtekSaciTabanMesafe), iv = sayi(a.kuyuDipIvOlcusu);
    if ((kabinAlt - sonHareketMm) / 10 < durmaSonCm) nedenler.dip.push('durma');
    if (etek !== null && etek - sonHareketMm < 0) nedenler.dip.push('etek');
    if (iv !== null && iv - sonHareketMm < 0) nedenler.dip.push('iv');
  }

  const kb = sayi(a.kuyuDipKarsiBosluk), ks = sayi(a.kuyuDipKarsiStroke);
  if (kb !== null && ks !== null && hiz !== null) {
    const sh = kb + ks + 0.035 * hiz * hiz * 1000;
    const durmaSonMm = sonParca(a.kuyuUstDurmaAlani) * 10;
    const kork = sayi(a.kuyuUstKorkulukMesafe), susp = sayi(a.kuyuUstSuspansiyonMesafe), ustDurma = sayi(a.kuyuUstKabinUstDurma);
    if (kork !== null && kork - sh < 300) nedenler.ust.push('korkuluk');
    if (susp !== null && susp - sh < 500) nedenler.ust.push('susp');
    if (ustDurma !== null && Number.isFinite(durmaSonMm) && ustDurma - sh - durmaSonMm < 0) nedenler.ust.push('durma');
  }

  // Alçak durak kapıları: herhangi bir durağın kapı yüksekliği 2000 mm altındaysa (durakta değer yoksa giriş kapısı
  // yüksekliği esas alınır)
  {
    const giris = sayi(a.giris1KapiYukseklik);
    const duraklar = a.katYukseklikleri ?? [];
    const yukseklikler = duraklar.length
      ? duraklar.map((d) => sayi(d.kapiYuksekligi) ?? giris)
      : [giris];
    if (yukseklikler.some((y) => y !== null && y < 2000)) nedenler.kapi.push('alcak');
  }

  if (a.makinaKonumu === 'MR') {
    const c = sayi(a.makineDairesiCalismaYuksekligi), g = sayi(a.makineDairesiGecisYuksekligi), k = sayi(a.makineDairesiKapiYuksekligi);
    if (c !== null && c < 2100) nedenler.makine.push('calisma');
    if (g !== null && g < 1800) nedenler.makine.push('gecis');
    if (k !== null && k < 2000) nedenler.makine.push('kapi');
  }
  return sonuc();
}

// 20.Risk Analiz Formu: her risk analizi için başlık, tehlikeli durum ve olası etki metinleri
// (Türkçe / İngilizce). Tehlikeli durum ve etki, o analizi gerektiren ölçülere göre otomatik seçilir.
const RISK_ETKILERI = {
  bas: ['Bakım, arıza ve kurtarma esnasında kişinin başını çarpma neticesinde ciddi yaralanması veya ölüm', 'Serious injury or death due to head impact during maintenance, breakdown and rescue'],
  sikisma: ['Kabin altında/üstünde çalışan kişinin sıkışması veya ezilmesi neticesinde ciddi yaralanması veya ölüm', 'Serious injury or death due to a person working under/above the car being trapped or crushed'],
  makine: ['Makine dairesinde çalışma ve hareket esnasında kişinin başını çarpması neticesinde yaralanma', 'Injury due to head impact while working and moving in the machine room'],
};
const RISK_METINLERI = {
  dip: {
    baslik: ['Kuyu dibi (kabin altı) risk analizi', 'Pit (under car) risk analysis'],
    nedenler: {
      durma: ['Kabin en alçak konumundayken kabin altı ile çukur tabanı arasında durma (sığınma) alanının yetersiz olması', 'Insufficient refuge space between the underside of the car and the pit floor when the car is at its lowest position'],
      etek: ['Etek sacı ucu ile çukur tabanı arasındaki mesafenin yetersiz olması', 'Insufficient clearance between the toe guard (apron) end and the pit floor'],
      iv: ['Çukurdaki ekipman ile kabin arasındaki serbest mesafenin yetersiz olması', 'Insufficient free clearance between the equipment in the pit and the car'],
    },
    etki: { durma: 'sikisma', etek: 'sikisma', iv: 'sikisma' },
  },
  ust: {
    baslik: ['Kuyu üstü (kabin üstü) risk analizi', 'Well top (car roof) risk analysis'],
    nedenler: {
      korkuluk: ['Kabin üstü korkuluğu ile kuyu tavanı arasındaki mesafenin yetersiz olması', 'Insufficient clearance between the car roof balustrade and the well ceiling'],
      susp: ['Süspansiyon elemanları ile kuyu tavanı arasındaki mesafenin yetersiz olması', 'Insufficient clearance between the suspension means and the well ceiling'],
      durma: ['Kabin en üst konumundayken kabin üstünde durma (sığınma) alanının yetersiz olması', 'Insufficient refuge space on the car roof when the car is at its highest position'],
    },
    etki: { korkuluk: 'bas', susp: 'bas', durma: 'sikisma' },
  },
  makine: {
    baslik: ['Makine dairesi risk analizi', 'Machine room risk analysis'],
    nedenler: {
      calisma: ["Makine dairesi çalışma alanı yüksekliğinin 2,10 m'den düşük olması", 'Working area height in the machine room is lower than 2,10 m'],
      gecis: ["Makine dairesi geçiş (hareket) alanı yüksekliğinin 1,80 m'den düşük olması", 'Clear height for movement in the machine room is lower than 1,80 m'],
      kapi: ["Makine dairesi giriş kapısı yüksekliğinin 2,00 m'den düşük olması", 'Machine room access door height is lower than 2,00 m'],
    },
    etki: { calisma: 'makine', gecis: 'makine', kapi: 'makine' },
  },
  kapi: {
    baslik: ['Alçak durak kapıları risk analizi', 'Low landing doors risk analysis'],
    nedenler: {
      alcak: ["Durak kapılarının net yüksekliğinin 2,00 m'den düşük olması", 'Landing door clear height is lower than 2,00 m'],
    },
    etki: { alcak: 'bas' },
  },
};

// Form yayım tarihi: denetim yılının Ocak ayının ilk 10 gününden biri (denetime göre sabit, rastgele görünür)
function riskYayimTarihi(denetim) {
  const yil = new Date(denetim.denetimTarihi ?? Date.now()).getFullYear();
  const gun = 1 + (parseInt(String(denetim._id).slice(-6), 16) % 10);
  return `${String(gun).padStart(2, '0')}.01.${yil}`;
}

// 20.Risk Analiz Formu şablon alanları (denetim ve tescil yazdırması ortak kullanır)
function riskFormAlanlari(asansor, grup, veri, yayimTarihi) {
  const f = riskFormMetinleri(asansor, grup);
  return {
    ...veri,
    risk_analiz_kabinust: f.baslikTr,
    risk_analiz_en_kabinust: f.baslikEn,
    'risk_analiz_içerik_tanımı': f.baslikTr,
    risk_analiz_icerik_tanimi_ingilizce: f.baslikEn,
    tehlikeli_durum_kabinust: f.durumTr,
    tehlikeli_durum_en_kabinust: f.durumEn,
    tehlikeli_durum_aciklamas: f.durumTr,
    tehlikeli_durum_aciklamasi: f.durumTr,
    tehlikeli_durum_aciklamasi_ingilizce: f.durumEn,
    olasi_etki: `${f.etkiTr}\n${f.etkiEn}`,
    uygulma_maddeleri: veri[`risk_cozum_${grup}`] ?? '',
    yayim_tarih_kabinust: yayimTarihi,
    yayim_tarih: yayimTarihi,
    // Güncellik özetine girsin diye (resim eklenip çıkarılınca belge eskir)
    risk_resim_anahtarlari: riskResimAnahtarlari(asansor, grup).join(','),
  };
}

// Gerçekleşen nedenlere göre form metinleri (birden çok neden varsa maddeler alt alta)
function riskFormMetinleri(asansor, grup) {
  const m = RISK_METINLERI[grup];
  const nedenler = riskDurumu(asansor).nedenler[grup];
  const liste = (idx) => nedenler.map((n) => m.nedenler[n][idx]);
  const etkiler = [...new Set(nedenler.map((n) => m.etki[n]))].map((k) => RISK_ETKILERI[k]);
  const birlestir = (dizi) => (dizi.length > 1 ? dizi.map((t) => `- ${t}`).join('\n') : dizi.join(''));
  return {
    baslikTr: m.baslik[0],
    baslikEn: m.baslik[1],
    durumTr: birlestir(liste(0)),
    durumEn: birlestir(liste(1)),
    etkiTr: birlestir(etkiler.map((e) => e[0])),
    etkiEn: birlestir(etkiler.map((e) => e[1])),
  };
}

// Asansörde risk analizi gerekli olan gruplarının seçili maddeleri
const riskSecimleri = (asansor, gruplar = ['dip', 'ust', 'makine', 'kapi']) => {
  const r = riskDurumu(asansor);
  const var_ = (g) => r[g] && gruplar.includes(g);
  return [
    ...(var_('dip') ? asansor.kuyuDibiRiskMaddeleri ?? [] : []),
    ...(var_('ust') ? asansor.kuyuUstuRiskMaddeleri ?? [] : []),
    ...(var_('makine') ? asansor.makineDairesiRiskMaddeleri ?? [] : []),
    ...(var_('kapi') ? asansor.alcakKapiRiskMaddeleri ?? [] : []),
  ].filter((m) => m?.metin);
};

// `kosul` tanımlı kalem yalnız koşul sağlanınca listelenir/yazdırılır
const kalemAktif = (k, baglam) => !k.kosul || k.kosul(baglam);
// Modul B: Tip Projeler alanında seçilen Certificate Annex formları (ce-td-temp1), seçim sırasıyla,
// 14.n numarasıyla LİSTENİN SONUNDA yer alır (kullanıcı kararı, 3 Ara 2026; eskiden 9.3.n idi)
function annexKalemleri(baglam) {
  if (ceModulKodu(baglam.denetim.modul) !== 'B') return [];
  const secenekler = new Map((baglam.annexler ?? []).map((a) => [a.etiket, a]));
  return (baglam.denetim.certificateAnnexler ?? [])
    .filter((etiket) => secenekler.has(etiket))
    .map((etiket, i) => ({
      no: `14.${i + 1}`,
      kod: `certificate-annex-${i + 1}`,
      ad: `Certificate Annex For Modul B (${etiket})`,
      tip: 'sablon',
      klasor: CE,
      dosya: secenekler.get(etiket).dosya,
    }));
}

// 12.11 UCM/ACOP: asansörde seçili çözüm türüne göre ilgili tüm aksam belgeleri
// 12.11.1, 12.11.2, ... olarak (adlarıyla) art arda eklenir
// UCM/ACOP çözüm türü: kayıtlı değilse motor freni satırı varsa "kart-motor-fren", yoksa "kart-reg-fren"
const ucmTuru = (asansor) => asansor?.ucmAcopTuru
  ?? (asansor?.ucmAcopHizRegulatoruFrenIle === false && (asansor?.guvenlikAksamlari ?? []).some((s) => s.slot === 'ucm_acop') ? 'kart-motor-fren' : 'kart-reg-fren');

function ucmKalemleri(asansor) {
  const tur = ucmTuru(asansor);
  const parcalar = tur === 'kart-motor-fren'
    ? [['MAIN BOARD', ['kontrol_karti']], ['MOTOR BRAKE', ['ucm_acop']]]
    : [['MAIN BOARD', ['kontrol_karti']], ['OVERSPEED GOVERNER', ['hiz_regulatoru']], ['BRAKE', ['fren']]];
  return parcalar.map(([ad, slotlar], i) => ({
    no: `12.11.${i + 1}`,
    kod: `sc-ucm-${i + 1}`,
    ad: `Safety Comp. ASCENDING OVERSPEED PROTECTION ${i + 1} - ${ad}`,
    tip: 'aksam',
    slotlar,
  }));
}

const aktifKalemler = (baglam) => {
  const sonuc = [];
  for (const k of DENETIM_G_KALEMLERI) {
    if (k.kod === 'sc-ucm') { sonuc.push(...ucmKalemleri(baglam.asansor)); continue; }
    if (kalemAktif(k, baglam)) sonuc.push(k);
  }
  // Certificate Annex formları (14.n) listenin EN ALTINDA
  sonuc.push(...annexKalemleri(baglam));
  return sonuc;
};

export const DENETIM_G_KALEMLERI = [
  { no: '1', kod: 'application-form', ad: 'Application Form', tip: 'sablon', klasor: TUV, dosya: '1.APPLICATION FROM.docx' },
  { no: '2', kod: 'building-permit', ad: 'Building Permit', tip: 'dosya' },
  { no: '3', kod: 'checklist', ad: 'Checklist', tip: 'sablon', klasor: TUV, dosya: '3.CHECKLIST.docx' },
  { no: '4', kod: 'inspection-report', ad: 'Elevator Inspectation Report', tip: 'sablon', klasor: TUV, dosya: '4.ELEVATOR INSPECTION REPORT.docx' },
  { no: '5', kod: 'calculations', ad: 'Calculations and Constructions', tip: 'dosya' },
  // Tescildeki AB Uygunluk Beyanı ile aynı şablon/doldurma: G ve H1 için 7.1, diğerleri için 7
  { no: '6', kod: 'declaration', ad: 'Declaration of Confirmity', tip: 'sablon', klasor: 'tescil-temp1', dosyaFn: abBeyaniDosyasi },
  { no: '7', kod: 'photo', ad: 'Photo', tip: 'sablon', klasor: CE, dosya: '7.Photo.docx' },
  { no: '8', kod: 'technical-descriptions', ad: 'Technical Descriptions and Manuals', tip: 'sablon', klasor: CE, dosya: '8.Technical Descriptions and Manuals.docx' },
  { no: '9.1', kod: 'project-service-contract', ad: 'Project Service Contract', tip: 'dosya', altBilgi: 'SMM firması belgeleri' },
  { no: '9.2', kod: 'engineers-competency', ad: 'Engineers Competency Certificates', tip: 'dosya' },
  // 9.3 Type Projects Calculations and Constructions: Modül B denetimine özel (denetimde yüklenen Tip Projeler);
  // yüklenen dosyalar listelenir ve "Tümünü İndir" ZIP'ine dahil edilir. Certificate Annex formları (9.3.n) bunun altında
  { no: '9.3', kod: 'type-projects', ad: 'Type Projects Calculations and Constructions', tip: 'dosya', opsiyonel: true, kosul: ({ denetim }) => ceModulKodu(denetim.modul) === 'B' },
  { no: '10', kod: 'contract', ad: 'Contract', tip: 'sablon', klasor: TUV, dosya: '10.CONTRACT.docx' },
  { no: '11', kod: 'technical-file-report', ad: 'Technical File Report For Elevator', tip: 'sablon', klasor: TUV, dosya: '11.TECHNICAL FILE REPORT FOR ELEVATOR.docx' },
  // Teknik dosya soru formu: kurulum verisi ↔ teknik dosya verisi karşılaştırması + güvenlik komponentleri tablosu
  { no: '11.1', kod: 'technical-questionnaire', ad: 'Questionnaire For Technical File', tip: 'sablon', klasor: TUV, dosya: 'QUESTIONNERY FOR TECHNICAL FILE.docx' },
  { no: '12.1', kod: 'sc-car-buffer', ad: 'Safety Comp. CAR BUFFER', tip: 'aksam', slotlar: ['kabin_tamponu'] },
  { no: '12.2', kod: 'sc-cw-buffer', ad: 'Safety Comp. COUNTER WEIGHT BUFFER', tip: 'aksam', slotlar: ['karsi_agirlik_tamponu'] },
  { no: '12.3', kod: 'sc-wire-ropes', ad: 'Safety Comp. WIRE ROPES', tip: 'aksam', halat: true },
  { no: '12.4', kod: 'sc-main-board', ad: 'Safety Comp. MAIN BOARD', tip: 'aksam', slotlar: ['kontrol_karti'] },
  { no: '12.5', kod: 'sc-safety-gear', ad: 'Safety Comp. SAFETY GEAR', tip: 'aksam', slotlar: ['fren'] },
  { no: '12.6', kod: 'sc-governor', ad: 'Safety Comp. OVERSPEED GOVERNER', tip: 'aksam', slotlar: ['hiz_regulatoru'] },
  { no: '12.7', kod: 'sc-landing-lock', ad: 'Safety Comp. Landing DOOR LOCKING DEVICE', tip: 'aksam', slotlar: ['durak_kapi_kilidi', 'durak_kapi_kilidi_2'] },
  { no: '12.8', kod: 'sc-car-lock', ad: 'Safety Comp. CAR Door LOCKING DEVICE', tip: 'aksam', slotlar: ['kabin_kapi_kilidi', 'kabin_kapi_kilidi_2'] },
  // 12.9/12.10: seçili kapıların (kapı kilidi markaları) yangın/sızdırmazlık ve sarkaç çarpma raporları;
  // katalogda belge yoksa satır hiç listelenmez, varsa Tümünü İndir ZIP'ine girer
  { no: '12.9', kod: 'sc-fire-report', ad: 'Safety Comp. Landing DOOR FIRE RESISTANCE / TIGHTNESS REPORT', tip: 'aksam', rapor: 'yangin_sizdirmazlik_raporu', slotlar: ['yangin_sizdirmazlik_raporu'], kosul: kapiKilidiVar },
  { no: '12.10', kod: 'sc-pendulum-report', ad: 'Safety Comp. DOOR PENDULUM IMPACT TEST REPORT', tip: 'aksam', rapor: 'sarkac_test_raporu', slotlar: ['sarkac_test_raporu'], kosul: kapiKilidiVar },
  { no: '12.11', kod: 'sc-ucm', ad: 'Safety Comp. ASCENDING OVERSPEED PROTECTION', tip: 'aksam', slotlar: ['ucm_acop'] },
  { no: '13', kod: 'sample-table', ad: 'SAMPLE TABLE. NEEDED DETAILS FOR CERTIFICATION', tip: 'sablon', klasor: CE, dosya: '13.Sample Table,Needed Details For Certification.docx' },
  // Sarı vurgulu sabit metinlere (sertifika/proje no, tarihler) dokunulmaz — etiket içermezler
  { no: '14', kod: 'module-g-certificate', ad: 'MODULE G CERTIFICATE', tip: 'sablon', klasor: TUV, dosya: 'MODULE G xxxxxx CERTIFICATE.docx', kosul: ({ denetim }) => gKodu(denetim) },
  // Standarttan sapma raporu: yalnız asansörde risk analizi (kuyu dibi/üstü/makine dairesi) varsa listelenir
  // Risk analiz formu (kabin üstü / kuyu üstü): kuyu üstü risk analizi gerekiyorsa listelenir
  // Modül B: TYPE APPROVAL CERTIFICATE (AB tip incelemesi sertifikası); ürün açıklaması makine tipi seçimine göre
  { no: '14', kod: 'module-b-certificate', ad: 'TYPE APPROVAL CERTIFICATE MODULE B', tip: 'sablon', klasor: TUV, dosya: 'TYPE APPROVAL CERTIFICATE xxxxx MODULE B.docx', kosul: ({ denetim }) => ceModulKodu(denetim.modul) === 'B', secim: 'makineTipi' },
  // Modül E: ürün kalite güvencesine dayalı tip uygunluk sertifikası; asansör tipi seçimi + Modül B belge numaraları
  { no: '14', kod: 'module-e-certificate', ad: 'MODULE E CERTIFICATE', tip: 'sablon', klasor: TUV, dosya: 'MODULE E XXXXX CERTIFICATE.docx', kosul: ({ denetim }) => ceModulKodu(denetim.modul) === 'E', secim: 'makineTipi' },
  // Modül E: dayanak Modul B tip inceleme belgeleri — denetimde seçilen CE belgelerinden
  // B modüllüler listelenir ve Tümünü İndir ZIP'ine girer (seçim yoksa firmadaki tüm B belgeleri)
  { no: '14.1', kod: 'modul-b-belgeleri', ad: 'Modul B Belgeleri', tip: 'dosya', opsiyonel: true, kosul: ({ denetim }) => ceModulKodu(denetim.modul) === 'E' },
  { no: '20.1', kod: 'risk-analysis-dip', ad: 'Risk Analiz Formu - Kuyu Dibi', tip: 'sablon', klasor: CE, dosya: '20.Risk Analiz Formu.docx', riskGrup: 'dip', kosul: ({ asansor }) => riskDurumu(asansor).dip },
  { no: '20.2', kod: 'risk-analysis-ust', ad: 'Risk Analiz Formu - Kuyu Üstü', tip: 'sablon', klasor: CE, dosya: '20.Risk Analiz Formu.docx', riskGrup: 'ust', kosul: ({ asansor }) => riskDurumu(asansor).ust },
  { no: '20.3', kod: 'risk-analysis-makine', ad: 'Risk Analiz Formu - Makine Dairesi', tip: 'sablon', klasor: CE, dosya: '20.Risk Analiz Formu.docx', riskGrup: 'makine', kosul: ({ asansor }) => riskDurumu(asansor).makine },
  { no: '20.4', kod: 'risk-analysis-kapi', ad: 'Risk Analiz Formu - Alçak Durak Kapıları', tip: 'sablon', klasor: CE, dosya: '20.Risk Analiz Formu.docx', riskGrup: 'kapi', kosul: ({ asansor }) => riskDurumu(asansor).kapi },
  { no: '15', kod: 'deviation-report', ad: 'DEVIATION FROM STANDARD CONTROL AND CONFIRMITY REPORT', tip: 'sablon', klasor: TUV, dosya: 'DEVIATION FROM STANDARD CONTROL AND APPROVAL REPORT.docx', kosul: ({ asansor }) => riskSecimleri(asansor).length > 0 },
];

// Modül B sertifikası "Product Description / Ürün Açıklaması": seçenekler yazdırma öncesi sorulur; seçim
// yapılmadıysa asansörün makine konumundan (MR → daireli, MRL → dairesiz) gelir
const MAKINE_TIPI_SECENEKLERI = [
  { deger: 'her-ikisi', etiket: 'Makine daireli ve makine dairesiz', eEn: 'Machine room and machine room less traction drive', eTr: 'Makine Daireli ve Makine Dairesiz Sürtünme Tahrikli', en: 'Machine room and machine room less traction drive lift for persons and goods', tr: 'Makine daireli ve makine dairesiz sürtünme tahrikli asansör, insan ve yük için.' },
  { deger: 'daireli', etiket: 'Makine daireli', eEn: 'Machine room traction drive', eTr: 'Makine Daireli Sürtünme Tahrikli', en: 'Machine room traction drive lift for persons and goods', tr: 'Makine daireli sürtünme tahrikli asansör, insan ve yük için.' },
  { deger: 'dairesiz', etiket: 'Makine dairesiz', eEn: 'Machine room less traction drive', eTr: 'Makine Dairesiz Sürtünme Tahrikli', en: 'Machine room less traction drive lift for persons and goods', tr: 'Makine dairesiz sürtünme tahrikli asansör, insan ve yük için.' },
];
const makineTipiDegeri = (denetim, asansor) => denetim?.makineTipi ?? (asansor?.makinaKonumu === 'MR' ? 'daireli' : 'dairesiz');
function makineTipiAlanlari(denetim, asansor) {
  const s = MAKINE_TIPI_SECENEKLERI.find((x) => x.deger === makineTipiDegeri(denetim, asansor)) ?? MAKINE_TIPI_SECENEKLERI[2];
  // urun_aciklama_*: Modül B sertifikası; makine_tipi_*: Modül E sertifikasındaki "Type of lift"
  return { urun_aciklama_en: s.en, urun_aciklama_tr: s.tr, makine_tipi_en: s.eEn, makine_tipi_tr: s.eTr };
}

// ce-td-temp1 içindeki "Certificate Annex For Modul B ( 800 kg 1.6 ms 1-1 askı ).docx" şablonları:
// parantez içi etiket seçenek olur ("800 kg 1.6 ms 1-1 askı")
export async function annexSecenekleri() {
  const dosyalar = await fs.readdir(path.join(TEMPLATES_DIR, CE)).catch(() => []);
  const liste = [];
  for (const dosya of dosyalar) {
    const m = /^Certificate Annex For Modul B\s*\(\s*(.+?)\s*\)\.docx$/i.exec(dosya);
    if (m) liste.push({ etiket: m[1].replace(/\s+/g, ' '), dosya });
  }
  const sayilar = (e) => (e.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  return liste.sort((x, y) => {
    const a = sayilar(x.etiket), b = sayilar(y.etiket);
    for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
    return x.etiket.localeCompare(y.etiket, 'tr');
  });
}

const taban = (k) => `${String(k.no).includes('.') ? k.no : String(k.no).padStart(2, '0')}-${k.ad}`;

async function denetimYukle(id) {
  const denetim = await Denetim.findById(id);
  if (!denetim) return null;
  const Firma = mongoose.model('Firma');
  const Asansor = mongoose.model('Asansor');
  const [firma, asansor, denetci] = await Promise.all([
    denetim.firmaId ? Firma.findById(denetim.firmaId) : null,
    denetim.asansorId ? Asansor.findById(denetim.asansorId) : null,
    denetim.denetciId ? Denetci.findById(denetim.denetciId) : null,
  ]);
  // Denetçinin imza-kaşesi, görsel etiketi ({%denetci_imza}) için firma
  // görsellerinin yanına eklenir (sablonDoldur firma.belgeler'den okur)
  const firmaDuz = firma ? firma.toObject() : null;
  const firmaGorsel = firmaDuz && { ...firmaDuz, belgeler: { ...(firmaDuz.belgeler ?? {}), denetciImza: denetci?.imzaKase ?? undefined } };
  return {
    denetim, firma: firmaGorsel, asansor, denetci, annexler: await annexSecenekleri(),
  };
}

const gKodu = (denetim) => ceModulKodu(denetim.modul) === 'G';
// Yazdırma listesi Modül G, B, E ve H1 denetimlerinde açıktır
const yazdirModulu = (denetim) => ['G', 'B', 'E', 'H1'].includes(ceModulKodu(denetim.modul));
const YAZDIR_MODUL_ETIKETI = { G: 'Modül G', B: 'Modül B', E: 'Modül E', H1: 'Modül H1' };

// ---- Şablon verisi: tescildeki firma/asansör verisi + bu şablonlardaki
// (artidoksan1 kökenli) etiket adları ----
const ceUygunModuller = (modul) => {
  const kod = ceModulKodu(modul);
  return kod === 'E' ? ['E', 'B'] : kod ? [kod] : [];
};

// Aksam satırı sayısı = tampon adedi
const aksamAdedi = (asansor, slot) => (asansor?.guvenlikAksamlari ?? []).filter((s) => s.slot === slot).length || '';

// Aynı marka+tip tek satırda adetle toplanır; farklı olanlar alt alta listelenir
function tamponSatirlari(asansor, slot) {
  const harita = new Map();
  for (const s of (asansor?.guvenlikAksamlari ?? []).filter((x) => x.slot === slot)) {
    const marka = bos(s.markaSnapshot), tip = bos(s.tip);
    const anahtar = `${marka}|${tip}`;
    const kayit = harita.get(anahtar) ?? { adet: 0, marka, tip };
    kayit.adet += 1;
    harita.set(anahtar, kayit);
  }
  return harita.size ? [...harita.values()] : [{ adet: '', marka: '', tip: '' }];
}

// "T89/B" -> sınıf B, ölçü 89x62x16 (TS ISO 7465 T-profil tablosu)
const RAY_OLCULERI = {
  'T140/B': '140x108x19', 'T140-2/B': '140x102x28,6', 'T127/B': '127x89x16', 'T125/B': '125x82x16',
  'T90/B': '90x75x16', 'T89/B': '89x62x16', 'T82/B': '82x68x9', 'T70/B': '70x65x9', 'T50/B': '50x50x5',
  'T90/A': '90x75x16', 'T89/A': '89x62x16', 'T82/A': '82x68x9', 'T70/A': '70x65x9', 'T50/A': '50x50x5',
};
const rayTuru = (kod) => (kod ? String(kod).split('/')[1] ?? '' : '');
const rayTamAd = (kod) => (kod ? (RAY_OLCULERI[kod] ? `${kod} (${RAY_OLCULERI[kod]} mm)` : String(kod)) : '');
const rayOlcusu = (kod) => (kod ? `${kod} ${RAY_OLCULERI[kod] ?? ''}`.trim() : '');

// mm -> m (örn. 1100 -> 1.1)
const mmToM = (mm) => (mm === null || mm === undefined || mm === '' || Number.isNaN(Number(mm))
  ? '' : String(Math.round(Number(mm)) / 1000));

// Denetime göre sabit "rastgele" sayı: aynı denetim her yazdırmada aynı değeri alır
function tohumluAralik(tohum, ad, min, max) {
  let h = 2166136261;
  for (const c of `${tohum}:${ad}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return min + (Math.abs(h) % (max - min + 1));
}

// Sarım açısı: kayıtlıysa o; 1:1 dışı askıda 180°; 1:1'de halat/kasnak ölçülerinden
function sarimAcisi(asansor) {
  if (asansor?.sarimAcisi) return String(asansor.sarimAcisi);
  if (asansor?.askiTipi && asansor.askiTipi !== '1:1') return '180';
  const a = Number(asansor?.askiHalatArasiMesafe) - Number(asansor?.tahrikKasnakCapi) / 2 - Number(asansor?.halatSapturmaKasnagiCapi) / 2;
  const b = Number(asansor?.kasnaklarArasiDikeyMesafe);
  return a > 0 && b > 0 ? String(Math.round((90 + (Math.atan(b / a) * 180) / Math.PI) * 10) / 10) : '';
}

function durakListesi(asansor) {
  const katlar = [...new Set((asansor?.katYukseklikleri ?? []).map((k) => k.kat))].sort((a, b) => a - b);
  if (katlar.length) return katlar.join(', ');
  const n = Number(asansor?.durakSayisi);
  return n > 0 ? Array.from({ length: n }, (_, i) => i).join(', ') : '';
}

// Yazdırılan tüm belgelerde komponent alanları (marka, tip, seri no, sertifika) yalnız ASANSÖRÜN KENDİ kayıtlı
// komponentleriyle dolar. Modül B'de denetimde seçilen komponent listesi (marka listesi seçimleri) belge alanlarına
// yazılmaz; o liste yalnız "Güvenlik aksamı" dosya kalemlerinde (12.x) ve Marka Listesi'nde kullanılır.
const kalemVerisi = (veri, kalem, baglam) => kalemVerisiTemel(veri, kalem, baglam);

async function kalemVerisiTemel(veri, kalem, baglam) {
  const { asansor, denetim, denetci, firma } = baglam;
  if (kalem.kod.startsWith('certificate-annex-')) return { ...veri, ...annexAciklamasi(asansor, kalem, veri), ...(await annexAksamOzetleri(denetim)) };
  if (kalem.kod === 'checklist') return { ...veri, ...checklistVerisi(asansor, String(denetim._id)) };
  // 10.CONTRACT: § 0.2 ürün adı; üretici imza bloğunda sözleşme tarihi (denetim
  // tarihinden 1 gün önce, gg.AA.yyyy) ve firma yetkilisi / genel müdür adı
  if (kalem.kod === 'contract') {
    const birGunOnce = denetim.denetimTarihi ? new Date(denetim.denetimTarihi) : null;
    if (birGunOnce) birGunOnce.setDate(birGunOnce.getDate() - 1);
    return {
      ...veri,
      urun_adi: 'Lift',
      sozlesme_tarihi: birGunOnce ? tarihStr(birGunOnce) : '',
      firma_yetkilisi: bos(firma?.yetkili) || bos(firma?.personel?.genelMudur),
    };
  }
  if (kalem.kod === 'module-b-certificate') return { ...veri, ...makineTipiAlanlari(denetim, asansor) };
  if (kalem.kod === 'module-e-certificate') return { ...veri, ...makineTipiAlanlari(denetim, asansor) };
  // AB Uygunluk Beyanı: onaylı kurum adresindeki boş satırlar tek satıra indirilir (sayfa 1'de yer açar, imza-kaşe sığsın)
  if (kalem.kod === 'declaration') {
    const sik = (v) => String(v ?? '').replace(/(\r?\n\s*){2,}/g, '\n');
    // Tüm modüllerde ana (Modül E/G/B...) bloğunun Sertifika/Certificate alanı boş bırakılır (kullanıcı kararı).
    // Modül E beyanındaki ayrı Modül B bloğu (ce_belge_no_b) etkilenmez
    return { ...veri, ce_adres: sik(veri.ce_adres), ce_adres_b: sik(veri.ce_adres_b), ce_belge_no: '' };
  }
  if (kalem.kod === 'module-g-certificate') {
    return { ...veri, ...teknikVerisi(asansor, denetim, denetci), ...ornekTabloVerisi(asansor), 'kişi_sayisi': bos(asansor?.kisiSayisi) };
  }
  if (kalem.riskGrup) return riskFormAlanlari(asansor, kalem.riskGrup, veri, riskYayimTarihi(denetim));
  // 7.Photo: foto anahtarları güncellik özetine girer (fotoğraf eklenip çıkınca belge eskir)
  if (kalem.kod === 'photo') return { ...veri, foto_resim_anahtarlari: Object.values(fotoGrupAnahtarlari(asansor)).flat().join(',') };
  if (kalem.kod === 'sample-table') return { ...veri, ...teknikVerisi(asansor, denetim, denetci), ...ornekTabloVerisi(asansor) };
  if (kalem.kod === 'technical-descriptions') return { ...veri, ...teknikVerisi(asansor, denetim, denetci) };
  if (kalem.kod === 'technical-questionnaire') return { ...veri, ...anketVerisi(asansor, firma), denetçi_adi: bos(denetci?.adSoyad) };
  return veri;
}

// Certificate Annex "1. Description of the lift": makine dairesi (MR/MRL) ve askı oranına (1:1 / 2:1) göre
// 3 paragraf. Askı oranı seçilen annex formunun kendi etiketinden ("... 2-1 askı"), yoksa asansörden alınır
function annexAciklamasi(asansor, kalem, veri) {
  const ad = veri.kisa_ad || 'The lift';
  const oran = /(\d)-(\d)\s*askı/i.exec(kalem.ad)?.slice(1, 3).join(':') || asansor?.askiTipi || '1:1';
  const mrl = asansor?.makinaKonumu === 'MRL';
  const makine = mrl
    ? `The ${ad} is a machine roomless concept. The machine is installed in the well, at the top of the well. The control panel and the maintenance panel are located next to the lift entrance door at the top landing.`
    : `The ${ad} is a machine room concept. The machine is installed in a separate machine room above of the well. The machine room contains the electric drive, the control panel and the maintenance panel.`;
  const montaj = mrl
    ? 'The machine is mounted on the guide rails (or on a base fixed to the well structure) inside the well.'
    : 'The machine is mounted on a base with brackets which is fixed on concrete.';
  return {
    paraf1: makine,
    paraf2: `The suspension is of the topslung type with a reefing factor ${oran}. ${montaj}`,
    paraf3: 'The main characteristics of the layout are given in figure 1 and on the next pages. For more details we refer to the technical file. The main characteristics concerning the model description are listed on the next pages.',
  };
}

// Certificate Annex "3. Safety Components": alanlar asansörün kendi komponentlerinden DEĞİL,
// denetimin Modul B komponent listesinde (katalogdan) SEÇİLEN satırlardan doldurulur.
// Birden fazla satır seçildiyse her biri kendi satırında, biçim:
// "MARKA / TİP / KURUM ÜNVANI - NOBO / SERTİFİKA NO" (ör. ASPAR / OSG A / LIFTINSTITUUT - 0400 / NL16-...).
// Aynı satırın tekrarları tek satıra iner. Kurum ünvanı ve NoBo denetim satırında
// tutulmaz, katalog belgesinden (belgeId) bulunur.
async function annexAksamOzetleri(denetim) {
  const tumSatirlar = denetim?.guvenlikAksamlari ?? [];
  const idler = [...new Set(tumSatirlar.map((s) => s.belgeId).filter((id) => id && mongoose.Types.ObjectId.isValid(id)))];
  const belgeler = idler.length ? await AksamBelgesi.find({ _id: { $in: idler } }).select('onayliKurumNobo onayliKurumUnvan').lean() : [];
  // Uzun kurum ünvanları ("D Kare Gözetim Test ve Belgelendirme...") ve uzun marka adları
  // ("Shenyang Bluelight Drive Technology Co.,Ltd") yalnız ilk iki kelimesiyle yazılır
  const kisaAd = (u) => bos(u).trim().split(/\s+/).slice(0, 2).join(' ');
  const kurumHarita = new Map(belgeler.map((b) => [String(b._id), [kisaAd(b.onayliKurumUnvan), bos(b.onayliKurumNobo)].filter(Boolean).join(' - ')]));
  // Marka + kurum + sertifika no'su aynı satırlar tek satırda toplanır, tipleri
  // virgülle yan yana yazılır: "ELKO / EHR02, EHR03, ... / D Kare - 2528 / LDsq08-..."
  const ozet = (kodlar) => {
    const gruplar = new Map();
    for (const s of tumSatirlar.filter((x) => kodlar.includes(x.bilesenTipiKodu))) {
      const marka = kisaAd(s.marka);
      const kurum = kurumHarita.get(String(s.belgeId)) ?? '';
      const sertifikaNo = bos(s.sertifikaNo);
      const anahtar = [marka, kurum, sertifikaNo].join('|');
      const g = gruplar.get(anahtar) ?? { marka, kurum, sertifikaNo, tipler: [] };
      const tip = bos(s.tip);
      if (tip && !g.tipler.includes(tip)) g.tipler.push(tip);
      gruplar.set(anahtar, g);
    }
    return [...gruplar.values()]
      .map((g) => [g.marka, g.tipler.join(', '), g.kurum, g.sertifikaNo].filter(Boolean).join(' / '))
      .filter(Boolean)
      .join('\n');
  };
  return {
    hiz_reg_ozet: ozet(['hiz_regulatoru']),
    fren_ozet: ozet(['fren']),
    kab_tamp_ozet: ozet(['tampon']),
    durak_kapi_kilit_ozet: ozet(['durak_kapi_kilidi']),
    kabin_kapi_kilit_ozet: ozet(['kabin_kapi_kilidi']),
    kart_ozet: ozet(['kontrol_karti']),
    ucm_acop_ozet: ozet(['ucm_acop']),
    // Motor satırları listede 'motor' koduyla tutulur (eski kayıtlar dişli/dişlisiz kodlu olabilir)
    motor_ozet: ozet(['motor', 'motor_dislisiz', 'motor_dislili']),
  };
}

// 13.Sample Table: kabin ve kapı ölçüleri metre; tripping hızı kayıtlı değil (boş)
function ornekTabloVerisi(asansor) {
  return {
    kat_sayisi: bos(asansor?.katSayisi),
    tripped_hiz: '',
    // Klavuz raylar: tip + ölçü (ör. "T89/B (89x62x16 mm)")
    kab_ray_tip: rayTamAd(asansor?.kabinRayTipi),
    kar_ray_tip: rayTamAd(asansor?.karsiAgirlikRayTipi),
    kabin_giris_adet: asansor?.kabinGirisTipi === 'cift' ? '2' : '1',
    kabin_genislik: mmToM(asansor?.kabinGenislik ?? 1350),
    kabin_derinlik: mmToM(asansor?.kabinDerinlik ?? 1350),
    ana_kapi_genislik: mmToM(asansor?.giris1KapiGenislik),
    ana_kapi_yukseklik: mmToM(asansor?.giris1KapiYukseklik),
    tahrik_kasnak_cap: bos(asansor?.tahrikKasnakCapi),
  };
}

// Aynı marka+tip+sertifika olan komponent satırları tek grupta adetle toplanır (birden fazla tampon olabilir)
function aksamGruplari(asansor, slotlar) {
  const harita = new Map();
  for (const s of (asansor?.guvenlikAksamlari ?? []).filter((x) => slotlar.includes(x.slot))) {
    const g = { marka: bos(s.markaSnapshot), tip: bos(s.tip), nobo: bos(s.onayliKurumNobo), cert: bos(s.sertifikaNo) };
    const anahtar = [g.marka, g.tip, g.nobo, g.cert].join('|');
    const kayit = harita.get(anahtar) ?? { ...g, adet: 0 };
    kayit.adet += 1;
    harita.set(anahtar, kayit);
  }
  return [...harita.values()];
}

// Halat tipinden çap (mm): "6.5mm(8x19 W-IWRC)" -> 6.5; bulunamazsa boş
const halatCapi = (tipi) => /(\d+(?:[.,]\d+)?)\s*mm/i.exec(String(tipi ?? ''))?.[1]?.replace(',', '.') ?? '';

// QUESTIONNAIRE FOR TECHNICAL FILE: şablondaki etiketler (yazım hatalı olanlar dahil) asansör kaydından doldurulur.
// Tamponlar birden fazla (farklı marka/tip) olabilir: hücreler alt alta satırlarla dolar
function anketVerisi(asansor, firma) {
  const tek = (onEk, slotlar) => {
    const s = (asansor?.guvenlikAksamlari ?? []).find((x) => slotlar.includes(x.slot));
    return {
      [`${onEk}_marka`]: bos(s?.markaSnapshot), [`${onEk}_tip`]: bos(s?.tip),
      [`${onEk}_cert_nobo`]: bos(s?.onayliKurumNobo), [`${onEk}_cert_no`]: bos(s?.sertifikaNo),
    };
  };
  const adetli = (g, metin) => (g.adet > 1 ? `${metin} (×${g.adet})` : metin);
  const tamponlar = (slot, etiket) => {
    const gruplar = aksamGruplari(asansor, [slot]);
    return {
      // Karşılaştırma hücreleri ("CAR: {marka1} / {tip1}"): ilk grup şablondaki etiketlere, diğer gruplar altına ek satır olarak
      [`${etiket.on}_marka1`]: gruplar[0]?.marka ?? '',
      [`${etiket.on}_tip1`]: gruplar.length
        ? [adetli(gruplar[0], gruplar[0].tip), ...gruplar.slice(1).map((g) => `${etiket.ad}: ${adetli(g, [g.marka, g.tip].filter(Boolean).join(' / '))}`)].join('\n')
        : '',
      // Güvenlik komponentleri tablosu: her sütun alt alta, grup başına bir satır
      [`${etiket.on}_markalar`]: gruplar.map((g) => g.marka).join('\n'),
      [`${etiket.on}_tipler`]: gruplar.map((g) => adetli(g, g.tip)).join('\n'),
      [`${etiket.on}_sertifikalar`]: gruplar.map((g) => [g.nobo, g.cert].filter(Boolean).join(' / ')).join('\n'),
    };
  };
  const kapilar = { ...tek('kapi', ['durak_kapi_kilidi', 'durak_kapi_kilidi_2']), ...tek('kabin_kapi', ['kabin_kapi_kilidi', 'kabin_kapi_kilidi_2']) };
  const ana = {
    as_serino: bos(asansor?.seriNo),
    mrl_or_mr: bos(asansor?.makinaKonumu),
    kisi_sayi: bos(asansor?.kisiSayisi),
    durak_sayi: bos(asansor?.durakSayisi),
    kat_sayi: bos(asansor?.katSayisi),
    halat_sayi: bos(asansor?.halatAdet),
    halat_capi: halatCapi(asansor?.halatTipi),
    firma_unvan: bos(firma?.unvan || firma?.ad),
    firma_yetkilisi: bos(firma?.yetkili) || bos(firma?.personel?.genelMudur),
    motor_marka: bos(asansor?.motorMarkaSnapshot), motor_tip: bos(asansor?.motorTip), motor_serino: bos(asansor?.motorSeriNo),
    kab_ray_tip: rayTamAd(asansor?.kabinRayTipi), ka_ray_tip: rayTamAd(asansor?.karsiAgirlikRayTipi),
    ...tek('fren', ['fren']), ...tek('hiz_reg', ['hiz_regulatoru']), ...tek('kart', ['kontrol_karti']),
    ...kapilar,
    ...tamponlar('kabin_tamponu', { on: 'kab_tamp', ad: 'CAR' }),
    ...tamponlar('karsi_agirlik_tamponu', { on: 'kar_tamp', ad: 'CWT' }),
    // DOORS hücresi: CAR = kabin kapısı kilidi, LANDING = durak kapısı kilidi
    kapi_satirlari: [
      `CAR: ${[kapilar.kabin_kapi_marka, kapilar.kabin_kapi_tip].filter(Boolean).join(' / ')}`,
      `LANDING: ${[kapilar.kapi_marka, kapilar.kapi_tip].filter(Boolean).join(' / ')}`,
    ].join('\n'),
  };
  // Şablondaki yazım hatalı etiketler (aynı değeri alır)
  return {
    ...ana,
    'hiz_reg _cert_no': ana.hiz_reg_cert_no, 'fren_cert _nobo': ana.fren_cert_nobo, 'kart_ tip': ana.kart_tip,
  };
}

// Tampon etiketleri çok satırlı etiketlere çevrilir; kapı satırında CAR = kabin kapısı, LANDING = durak kapısı
function anketXmlYamasi(x) {
  const h = (a, b) => { x = paragrafiDegistir(x, a, b); };
  // DOORS: şablondaki CAR/LANDING satırı (etiketleri yer değiştirmiş, "kapi_mraka" yazım hatalı) tek etikete çevrilir
  h('{kapi_mraka}', '{kapi_satirlari}');
  for (const [eski, yeni] of [
    ['{kab_tamp1_marka}', '{kab_tamp_markalar}'], ['{kab_tamp1_tip}', '{kab_tamp_tipler}'], ['{kab_tamp1_cert_nobo}', '{kab_tamp_sertifikalar}'],
    ['{kar_tamp1_marka}', '{kar_tamp_markalar}'], ['{kar_tamp1_tip}', '{kar_tamp_tipler}'], ['{ka_tamp1_cert_nobo}', '{kar_tamp_sertifikalar}'],
  ]) h(eski, yeni);
  return x;
}

// 8.Technical Descriptions and Manuals: aksam tablosu + temel özellikler
function teknikVerisi(asansor, denetim, denetci) {
  const satirlar = (slot) => (asansor?.guvenlikAksamlari ?? []).filter((s) => s.slot === slot);
  const alanlar = (onEk, s) => ({
    [`${onEk}_marka`]: bos(s?.markaSnapshot), [`${onEk}_tip`]: bos(s?.tip), [`${onEk}_nobo`]: bos(s?.onayliKurumNobo),
    [`${onEk}_cert_no`]: bos(s?.sertifikaNo), [`${onEk}_seri_no`]: bos(s?.seriNo), [`${onEk}_serino`]: bos(s?.seriNo),
  });
  const tampon = (onEk, slot) => {
    const l = satirlar(slot);
    return {
      ...alanlar(onEk, l[0]),
      ...[1, 2, 3].reduce((o, i) => ({ ...o, ...alanlar(`${onEk}_${i}`, l[i]) }), {}),
    };
  };
  const tek = (onEk, slotlar) => alanlar(onEk, slotlar.flatMap(satirlar)[0]);
  return {
    proje_no: bos(asansor?.seriNo),
    beyan_hiz: bos(asansor?.hiz),
    direkt_endirekt: bos(asansor?.askiTipi),
    beyan_yuk: bos(asansor?.beyanYuku),
    kapi_main_adet: bos(asansor?.giris1KapiAdet),
    kapi_diger_adet: bos(asansor?.giris2KapiAdet),
    kabin_ag: bos(asansor?.kabinAgirligi),
    karsi_ag_ag: bos(asansor?.karsiAgirlik),
    motor_ratio: bos(asansor?.motorTahvilOrani),
    kuyu_genislik: bos(asansor?.kuyuGenislik),
    kuyu_derinlik: bos(asansor?.kuyuDerinlik),
    ana_kapi_genislik: bos(asansor?.giris1KapiGenislik),
    kabin_genislik: bos(asansor?.kabinGenislik),
    kabin_derinlik: bos(asansor?.kabinDerinlik),
    son_kontrolcu: bos(denetci?.adSoyad),
    son_kon_tarih: tarihStr(denetim.sonKontrolTarihi),
    ...tek('hiz_reg', ['hiz_regulatoru']),
    ...tek('fren', ['fren']),
    ...tek('kart', ['kontrol_karti']),
    ...tek('ucm_acop', ['ucm_acop']),
    ...tek('durak_kapi_kilit', ['durak_kapi_kilidi', 'durak_kapi_kilidi_2']),
    ...tek('kabin_kapi_kilit', ['kabin_kapi_kilidi', 'kabin_kapi_kilidi_2']),
    ...tampon('kab_tamp', 'kabin_tamponu'),
    ...tampon('kar_tamp', 'karsi_agirlik_tamponu'),
  };
}

function checklistVerisi(asansor, tohum) {
  const g = (slotlar) => aksamGrubu(asansor, slotlar);
  const kart = g(['kontrol_karti']), dKilit = g(['durak_kapi_kilidi', 'durak_kapi_kilidi_2']);
  const kKilit = g(['kabin_kapi_kilidi', 'kabin_kapi_kilidi_2']), fren = g(['fren']), reg = g(['hiz_regulatoru']);
  const kabTamp = g(['kabin_tamponu']), karTamp = g(['karsi_agirlik_tamponu']);
  return {
    il_adi: bos(asansor?.il),
    as_seyir_mes: bos(asansor?.seyirMesafesi),
    beyan_hiz: bos(asansor?.hiz),
    motor_ad: bos(asansor?.motorMarkaSnapshot),
    kart_ad: kart?.marka ?? '', kart_tip: kart?.tip ?? '', kart_seri_no: kart?.seriNo ?? '',
    kap_genislik: bos(asansor?.giris1KapiGenislik),
    kap_yukseklik: bos(asansor?.giris1KapiYukseklik),
    kilit_ad: dKilit?.marka ?? '', kilit_tip: dKilit?.tip ?? '',
    kab_kilit_ad: kKilit?.marka ?? '', kab_kilit_tip: kKilit?.tip ?? '',
    // Kayıtta yoksa uygulamadaki varsayılanlar (1350 x 1350; yükseklik 2200 mm)
    kabin_genislik: mmToM(asansor?.kabinGenislik ?? 1350),
    kabin_derinlik: mmToM(asansor?.kabinDerinlik ?? 1350),
    kabin_yukseklik: mmToM(asansor?.kabinYukseklik ?? 2200),
    kabin_ray_arasi: bos(asansor?.kabinRayArasi),
    kar_ray_arasi: bos(asansor?.karsiAgirlikRayArasi),
    // Aydınlatma (lux): ölçüm kaydı yok; denetime göre sabit aralıktan değer
    // (asansör kaydında kayıtlı değer varsa o, yoksa denetime göre sabit değer)
    kab_lux: String(asansor?.kabinIciAydinlatma ?? tohumluAralik(tohum, 'kab', 100, 162)),
    kab_ust_lux: String(asansor?.kabinUstuAydinlatma ?? tohumluAralik(tohum, 'ust', 50, 84)),
    kuyu_dibi_lux: String(asansor?.kuyuDibiAydinlatma ?? tohumluAralik(tohum, 'pit', 50, 84)),
    mak_alani_lux: String(asansor?.makineAlaniAydinlatma ?? tohumluAralik(tohum, 'mak', 200, 280)),
    durak_listesi: durakListesi(asansor),
    kabin_ray_turu: rayTuru(asansor?.kabinRayTipi), kabin_ray_olcu: rayOlcusu(asansor?.kabinRayTipi),
    kar_ray_turu: rayTuru(asansor?.karsiAgirlikRayTipi), kar_ray_olcu: rayOlcusu(asansor?.karsiAgirlikRayTipi),
    kab_tamponlar: tamponSatirlari(asansor, 'kabin_tamponu'),
    kar_tamponlar: tamponSatirlari(asansor, 'karsi_agirlik_tamponu'),
    tah_kasnak_cap: bos(asansor?.tahrikKasnakCapi),
    palanga_cap: bos(asansor?.palangaCaplari),
    sarim_acisi: sarimAcisi(asansor),
    aski_oran_1or2: bos(asansor?.askiTipi),
    fren_ad: fren?.marka ?? '', fren_tip: fren?.tip ?? '', fren_seri_no: fren?.seriNo ?? '',
    hiz_reg_ad: reg?.marka ?? '', hiz_reg_tip: reg?.tip ?? '',
    // Hız regülatörü devreye girme hızı (m/s) — Checklist "Tripping Speed" alanı
    reg_tripping_speed: bos(asansor?.regulatorDevreyeGirmeHizi),
    kabin_ray_tip: bos(asansor?.kabinRayTipi),
    kar_ray_tip: bos(asansor?.karsiAgirlikRayTipi),
    kab_tamp_adet: aksamAdedi(asansor, 'kabin_tamponu'),
    kab_tamp_ad: kabTamp?.marka ?? '', kab_tamp_tip: kabTamp?.tip ?? '',
    kar_tamp_adet: aksamAdedi(asansor, 'karsi_agirlik_tamponu'),
    kar_tamp_ad: karTamp?.marka ?? '', kar_tamp_tip: karTamp?.tip ?? '',
  };
}

// Risk analizi maddeleri: katalogdaki "standart" işaretine göre iki sütuna ayrılır
// (standart madde numaraları / uygulanan çözümler)
async function riskVerisi(asansor) {
  const secimler = riskSecimleri(asansor);
  const idler = secimler.map((m) => m.maddeId).filter(Boolean);
  const katalog = idler.length ? await mongoose.model('RiskMaddesi').find({ _id: { $in: idler } }).select('standart').lean() : [];
  const standartlar = new Set(katalog.filter((m) => m.standart).map((m) => String(m._id)));
  const birlestir = (liste) => liste.map((m) => m.metin.trim()).join('\n\n');
  const standartMi = (m) => m.maddeId && standartlar.has(String(m.maddeId));
  // 20.Risk Analiz Formu: her analizde yalnız o analizin uygulanan çözümleri
  const cozum = (grup) => birlestir(riskSecimleri(asansor, [grup]).filter((m) => !standartMi(m)));
  return {
    risk_cozum_dip: cozum('dip'),
    risk_cozum_ust: cozum('ust'),
    risk_cozum_makine: cozum('makine'),
    risk_cozum_kapi: cozum('kapi'),
    risk_standart_maddeleri: birlestir(secimler.filter(standartMi)),
    risk_uygulama_maddeleri: birlestir(secimler.filter((m) => !standartMi(m))),
  };
}

async function denetimVerisi({ denetim, firma, asansor, denetci }) {
  const sahteTescil = {
    abUygunlukBeyaniTarihi: denetim.abUygunlukBeyaniTarihi,
    sonKontrolTarihi: denetim.sonKontrolTarihi,
    // Tescildeki gibi CE bilgisi (onaylı kurum, NoBo, belge no): firmanın bu modüle
    // ait CE belgeleri otomatik seçili sayılır (E beyanı B tip incelemesine de dayanır)
    // Denetimde elle seçilen onaylı kurum/CE belgeleri varsa onlar kullanılır
    // Modül G'de onaylı kurum CE belgesinden seçilmez (denetçiden gelir): eski seçimler yok sayılır
    ceBelgeIdleri: (denetim.ceBelgeIdleri ?? []).length && !gKodu(denetim)
      ? denetim.ceBelgeIdleri.map(String)
      : (firma?.ceBelgeleri ?? [])
        .filter((ce) => ce._id && ceUygunModuller(denetim.modul).includes(ceModulKodu(ce.modul)))
        .map((ce) => String(ce._id)),
    uretilenBelgeler: [],
  };
  const t = await sablonVerisi({ tescil: sahteTescil, firma, asansor });
  const modul = ceModulKodu(denetim.modul);
  const metin = MODUL_METIN[modul] ?? { annex: '', name: '', nameEn: '' };
  const isaret = (kod) => (modul === kod ? '√' : '');
  return {
    ...t,
    // Başvuru formu
    as_firma_adi: t.unvan,
    as_firma_adresi: t.adres,
    as_firma_posta_kod: bos(firma?.postaKodu),
    as_firma_tel: bos(firma?.telefon),
    as_firma_email: bos(firma?.email),
    as_firma_telefon: bos(firma?.telefon),
    yapi_sahibi_adi: t.yapi_sahibi,
    montaj_adresi: t.montaj_adres,
    beyan_yuku: t.kapasite,
    B: isaret('B'), E: isaret('E'), G: isaret('G'), H1: isaret('H1'),
    // Denetim raporu / teknik dosya raporu
    denetim_tarih: tarihStr(denetim.denetimTarihi),
    denetim_tarihi: tarihStr(denetim.denetimTarihi),
    ...(await riskVerisi(asansor)),
    // Denetçi (Ayarlar > Denetçiler): ad soyad, mühendis türü
    denetci_adi: bos(denetci?.adSoyad),
    denetci: bos(denetci?.adSoyad),
    // Denetçinin bağlı olduğu onaylı kuruluş: varsa CE belgesinden gelen kurum
    // bilgilerinin yerine geçer (Ayarlar > Denetçiler'de kayıtlı)
    ...(denetci?.onayliKurumUnvan ? {
      ce_kurum: denetci.onayliKurumUnvan,
      ce_nobo: bos(denetci.onayliKurumNobo),
      ce_adres: bos(denetci.onayliKurumAdres),
    } : {}),
    // 3.CHECKLIST: aksam / ölçü etiketleri (aksam satırlarından ve asansör kaydından)
    ok_unvan: bos(denetci?.onayliKurumUnvan),
    ok_nobo: bos(denetci?.onayliKurumNobo),
    ok_adres: bos(denetci?.onayliKurumAdres),
    denetci_turu: denetci?.muhendisTuru ? (MUHENDIS_ETIKET[denetci.muhendisTuru] ?? '') : '',
    as_firma_muhendis: bos(firma?.personel?.montajSorumlusu),
    as_firma_sahibi: t.sirket_muduru,
    yapi_ruhsat_no: bos(asansor?.yapiRuhsatNo),
    tam_yil: bos(asansor?.montajYili),
    montaj_yili: bos(asansor?.montajYili),
    elek_hidrolik: t.tahrik_tip,
    makine_konum: asansor?.makinaKonumu ? MAKINA_KONUMU_ETIKET[asansor.makinaKonumu] ?? asansor.makinaKonumu : '',
    // Uygunluk beyanı (modül metinleri)
    mod_ul: bos(modul),
    modul_annex: metin.annex,
    modul_name: metin.name,
    modul_name_en: metin.nameEn,
  };
}

const MUHENDIS_ETIKET = { elektrik: 'Elektrik Mühendisi', makine: 'Makine Mühendisi' };

// Beyan formundaki modül onay kutuları denetimin modülüne göre işaretlenir
// Risk analizinin uygulama resimleri (madde bazlı değil, analiz başına)
const RISK_RESIM_ALANLARI = { dip: 'kuyuDibiRiskResimleri', ust: 'kuyuUstuRiskResimleri', makine: 'makineDairesiRiskResimleri', kapi: 'alcakKapiRiskResimleri' };
const riskResimAnahtarlari = (asansor, grup) => [...new Set(
  (asansor?.[RISK_RESIM_ALANLARI[grup]] ?? []).map((r) => r?.dosyaAnahtari).filter(Boolean)
)];

// 7.Photo: güvenlik komponentlerinin montaj fotoğrafları başlık altına basılır.
// Şablonda her başlığın altında {%foto_*} etiketi var; fotoğraflar asansör
// kaydındaki ilgili foto alanlarından gelir, fotoğrafı olmayan grubun başlığı
// belgeden çıkarılır (hiç fotoğraf yoksa iskelet olduğu gibi kalır).
const FOTO_GRUPLARI = [
  { baslik: 'FREN', tag: 'foto_fren', alanlar: ['frenFotolari'] },
  { baslik: 'KARŞI AĞIRLIK FRENİ', tag: 'foto_karsi_agirlik_fren', alanlar: ['karsiAgirlikFrenFotolari'] },
  { baslik: 'HIZ REGÜLATÖRÜ', tag: 'foto_hiz_regulatoru', alanlar: ['hizRegulatoruFotolari'] },
  { baslik: 'KONTROL KARTI', tag: 'foto_kontrol_karti', alanlar: ['kontrolKartiFotolari'] },
  { baslik: 'KABİN TAMPON', tag: 'foto_kabin_tampon', alanlar: ['kabinTamponFotolari'] },
  { baslik: 'KARŞI AĞIRLIK TAMPON', tag: 'foto_karsi_agirlik_tampon', alanlar: ['karsiAgirlikTamponFotolari'] },
  { baslik: 'DURAK KAPI KİLİT', tag: 'foto_durak_kapi_kilit', alanlar: ['durakKilitFotolari', 'durakKilitFotolari2'] },
  { baslik: 'KABİN KAPI KİLİT', tag: 'foto_kabin_kapi_kilit', alanlar: ['kabinKilitFotolari', 'kabinKilitFotolari2'] },
  { baslik: 'MOTOR', tag: 'foto_motor', alanlar: ['motorFotolari'] },
  { baslik: 'UCM / ACOP', tag: 'foto_ucm_acop', alanlar: ['ucmAcopFotolari'] },
];
// Foto alanlarına dosya seçiciden PDF de yüklenebiliyor — belgeye yalnız görseller basılır
const gorselSlotMu = (s) => (s?.mimeType ? /^image\//i.test(s.mimeType) : /\.(jpe?g|png|webp|gif|bmp)$/i.test(s?.dosyaAdi ?? ''));
const fotoGrupAnahtarlari = (asansor) => Object.fromEntries(FOTO_GRUPLARI.map((g) => [
  g.tag,
  [...new Set(g.alanlar.flatMap((alan) => (asansor?.[alan] ?? []).filter(gorselSlotMu).map((s) => s.dosyaAnahtari).filter(Boolean)))],
]));

// Fotoğrafı olmayan grubun başlık paragrafı kaldırılır (etiketi cokluGorseller boş
// listeyle siler); başlık eşleşmesi tam metinle yapılır ("FREN", "KARŞI AĞIRLIK
// FRENİ"nin parçası olduğundan includes kullanılamaz)
function fotoXmlYama(xml, asansor) {
  const anahtarlar = fotoGrupAnahtarlari(asansor);
  if (Object.values(anahtarlar).every((liste) => !liste.length)) return xml;
  const bosBasliklar = new Set(FOTO_GRUPLARI.filter((g) => !anahtarlar[g.tag].length).map((g) => g.baslik));
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    const duz = [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((t) => t[1]).join('').trim();
    return bosBasliklar.has(duz) ? '' : p;
  });
}

// İlk tablo (firma/asansör bilgileri) başlık tablosundan dar çıkıyor (%103 + sabit yerleşim, LibreOffice
// sütunları farklı hesaplıyor): başlık tablosuyla aynı genişliğe (14034) ve sütunlara (3828 / kalan) çekilir
function ilkTabloyuBaslikGenisligineGetir(xml) {
  const bas = xml.indexOf('<w:tbl>');
  const son = xml.indexOf('</w:tbl>', bas);
  if (bas === -1 || son === -1) return xml;
  let t = xml.slice(bas, son);
  t = t.replace(/<w:tblW [^>]*\/>/, '<w:tblW w:w="14034" w:type="dxa"/>');
  t = t.replace(/<w:tblGrid>[\s\S]*?<\/w:tblGrid>/, '<w:tblGrid><w:gridCol w:w="3828"/><w:gridCol w:w="10186"/><w:gridCol w:w="20"/></w:tblGrid>');
  const hucreGenisligi = { 1318: 3828, 3535: 10186, 147: 20 };
  t = t.replace(/<w:tcW w:w="(\d+)" w:type="pct"\/>/g, (m, w) => (hucreGenisligi[w] ? `<w:tcW w:w="${hucreGenisligi[w]}" w:type="dxa"/>` : m));
  // Satır aralarındaki çok ince boş ayraç satırları çift çizgi gibi görünüyor — kaldırılır
  t = t.replace(/<w:tr [\s\S]*?<\/w:tr>/g, (satir) => (/<w:trHeight w:val="(?:89|62)"\/>/.test(satir) && !satir.replace(/<[^>]+>/g, '').trim() ? '' : satir));
  return xml.slice(0, bas) + t + xml.slice(son);
}

// 20.Risk Analiz Formu: render öncesi XML yamaları
function riskXmlYama(xml) {
  xml = ilkTabloyuBaslikGenisligineGetir(xml);
  // Olası etki metni (şablonda sabit) gruba göre doldurulur
  xml = xml.replace('Bakım, arıza ve kurtarma esnasında kişinin başını çarpma neticesinde ciddi yaralanması veya ölüm', '{olasi_etki}');
  // Düzeltici faaliyet paragrafında negatif sağ girinti (-1302) metni hücrenin dışına taşırıyor
  xml = xml.replace(/(<w:ind[^>]*?) w:right="-\d+"/g, '$1');
  // Hücrelerdeki noWrap uzun metinlerin hücre dışına taşmasına yol açıyor — metin sarılsın
  xml = xml.replace(/<w:noWrap\/>/g, '');
  // LibreOffice'te 1. sayfa birkaç satır taşıyor: alt kenar boşluğu biraz daraltılır
  xml = xml.replace(/(<w:pgMar [^>]*w:bottom=")1417(")/, '$1900$2');
  return tablolariYeniSayfadaBaslat(ilkTablodakiBosSonSatiriKaldir(hucreIciKonumlariDuzelt(birlesikSatirlariTekle(bosDolguTablolariniKaldir(checklistYamasi(xml))))), [1, 2]);
}

// Annex özet alanlarının paragrafları şablonda iki yana yaslı: eklenen satırların kelime
// araları açılıp dağınık görünüyordu — özet etiketli paragraflar sola yaslanır ve biraz
// küçük puntoyla (9 pt) yazılır
function annexOzetParagrafYamasi(xml) {
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    if (!p.replace(/<[^>]+>/g, '').includes('_ozet}')) return p;
    if (/<w:jc [^>]*\/>/.test(p)) {
      p = p.replace(/<w:jc [^>]*\/>/, '<w:jc w:val="left"/>');
    } else if (p.includes('<w:pPr>')) {
      p = p.replace(/<w:pPr>([\s\S]*?)<\/w:pPr>/, (m, ic) => (ic.includes('<w:rPr>')
        ? m.replace('<w:rPr>', '<w:jc w:val="left"/><w:rPr>')
        : `<w:pPr>${ic}<w:jc w:val="left"/></w:pPr>`));
    } else {
      p = p.replace(/^(<w:p[^>]*>)/, '$1<w:pPr><w:jc w:val="left"/></w:pPr>');
    }
    p = p.replace(/<w:sz w:val="\d+"\/>/g, '<w:sz w:val="18"/>').replace(/<w:szCs w:val="\d+"\/>/g, '<w:szCs w:val="18"/>');
    p = p.replace(/<w:rPr>((?:(?!<\/w:rPr>)[\s\S])*?)<\/w:rPr>/g, (m, ic) => (ic.includes('<w:sz ') ? m : `<w:rPr>${ic}<w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>`));
    p = p.replace(/<w:r(>| [^>]*>)(?!<w:rPr>)/g, (m) => `${m}<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>`);
    return p;
  });
}

// 10.CONTRACT § 0.1: eski tip (FORMCHECKBOX) onay kutularından denetim modülüne uyan
// Lifts satırınınki işaretlenir (ffData default=1 — LibreOffice kutuyu işaretli basar).
// Satır metinleri "safety components" satırlarıyla karışmayacak kadar özgüldür.
const CONTRACT_MODUL_SATIRLARI = {
  B: 'Type examination for lifts',
  E: 'Conformity to type based on product quality assurance for lifts',
  H1: 'Conformity based on full quality assurance plus design examination for lifts',
  G: 'Conformity based on unit verification for lifts',
};
function contractModulYamasi(xml, modulKodu) {
  const hedef = CONTRACT_MODUL_SATIRLARI[modulKodu];
  if (!hedef) return xml;
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    const duz = p.replace(/<[^>]+>/g, '');
    if (!duz.includes(hedef)) return p;
    return p.replace('<w:default w:val="0"/>', '<w:default w:val="1"/>');
  });
}

const doldurmaSecenegi = ({ denetim, asansor }, kalem) => ({
  checkboxTagleri: isaretlenecekCheckboxTagleri(ceModulKodu(denetim.modul)),
  ...(kalem?.riskGrup ? { cokluGorseller: { 'risk_analiz_resimlerİ': riskResimAnahtarlari(asansor, kalem.riskGrup) } } : {}),
  ...(kalem?.kod === 'photo' ? { cokluGorseller: fotoGrupAnahtarlari(asansor) } : {}),
  xmlYama: (xml) => {
    // 20.Risk Analiz Formu: Word'ün tablo içine koyduğu sayfa sonları genel yamada LibreOffice'te
    // tablo başına boş satır ekliyor — 2. ve 3. tablo "sayfa başı" paragrafıyla başlatılır
    if (kalem?.riskGrup) return riskXmlYama(xml);
    if (kalem?.kod === 'photo') return fotoXmlYama(xml, asansor);
    const yamali = icindekilerSayfaKirilimi(wordSayfaKirilimlari(hucreIciKonumlariDuzelt(birlesikSatirlariTekle(bosDolguTablolariniKaldir(checklistYamasi(xml))))));
    if (kalem?.kod === 'module-g-certificate') {
      // BUFFERS hücresindeki kullanılmayan tampon yer tutucu satırları ({kab_tamp_1_*}…)
      // kaldırılır: yalnız boşluk basan bu satırlar COUNTERWEIGHT satırını hücrenin
      // altına itiyor, LibreOffice sabit satır yüksekliğinde keserek PDF'e basmıyordu
      let x = bosParagraflariKucult(yamali);
      const adet = (slot) => (asansor?.guvenlikAksamlari ?? []).filter((s) => s.slot === slot).length;
      for (const [onEk, slot] of [['kab_tamp', 'kabin_tamponu'], ['kar_tamp', 'karsi_agirlik_tamponu']]) {
        const n = adet(slot);
        for (let i = 1; i <= 3; i++) if (n <= i) x = paragrafiDegistir(x, `{${onEk}_${i}_marka}`, null);
      }
      return x;
    }
    if (kalem?.kod === 'technical-questionnaire') return anketXmlYamasi(yamali);
    if (kalem?.kod === 'contract') return contractModulYamasi(yamali, ceModulKodu(denetim.modul));
    if (kalem?.kod === 'deviation-report') return riskMaddeAlanlariniKucult(uzunSatirlariEsnet(yamali));
    if (kalem?.kod === 'application-form') return basvuruBosParagraflariniKaldir(yamali, 'I declare that:');
    // Sabit ürün açıklaması satırları etikete çevrilir (makine tipi seçimine göre doldurulur)
    if (kalem?.kod === 'module-b-certificate') {
      return paragrafiDegistir(paragrafiDegistir(yamali, 'traction drive lift for persons and goods', '{urun_aciklama_en}'), 'sürtünme tahrikli asansör, insan ve yük için', '{urun_aciklama_tr}');
    }
    // Modül E sertifikası: sabit firma/asansör tipi/Modül B belge no metinleri etikete çevrilir
    // (sarı vurgulu sertifika no, rapor no ve tarihlere dokunulmaz)
    if (kalem?.kod === 'module-e-certificate') {
      let x = paragrafiDegistir(yamali, 'AKYALİFT ASANSÖR SANAYİ VE TİCARET LİMİTED ŞİRKETİ', '{unvan}');
      x = paragrafiDegistir(x, 'KAZIM KARABEKİR PAŞA MAH. 234.SK. NO:35B MERKEZ/KARAMAN', '{as_firma_adresi}');
      // Firma/adres satırlarının yüksekliği şablonda sabit (2 satır): uzun unvan/adres 3. satıra taşınca
      // kesilip alttaki satırın üstüne biniyordu — satırlar içeriğe göre büyüyebilsin
      x = x.replace(/<w:tr[ >][\s\S]*?<\/w:tr>/g, (r) => (r.includes('{as_firma_adresi}') ? r.replace('w:hRule="exact"', 'w:hRule="atLeast"') : r));
      // Şablondaki adres satırı sarı vurgulu: etikete dönünce vurgu kaldırılır
      x = x.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => (p.includes('{as_firma_adresi}') ? p.replace(/<w:highlight [^>]*\/>/g, '') : p));
      x = paragrafiDegistir(x, 'Machine room less traction drive', '“ {makine_tipi_en}”');
      x = paragrafiDegistir(x, 'Makine Dairesiz Sürtünme Tahrikli', '“ {makine_tipi_tr}”');
      // Üst kenar boşluğu (1,25 cm) başlık öncesindeki boş satırlarla birleşince sayfa üstü çok boş kalıyordu: ~0,5 cm'ye indirilir
      x = x.replace(/(<w:pgMar [^>]*w:top=")709(")/, (_m, a, b) => `${a}280${b}`);
      // İmza tablosu (Nicosia/C. Serafeim/For the Notified Body) sayfaya mutlak konumlu: 13661 tw'de ikinci satırı Word'ün
      // alt sınırına sığmayıp 2. sayfaya taşıyor ve altındaki notlar da onunla kayıyordu — 13400'e alınır (tek sayfa, Word'de doğrulandı)
      x = x.replace(/(<w:tblpPr [^>]*w:tblpY=")13661(")/, (_m, a, b) => `${a}13400${b}`);
      // "above-mentioned          EU-Type" arasındaki fazla boşluk satır sonunda "EU-" kopmasına yol açıyordu
      x = x.replace(/above-mentioned\s{2,}EU-Type/, 'above-mentioned EU-Type');
      return paragrafiDegistir(x, '357.27335/357.27335/IV-B/2026', '{ce_b_belge_nolari}');
    }
    if (kalem?.kod?.startsWith('certificate-annex-')) {
      // Annex: şablondaki Word sayfa kırılımları (boş şablonda hesaplanmış) sabitlenmez; içerik veriye göre
      // doğal akar. Sabitlenince dolu tablolar taşıyıp neredeyse boş sayfalar bırakıyordu
      const akan = icindekilerSayfaKirilimi(hucreIciKonumlariDuzelt(birlesikSatirlariTekle(bosDolguTablolariniKaldir(checklistYamasi(xml)))));
      return gövdeBosParagraflariniTopla(annexOzetParagrafYamasi(annexUcmNotu(akan, asansor)));
    }
    return yamali;
  },
});

// 3.CHECKLIST: şablondaki sabit metinler etiketli satırlarla değiştirilir
// (duraklar, ray ölçüleri, tamponlar için tekrarlı satır). Eski metin
// bulunmazsa (şablon güncellenmişse) hiçbir şey yapılmaz.
function paragrafiDegistir(xml, parca, yeni) {
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    if (!p.replace(/<[^>]+>/g, '').includes(parca)) return p;
    if (yeni === null) return '';
    const acilis = /^<w:p[^>]*>/.exec(p)[0];
    const ppr = /<w:pPr>[\s\S]*?<\/w:pPr>/.exec(p)?.[0] ?? '';
    const run = (p.match(/<w:r[ >][\s\S]*?<\/w:r>/g) ?? []).find((r) => r.includes('<w:t'));
    const rpr = run ? (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(run)?.[0] ?? '') : '';
    return `${acilis}${ppr}<w:r>${rpr}<w:t xml:space="preserve">${yeni}</w:t></w:r></w:p>`;
  });
}

// Tablo hücresindeki ("layoutInCell") metin kutuları Word'de hücreye göre konumlanır,
// LibreOffice ise sayfa konumu verilmişse sayfanın sol üstüne koyar ve kutu başlık/başka
// alanların üzerine kayar. Sayfa konumlu kutular hücrede sütun/paragraf konumuna çevrilir.
function hucreIciKonumlariDuzelt(xml) {
  const tcAralik = [];
  const acik = [];
  for (const m of xml.matchAll(/<w:tc[ >]|<\/w:tc>/g)) {
    if (m[0].startsWith('</')) { const b = acik.pop(); if (b !== undefined) tcAralik.push([b, m.index]); } else acik.push(m.index);
  }
  const hucredeMi = (i) => tcAralik.some(([b, s]) => b < i && i < s);
  return xml.replace(/<wp:anchor [^>]*layoutInCell="1"[\s\S]*?<\/wp:anchor>/g, (a, i) => {
    if (!hucredeMi(i)) return a;
    return a
      .replace(/<wp:positionH relativeFrom="page">/, '<wp:positionH relativeFrom="column">')
      .replace(/<wp:positionV relativeFrom="page">/, '<wp:positionV relativeFrom="paragraph">');
  });
}

// Tüm metin ilk hücrede olan, altındaki satırları boş "dikey birleşik" (vMerge) devam
// hücreleri olan tek sütunlu tablolar (kutu içinde uzun metin): LibreOffice bunları
// sayfalara bölerken sayfa başlarına büyük boşluk bırakıyor. Tek satırlı tabloya çevrilir.
function birlesikSatirlariTekle(xml) {
  return xml.replace(/<w:tbl>[\s\S]*?<\/w:tbl>/g, (t) => {
    if (t.indexOf('<w:tbl>', 1) !== -1 || !t.includes('<w:vMerge w:val="restart"/>')) return t;
    const satirlar = t.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) ?? [];
    if (!satirlar.every((r) => (r.match(/<w:tc>/g) ?? []).length === 1)) return t;
    const devam = (r) => r.includes('<w:vMerge/>');
    if (satirlar.some((r) => devam(r) && /<w:t[ >]|<w:drawing>|<w:pict>/.test(r))) return t;
    const bas = t.indexOf(satirlar[0]);
    const govde = satirlar
      .filter((r) => !devam(r))
      .map((r) => r.replace('<w:vMerge w:val="restart"/>', ''))
      .join('');
    return t.slice(0, bas) + govde + '</w:tbl>';
  });
}

// İÇİNDEKİLER tablosu Word'de yeni sayfada başlar (içinde metin kutusu olan paragraf
// genel kuralın dışında kalır); LibreOffice başlık satırını kapağın altına sığdırıp böler.
function icindekilerSayfaKirilimi(xml) {
  const i = xml.indexOf('<w:t>İÇİNDEKİLER</w:t>');
  if (i === -1) return xml;
  const satir = xml.lastIndexOf('<w:tr ', i);
  const ppr = xml.indexOf('<w:pPr>', satir);
  if (satir === -1 || ppr === -1 || ppr > i || xml.slice(ppr, i).includes('pageBreakBefore')) return xml;
  return `${xml.slice(0, ppr + 7)}<w:pageBreakBefore/>${xml.slice(ppr + 7)}`;
}

// Word'ün sayfa başı işaretli paragrafının hemen öncesindeki tablonun içi boş son satırı yalnız
// yer doldurur; LibreOffice'te sayfanın sonuna sığmayıp neredeyse boş bir sayfa açıyor.
function bosDolguTablolariniKaldir(xml) {
  return xml.replace(
    /<w:tbl>(?:(?!<w:tbl>)[\s\S])*?<\/w:tbl>(?=<w:p[ >](?:(?!<\/w:p>)[\s\S])*?<w:lastRenderedPageBreak\/>)/g,
    (t) => {
      const satirlar = t.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) ?? [];
      const son = satirlar[satirlar.length - 1];
      if (satirlar.length < 2 || /<w:t[ >]|<w:drawing>|<w:pict>|<w:object/.test(son)) return t;
      return t.slice(0, t.lastIndexOf(son)) + '</w:tbl>';
    }
  );
}

// Gövde düzeyindeki (tablo dışı) art arda boş paragraflar tek satıra indirilir, belge sonundaki
// boş paragraflar atılır; sayfa başına/sonuna düşen çoklu boşluklar kalmaz. Şekil/alan/sayfa sonu
// içeren paragraflara dokunulmaz.
function gövdeBosParagraflariniTopla(xml) {
  const bas = xml.indexOf('<w:body>');
  const son = xml.lastIndexOf('<w:sectPr');
  if (bas === -1 || son === -1) return xml;
  const govde = xml.slice(bas + 8, son);
  const parcalar = [];
  let i = 0;
  while (i < govde.length) {
    if (govde.startsWith('<w:tbl>', i)) {
      let d = 0; let j = i;
      for (const m of govde.slice(i).matchAll(/<w:tbl>|<\/w:tbl>/g)) {
        d += m[0] === '<w:tbl>' ? 1 : -1;
        if (d === 0) { j = i + m.index + m[0].length; break; }
      }
      if (j === i) return xml;
      parcalar.push({ t: 'tbl', s: govde.slice(i, j) }); i = j;
    } else if (/^<w:p[ >]/.test(govde.slice(i, i + 5))) {
      const j = govde.indexOf('</w:p>', i) + 6;
      if (j < 6) return xml;
      parcalar.push({ t: 'p', s: govde.slice(i, j) }); i = j;
    } else {
      const m = /<w:(tbl|p)[ >]/.exec(govde.slice(i + 1));
      const j = m ? i + 1 + m.index : govde.length;
      parcalar.push({ t: 'x', s: govde.slice(i, j) }); i = j;
    }
  }
  const bos = (x) => x.t === 'p' && !/<w:t[ >]|<w:drawing|<w:pict|<w:br|<w:sectPr|<w:object|<w:fldChar|<w:instrText|AlternateContent/.test(x.s);
  const sonuc = [];
  for (let k = 0; k < parcalar.length; k++) {
    if (bos(parcalar[k]) && sonuc.length && bos(sonuc[sonuc.length - 1])) continue;
    sonuc.push(parcalar[k]);
  }
  while (sonuc.length && (bos(sonuc[sonuc.length - 1]) || sonuc[sonuc.length - 1].t === 'x')) sonuc.pop();
  // Belge bir paragrafla bitmeli (sectPr öncesi tablo Word'de geçersiz)
  if (sonuc.length && sonuc[sonuc.length - 1].t === 'tbl') sonuc.push({ t: 'p', s: '<w:p><w:pPr><w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>' });
  return xml.slice(0, bas + 8) + sonuc.map((x) => x.s).join('') + xml.slice(son);
}

// Tablo dışındaki boş paragraflar (yalnız boşluk bırakan) 2 pt'ye indirilir: LibreOffice
// satır yüksekliklerini biraz büyük hesapladığı için tek sayfalık belgeler ikinci sayfaya taşıyor.
// İlk tablonun metinsiz son satırı LibreOffice'te sayfaya sığmayıp tek başına sonraki sayfaya
// taşıyor (Word'de sığıyor) — görünür içeriği olmayan bu satır kaldırılır
function ilkTablodakiBosSonSatiriKaldir(xml) {
  const son = xml.indexOf('</w:tbl>');
  const satirBas = xml.lastIndexOf('<w:tr ', son);
  if (son === -1 || satirBas === -1) return xml;
  const satir = xml.slice(satirBas, son);
  if (!/<w:t[ >]/.test(satir)) xml = xml.slice(0, satirBas) + xml.slice(son);
  // Yeni son satırın hücrelerindeki sondaki boş paragraflar da atılır (en az biri kalır)
  const bit = xml.indexOf('</w:tbl>');
  const bas = xml.lastIndexOf('<w:tr ', bit);
  const temiz = xml.slice(bas, bit).replace(/<w:tc>[\s\S]*?<\/w:tc>/g, (hucre) => {
    const bos = /<w:p(?: [^>]*)?(?:\/>|>(?:(?!<w:t[ >]|<w:drawing|<w:br)[\s\S])*?<\/w:p>)(?=(?:<w:p(?: [^>]*)?(?:\/>|>(?:(?!<w:t[ >]|<w:drawing|<w:br)[\s\S])*?<\/w:p>))*<\/w:tc>$)/g;
    return hucre.replace(bos, (m, ofs) => (hucre.slice(0, ofs).includes('<w:p') && ofs > hucre.indexOf('<w:p') ? '' : m));
  });
  // Kaldırılan boş satırın taşıdığı alt çizgi son satıra verilir
  const cizgili = temiz.replace(/<w:bottom w:val="nil"\/>/g, '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="auto"/>');
  return xml.slice(0, bas) + cizgili + xml.slice(bit);
}

// Verilen sıradaki (0 tabanlı) gövde tablolarından hemen önce, yeni sayfa başlatan çok küçük
// bir paragraf eklenir; tablo içindeki lastRenderedPageBreak izleri (Word'ün eski yerleşimi)
// kaldırılır (LibreOffice tablo içi sayfa sonunu boş satır olarak bırakıyor)
function tablolariYeniSayfadaBaslat(xml, siralar) {
  xml = xml.replace(/<w:lastRenderedPageBreak\/>/g, '');
  const baslar = [];
  for (let i = xml.indexOf('<w:tbl>'); i !== -1; i = xml.indexOf('<w:tbl>', i + 1)) baslar.push(i);
  const kirim = '<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>';
  for (const sira of [...siralar].sort((a, b) => b - a)) {
    if (baslar[sira] === undefined) continue;
    // Tablodan hemen önceki boş paragraflar (sığmayınca fazladan boş sayfa üretirler) atılır
    let bas = baslar[sira];
    for (;;) {
      const onceki = xml.slice(0, bas).match(/<w:p(?: [^>]*)?\/>$|<w:p(?: [^>]*)?>(?:(?!<w:p[ >]|<\/w:p>|<w:t[ >]|<w:drawing|<w:br|<w:sectPr)[\s\S])*<\/w:p>$/);
      if (!onceki) break;
      bas -= onceki[0].length;
    }
    xml = xml.slice(0, bas) + kirim + xml.slice(baslar[sira]);
  }
  return xml;
}

// Sapma raporunda madde metinleri sabit yükseklikli satıra sığmaz (kesilir):
// yüksek (içerik) satırları "en az" yüksekliğe çevrilir, böylece metne göre uzar
function uzunSatirlariEsnet(xml) {
  return xml.replace(/<w:trHeight w:hRule="exact" w:val="(\d+)"\/>/g, (m, v) => (Number(v) >= 900 ? `<w:trHeight w:hRule="atLeast" w:val="${v}"/>` : m));
}

// Standarttan sapma raporu: risk maddesi alanları (standart maddeleri / onaylanan tasarım)
// 8 pt (w:sz 16) yazılır; şablonda yalnız szCs vardı, boyut stil varsayılanından geliyordu
function riskMaddeAlanlariniKucult(xml) {
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    const duz = p.replace(/<[^>]+>/g, '');
    if (!duz.includes('{risk_standart_maddeleri}') && !duz.includes('{risk_uygulama_maddeleri}')) return p;
    const rpr = '<w:sz w:val="16"/><w:szCs w:val="16"/>';
    // Mevcut boyutlar 16'ya çekilir; boyutu olmayan rPr'lara eklenir (paragraf işareti dahil)
    p = p.replace(/<w:sz w:val="\d+"\/>/g, '<w:sz w:val="16"/>').replace(/<w:szCs w:val="\d+"\/>/g, '<w:szCs w:val="16"/>');
    p = p.replace(/<w:rPr>((?:(?!<\/w:rPr>)[\s\S])*?)<\/w:rPr>/g, (m, ic) => {
      const yeni = ic.includes('<w:sz ') ? ic : ic.replace(/(<w:szCs [^>]*\/>)/, '<w:sz w:val="16"/>$1');
      return `<w:rPr>${yeni.includes('<w:sz ') ? yeni : yeni + rpr}</w:rPr>`;
    });
    return p;
  });
}

function bosParagraflariKucult(xml) {
  const tablolar = [];
  let derinlik = 0;
  let bas = 0;
  for (const m of xml.matchAll(/<w:tbl>|<\/w:tbl>/g)) {
    if (m[0] === '<w:tbl>') { if (derinlik === 0) bas = m.index; derinlik += 1; }
    else { derinlik -= 1; if (derinlik === 0) tablolar.push([bas, m.index]); }
  }
  const tabloIcinde = (i) => tablolar.some(([b, e]) => b < i && i < e);
  return xml.replace(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*?<\/w:p>/g, (p, i) => {
    if (/<w:t[ >]|<w:drawing>|<w:pict>|<w:br|<w:sectPr|<w:object/.test(p) || tabloIcinde(i)) return p;
    const kucuk = '<w:rPr><w:sz w:val="4"/><w:szCs w:val="4"/></w:rPr>';
    if (/<w:pPr>/.test(p)) {
      return p.includes('<w:rPr>') ? p.replace(/<w:rPr>[\s\S]*?<\/w:rPr>(?=<\/w:pPr>)/, kucuk) : p.replace('</w:pPr>', `${kucuk}</w:pPr>`);
    }
    return p.replace(/^(<w:p[^>]*>)/, `$1<w:pPr>${kucuk}</w:pPr>`);
  });
}

// Word, sayfanın başladığı yere <w:lastRenderedPageBreak/> yazar. LibreOffice satır
// yüksekliklerini biraz farklı hesapladığı için başlık/tablo satırları sayfa altına
// kayıp içerikten ayrılıyor. Word'ün sayfa başlattığı paragraflar (ve tabloların ilk
// satırı) gerçek sayfa sonuna çevrilir: sayfalar Word'deki gibi başlar.
function wordSayfaKirilimlari(xml) {
  const BASLA = '<w:pageBreakBefore/>';
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p, i) => {
    const m = p.indexOf('<w:lastRenderedPageBreak/>');
    if (m === -1 || p.includes('pageBreakBefore') || p.indexOf('<w:p ', 1) !== -1) return p;
    if (/<w:t[ >]/.test(p.slice(0, m))) return p; // sayfa paragrafın ortasında başlıyor
    const once = xml.slice(0, i);
    if (!once.includes('<w:p ') && !once.includes('<w:p>')) return p; // belgenin ilk paragrafı
    const tablo = once.lastIndexOf('<w:tbl>');
    const tabloKapanis = once.lastIndexOf('</w:tbl>');
    if (tablo > tabloKapanis) {
      // tablo içinde: yalnız tablonun ilk satırının ilk paragrafı
      const tabloOnu = once.slice(tablo);
      if (/<w:p[ >]/.test(tabloOnu) || tabloOnu.includes('</w:tr>')) return p;
    }
    if (/^<w:p[^>]*>\s*<w:pPr>/.test(p)) {
      return p.replace(/(<w:pPr>(?:<w:pStyle[^>]*\/>)?(?:<w:keepNext\/>)?(?:<w:keepLines\/>)?)/, `$1${BASLA}`);
    }
    return p.replace(/^(<w:p[^>]*>)/, `$1<w:pPr>${BASLA}</w:pPr>`);
  });
}

// 1.APPLICATION FROM: 1. sayfa LibreOffice'te tam doluyor; tablodan sonraki boş paragraflar 2. sayfaya
// taşıyıp boş bir sayfa oluşturuyor ("I declare that:" zaten sayfa başına alınıyor). O paragraflar atılır.
function basvuruBosParagraflariniKaldir(xml, hedefMetin) {
  const hedef = xml.indexOf(hedefMetin);
  if (hedef === -1) return xml;
  let bas = xml.lastIndexOf('<w:p ', hedef);
  if (bas === -1) bas = xml.lastIndexOf('<w:p>', hedef);
  let onceki = xml.slice(0, bas);
  const bosParagraf = /<w:p(?: [^>]*)?>(?:(?!<\/w:p>)[\s\S])*<\/w:p>\s*$/;
  for (;;) {
    const m = bosParagraf.exec(onceki);
    if (!m || /<w:t[ >]|<w:drawing|<w:pict|<w:br|<w:sectPr|<w:tbl/.test(m[0])) break;
    onceki = onceki.slice(0, m.index);
  }
  return onceki + xml.slice(bas);
}

// Certificate Annex Modul B "Ascending car overspeed protection" alanı. Bazı annex şablonlarında
// alan {ucm_acop_ozet} etiketi, bazılarında sabit cümle ("The control board and speed regulator
// components are included in this area.") olarak durur. Çözüm "Kart + Hız Reg. + Fren" ise alan,
// küçük / eğik / koyu gri (siyahın bir alt tonu) İngilizce açıklama notuyla değiştirilir; diğer
// çözümlerde sabit cümle yerine {ucm_acop_ozet} (seçilen UCM/ACOP belgeleri) yazılır.
const UCM_KART_REG_FREN_NOTU = '* The ascending car overspeed protection (UCM/ACOP) is achieved through the combined selection of the control card, overspeed governor and brake (safety gear) components.';
const UCM_SABIT_CUMLE = 'The control board and speed regulator components are included in this area.';
function annexUcmNotu(xml, asansor) {
  const notVar = ucmTuru(asansor) === 'kart-reg-fren';
  let islendi = false;
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => {
    if (islendi) return p;
    const metin = p.replace(/<[^>]+>/g, '');
    const etiketli = metin.includes('{ucm_acop_ozet}');
    const sabit = metin.includes(UCM_SABIT_CUMLE);
    if (!etiketli && !sabit) return p;
    islendi = true;
    const ppr = /<w:pPr>[\s\S]*?<\/w:pPr>/.exec(p)?.[0] ?? '<w:pPr></w:pPr>';
    const acilis = /^<w:p[^>]*>/.exec(p)[0];
    const fonts = /<w:rFonts[^>]*\/>/.exec(p)?.[0] ?? '';
    if (notVar) {
      const yeniPpr = ppr.replace(/<w:numPr>[\s\S]*?<\/w:numPr>/, '').replace(/<w:rPr>[\s\S]*?<\/w:rPr>/, '');
      return `${acilis}${yeniPpr}<w:r><w:rPr>${fonts}<w:i/><w:iCs/><w:color w:val="404040"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr><w:t xml:space="preserve">${UCM_KART_REG_FREN_NOTU}</w:t></w:r></w:p>`;
    }
    if (sabit) {
      const run = (p.match(/<w:r[ >][\s\S]*?<\/w:r>/g) ?? []).find((r) => r.includes('<w:t'));
      const rpr = run ? (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(run)?.[0] ?? '') : '';
      return `${acilis}${ppr}<w:r>${rpr}<w:t xml:space="preserve">{ucm_acop_ozet}</w:t></w:r></w:p>`;
    }
    return p;
  });
}

function checklistYamasi(xml) {
  const y = [
    ['{durak_sayisi}  (-2', '{durak_sayisi}  ({durak_listesi})  /   {as_seyir_mes} m / {makine_konum}'],
    ['Car: Number of Rails', 'Car: Number of Rails 2 Type {kabin_ray_turu} Dimensions {kabin_ray_olcu} mm'],
    ['Counterweight: Number of Rails', 'Counterweight: Number of Rails 2 Type {kar_ray_turu} Dimensions {kar_ray_olcu} mm'],
    ['Car: Number: {kab_tamp_adet}', '{#kab_tamponlar}Car: Number: {adet} Manufacturer: {marka} Type: {tip}{/kab_tamponlar}'],
    [' Type: {kab_tamp_tip}', null],
    ['Counterweight: Number: {kar_tamp_adet}', '{#kar_tamponlar}Counterweight: Number: {adet} Manufacturer: {marka} Type: {tip}{/kar_tamponlar}'],
  ];
  const yamali = y.reduce((x, [parca, yeni]) => paragrafiDegistir(x, parca, yeni), xml);
  // Denetçi imza kutusu sayfanın sol üstüne sabitlenmiş; SIGNATURE satırının
  // yanına (son sayfada sayfaya göre sabit) alınır
  return yamali.replace('layoutInCell="1" allowOverlap="1" wp14:anchorId="04CAB736"', 'layoutInCell="0" allowOverlap="1" wp14:anchorId="04CAB736"').replace(
    '<wp:positionH relativeFrom="page"><wp:posOffset>-592709</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>98679</wp:posOffset></wp:positionV>',
    '<wp:positionH relativeFrom="page"><wp:posOffset>5143500</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>6223000</wp:posOffset></wp:positionV>'
  );
}

const sablonDosyasi = (kalem, baglam) => (kalem.dosyaFn ? kalem.dosyaFn(baglam) : kalem.dosya);
// Teknik dosya / Tüv forms şablonları denetimde seçilen sete göre klasörlenir
function sablonKlasoru(kalem, baglam) {
  if (kalem.klasor === CE) return setSecimi(baglam.denetim.teknikDosyaSeti, TEKNIK_DOSYA_SETLERI, CE);
  if (kalem.klasor === TUV) return setSecimi(baglam.denetim.tuvFormsSeti, TUV_FORMS_SETLERI, TUV);
  return kalem.klasor;
}
const sablonYolu = (kalem, baglam) => path.join(TEMPLATES_DIR, sablonKlasoru(kalem, baglam), sablonDosyasi(kalem, baglam));

// ---- Dosya kalemleri (liste ucu) ----
const KAPI_KILIT_SLOTLARI = ['durak_kapi_kilidi', 'durak_kapi_kilidi_2', 'kabin_kapi_kilidi', 'kabin_kapi_kilidi_2'];
// Seçili kapılar: asansörde kayıtlı kilit satırları + (Modül B) denetimde seçilen kapı kilidi komponentleri
const kapiKilitMarkalari = (asansor, denetim) => [
  ...(asansor?.guvenlikAksamlari ?? []).filter((s) => KAPI_KILIT_SLOTLARI.includes(s.slot)).map((s) => s.markaSnapshot),
  ...(denetim?.guvenlikAksamlari ?? []).filter((s) => KAPI_KILIT_SLOTLARI.includes(s.bilesenTipiKodu)).map((s) => s.marka),
].filter(Boolean);
// function bildirimi: DENETIM_G_KALEMLERI tanımı bu satırdan önce çalıştığı için (hoisting) const olamaz
function kapiKilidiVar({ asansor, denetim }) {
  return kapiKilitMarkalari(asansor, denetim).length > 0
    || (asansor?.guvenlikAksamlari ?? []).some((s) => s.slot === 'yangin_sizdirmazlik_raporu' || s.slot === 'sarkac_test_raporu');
}

// Seçili kapıların raporu: asansöre kaydedilmiş rapor satırları + kapı kilidi markalarının katalogdaki raporları
async function kapiRaporlari({ asansor, denetim }, kalem) {
  const satirlar = asansor?.guvenlikAksamlari ?? [];
  const idler = satirlar.filter((s) => s.slot === kalem.rapor && s.aksamBelgesiId).map((s) => String(s.aksamBelgesiId));
  const markalar = [...new Set(kapiKilitMarkalari(asansor, denetim))];
  // Marka eşleşmesi büyük/küçük harf ve baştaki/sondaki boşluğa duyarsız yapılır
  const norm = (s) => String(s ?? '').trim().toLocaleLowerCase('tr-TR');
  const markaKumesi = new Set(markalar.map(norm));
  const raporlar = await AksamBelgesi.find({ bilesenTipiKodu: kalem.rapor }).lean();
  const belgeler = raporlar.filter((b) => idler.includes(String(b._id)) || markaKumesi.has(norm(b.marka)));
  const dosyalar = [...new Map(belgeler.filter((b) => b.dosya).map((b) => [b.dosya.dosyaAnahtari, b.dosya])).values()];
  return { dosyalar, altBilgi: [...new Set(belgeler.filter((b) => b.dosya).map((b) => b.marka).filter(Boolean))].join(', ') };
}

async function aksamBelgeleri(asansor, kalem, baglam = {}) {
  if (kalem.rapor) return kapiRaporlari({ asansor, denetim: baglam.denetim }, kalem);
  if (kalem.halat) {
    // Halat belgesi: asansörde seçili halat markası + tipine uyan katalog belgesi
    if (!asansor?.halatMarka) return { dosyalar: [], altBilgi: '' };
    const belgeler = await AksamBelgesi.find({ bilesenTipiKodu: 'halat', marka: asansor.halatMarka }).lean();
    const uygun = belgeler.filter((b) => !asansor.halatTipi || (b.tipler ?? []).includes(asansor.halatTipi));
    const secilen = (uygun.length ? uygun : belgeler).filter((b) => b.dosya);
    return {
      dosyalar: secilen.map((b) => b.dosya),
      altBilgi: [asansor.halatMarka, asansor.halatTipi].filter(Boolean).join(' — '),
    };
  }
  const grup = aksamGrubu(asansor, kalem.slotlar);
  if (!grup) return { dosyalar: [], altBilgi: '' };
  const belgeler = grup.belgeIdler.length
    ? await AksamBelgesi.find({ _id: { $in: grup.belgeIdler } }).lean()
    : [];
  const dosyalar = [...new Map(belgeler.filter((b) => b.dosya).map((b) => [b.dosya.dosyaAnahtari, b.dosya])).values()];
  return { dosyalar, altBilgi: [grup.marka, grup.tip].filter(Boolean).join(' — ') };
}

function dosyaKalemi(kalem, { denetim, firma, asansor }) {
  const tekil = (s) => (s ? [s] : []);
  switch (kalem.kod) {
    case 'building-permit': return tekil(asansor?.yapiRuhsatiDosya);
    case 'calculations': return tekil(asansor?.asansorProjesiDosya ?? denetim.ekProje);
    case 'type-projects': return denetim.tipProjeler ?? [];
    // 9.1: firmanın SMM bilgilerinde yüklü sözleşme (yoksa "eksik")
    case 'project-service-contract': return tekil(firma?.smmSozlesme);
    // 9.2: SMM firmasındaki mühendislerin SMM belgeleri + imza sirküleri + büro tescil belgesi.
    // SMM bilgileri firma kaydından gelir (eski asansör kopyaları yedek); yüklü olmayan belge atlanır
    case 'engineers-competency':
      return ['smmMakMuhSmmBelgesi', 'smmMakMuhImzaSirkusu', 'smmElkMuhSmmBelgesi', 'smmElkMuhImzaSirkusu', 'smmBuroTescilBelgesi']
        .flatMap((alan) => tekil(firma?.[alan] || asansor?.[alan]));
    // 14.1 (Modül E): denetimde seçilen Modul B CE belgeleri; seçim yoksa (ya da
    // seçimde hiç B yoksa) firmadaki tüm B belgeleri (E beyanı B tip incelemesine dayanır)
    case 'modul-b-belgeleri': {
      const secili = (denetim.ceBelgeIdleri ?? []).map(String);
      const bler = (firma?.ceBelgeleri ?? []).filter((ce) => ceModulKodu(ce.modul) === 'B');
      const secilenler = secili.length ? bler.filter((ce) => ce._id && secili.includes(String(ce._id))) : bler;
      return (secilenler.length ? secilenler : bler).map((ce) => ce.dosya).filter(Boolean);
    }
    default: return [];
  }
}

async function kalemListesi(baglam) {
  const { denetim } = baglam;
  const uretilenler = new Map((denetim.uretilenBelgeler ?? []).map((u) => [u.sablonKodu, u]));
  const ozetler = new Map();
  try {
    const veri = await denetimVerisi(baglam);
    for (const k of aktifKalemler(baglam).filter((x) => x.tip === 'sablon' && x.hazir !== false && uretilenler.has(x.kod))) {
      ozetler.set(k.kod, await kaynakOzeti(sablonYolu(k, baglam), await kalemVerisi(veri, k, baglam), baglam.firma));
    }
  } catch { /* özet hesaplanamazsa güncellik bilgisi verilmez */ }

  const sonuc = [];
  for (const k of aktifKalemler(baglam)) {
    const satir = { no: k.no, kod: k.kod, ad: k.ad, tip: k.tip };
    // İsteğe bağlı kalem: dosya yoksa "eksik" sayılmaz (Tümünü İndir'i engellemez)
    if (k.opsiyonel) satir.opsiyonel = true;
    // Yazdırma öncesi sorulan seçenek (örn. Modül B sertifikasında makine tipi)
    if (k.secim === 'makineTipi') {
      satir.secim = {
        alan: 'makineTipi',
        etiket: 'Ürün açıklaması',
        deger: makineTipiDegeri(baglam.denetim, baglam.asansor),
        secenekler: MAKINE_TIPI_SECENEKLERI.map(({ deger, etiket }) => ({ deger, etiket })),
      };
    }
    if (k.tip === 'sablon') {
      if (k.hazir === false) {
        satir.hazirDegil = true;
        satir.altBilgi = 'Alan eşlemesi sonraki adımda eklenecek';
        satir.uretilen = null;
      } else {
        const u = uretilenler.get(k.kod);
        satir.uretilen = u ? { docx: u.docx, pdf: u.pdf, uretimTarihi: u.uretimTarihi } : null;
        satir.eskimis = !!u && ozetler.has(k.kod) && u.kaynakOzeti !== ozetler.get(k.kod);
      }
    } else if (k.tip === 'aksam') {
      const { dosyalar, altBilgi } = await aksamBelgeleri(baglam.asansor, k, baglam);
      // Kapı raporları yalnız belge varsa listelenir
      if (k.rapor && !dosyalar.length) continue;
      satir.dosyalar = dosyalar;
      if (altBilgi) satir.altBilgi = altBilgi;
    } else {
      satir.dosyalar = dosyaKalemi(k, baglam);
      if (k.altBilgi) satir.altBilgi = k.altBilgi;
    }
    sonuc.push(satir);
  }
  return sonuc;
}

// ---- Üretim ----
async function belgeKaydet(denetimId, kalem, ozet, docxBuffer, pdfBuffer) {
  const ad = taban(kalem);
  const docxKey = buildObjectKey('denetimler', `${ad}.docx`);
  const pdfKey = buildObjectKey('denetimler', `${ad}.pdf`);
  await Promise.all([putObject(docxKey, docxBuffer, DOCX_MIME), putObject(pdfKey, pdfBuffer, 'application/pdf')]);
  const kayit = {
    sablonKodu: kalem.kod,
    sablonAdi: kalem.ad,
    docx: slotOlustur(docxKey, `${ad}.docx`, DOCX_MIME, docxBuffer.length),
    pdf: slotOlustur(pdfKey, `${ad}.pdf`, 'application/pdf', pdfBuffer.length),
    uretimTarihi: new Date(),
    kaynakOzeti: ozet,
  };
  const onceki = await Denetim.findOneAndUpdate(
    { _id: denetimId },
    { $pull: { uretilenBelgeler: { sablonKodu: kalem.kod } } },
    { returnDocument: 'before', projection: { uretilenBelgeler: 1 } }
  ).lean();
  await Denetim.updateOne({ _id: denetimId }, { $push: { uretilenBelgeler: kayit } });
  const eski = (onceki?.uretilenBelgeler ?? []).find((u) => u.sablonKodu === kalem.kod);
  await anahtarlariSil([eski?.docx?.dosyaAnahtari, eski?.pdf?.dosyaAnahtari]);
}

const uretilebilirKalem = (baglam, kod) => aktifKalemler(baglam).find((k) => k.kod === kod && k.tip === 'sablon' && k.hazir !== false);

async function kalemUret(denetimId, kod, slot, { zorla, ctx }) {
  const baglam = await denetimYukle(denetimId);
  if (!baglam) throw new Error('Denetim bulunamadı');
  const kalem = uretilebilirKalem(baglam, kod);
  if (!kalem) throw new Error('Bu belge henüz yazdırılamıyor');
  if (!yazdirModulu(baglam.denetim)) throw new Error('Yazdırma listesi şimdilik yalnız Modül G, B, E ve H1 için hazır');
  if (!kalemAktif(kalem, baglam)) throw new Error('Bu belge bu denetim için gerekli değil (risk analizi yok)');
  const yol = sablonYolu(kalem, baglam);
  await fs.access(yol).catch(() => { throw new Error(`Şablon dosyası bulunamadı: ${kalem.klasor}/${sablonDosyasi(kalem, baglam)}`); });
  const veri = await denetimVerisi(baglam);
  const kVeri = await kalemVerisi(veri, kalem, baglam);
  const ozet = await kaynakOzeti(yol, kVeri, baglam.firma);
  const mevcut = (baglam.denetim.uretilenBelgeler ?? []).find((u) => u.sablonKodu === kod);
  if (!zorla && mevcut?.kaynakOzeti === ozet && mevcut.docx?.dosyaAnahtari && mevcut.pdf?.dosyaAnahtari) {
    return { durum: 'guncel' };
  }
  ctx.faz('hazirlaniyor');
  const docxBuffer = await sablonDoldur(yol, kVeri, baglam.firma, doldurmaSecenegi(baglam, kalem));
  ctx.faz('cevriliyor');
  const pdfBuffer = await convertDocxToPdf(docxBuffer, slot);
  ctx.faz('kaydediliyor');
  await belgeKaydet(denetimId, kalem, ozet, docxBuffer, pdfBuffer);
  return { durum: 'uretildi' };
}

async function topluUret(denetimId, slot, { ctx }) {
  const baglam = await denetimYukle(denetimId);
  if (!baglam) throw new Error('Denetim bulunamadı');
  if (!yazdirModulu(baglam.denetim)) throw new Error('Yazdırma listesi şimdilik yalnız Modül G, B, E ve H1 için hazır');
  const veri = await denetimVerisi(baglam);
  const mevcutlar = new Map((baglam.denetim.uretilenBelgeler ?? []).map((u) => [u.sablonKodu, u]));

  ctx.faz('hazirlaniyor');
  // Doldurulan DOCX'ler bellekte BİRİKTİRİLMEZ, geçici klasöre yazılır; kaydetme
  // aşamasında tek tek geri okunur (canlıda 512 MB bellek sınırı aşılıyordu)
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'yazdir-toplu-'));
  try {
    const hazirlar = [];
    for (const kalem of aktifKalemler(baglam).filter((k) => k.tip === 'sablon' && k.hazir !== false)) {
      if (ctx.iptalMi()) return ctx.iptalEt();
      ctx.durum(kalem.kod, 'uretiliyor');
      try {
        const yol = sablonYolu(kalem, baglam);
        await fs.access(yol).catch(() => { throw new Error(`Şablon dosyası bulunamadı: ${kalem.klasor}/${sablonDosyasi(kalem, baglam)}`); });
        const kVeri = await kalemVerisi(veri, kalem, baglam);
        const ozet = await kaynakOzeti(yol, kVeri, baglam.firma);
        const mevcut = mevcutlar.get(kalem.kod);
        if (mevcut?.kaynakOzeti === ozet && mevcut.docx?.dosyaAnahtari && mevcut.pdf?.dosyaAnahtari) {
          ctx.durum(kalem.kod, 'guncel');
          continue;
        }
        const docxBuffer = await sablonDoldur(yol, { ...kVeri }, baglam.firma, doldurmaSecenegi(baglam, kalem));
        const docxYolu = path.join(tmpDir, `${String(hazirlar.length).padStart(3, '0')}.docx`);
        await fs.writeFile(docxYolu, docxBuffer);
        hazirlar.push({ kalem, ozet, docxYolu });
        ctx.durum(kalem.kod, 'hazir');
      } catch (err) {
        ctx.durum(kalem.kod, 'hata', err.message);
      }
    }
    if (!hazirlar.length) return { durum: 'guncel' };
    if (ctx.iptalMi()) return ctx.iptalEt();

    ctx.faz('cevriliyor');
    const pdfYollari = await topluPdfCevir(
      hazirlar.map((h) => h.docxYolu),
      path.join(tmpDir, 'cikti'),
      slot,
      (i) => ctx.durum(hazirlar[i].kalem.kod, 'cevrildi')
    );

    ctx.faz('kaydediliyor');
    // Belgeler TEK TEK okunup kaydedilir; çevrilemeyen tek tek yeniden denenir
    for (let i = 0; i < hazirlar.length; i++) {
      const h = hazirlar[i];
      try {
        const docxBuffer = await fs.readFile(h.docxYolu);
        let pdf = pdfYollari[i] ? await fs.readFile(pdfYollari[i]) : null;
        if (!pdf) {
          pdf = await convertDocxToPdf(docxBuffer, slot);
          ctx.durum(h.kalem.kod, 'cevrildi');
        }
        await belgeKaydet(denetimId, h.kalem, h.ozet, docxBuffer, pdf);
        ctx.durum(h.kalem.kod, 'tamam');
      } catch (err) {
        ctx.durum(h.kalem.kod, 'hata', err.message);
      }
    }
    return { durum: 'uretildi' };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

const calistir = (id) => (kod, slot, secenek) => (kod ? kalemUret(id, kod, slot, secenek) : topluUret(id, slot, secenek));

// ---- Rotalar (/api/denetimler altına, denetim router'ından ÖNCE) ----
// Denetim yazdırma rotaları (:id): kullanıcı bu denetimi göremiyorsa 404 (bellek içi iş rotaları dahil)
const router = express.Router();
router.param('id', kayitKorumasi('denetim'));

// Modul B: Tip Projeler alanında seçilebilen Certificate Annex formları
router.get('/annex-secenekleri', async (_req, res) => {
  try {
    res.json((await annexSecenekleri()).map(({ etiket }) => ({ etiket })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id/yazdir', async (req, res) => {
  try {
    const baglam = await denetimYukle(req.params.id);
    if (!baglam) return res.status(404).json({ message: 'Denetim bulunamadı' });
    if (!yazdirModulu(baglam.denetim)) {
      return res.json({ sablonSeti: baglam.denetim.modul || '', kalemler: [], mesaj: 'Yazdırma listesi şimdilik yalnız Modül G, B, E ve H1 için hazır.' });
    }
    res.json({
      sablonSeti: YAZDIR_MODUL_ETIKETI[ceModulKodu(baglam.denetim.modul)],
      teknikDosyaSeti: setSecimi(baglam.denetim.teknikDosyaSeti, TEKNIK_DOSYA_SETLERI, CE),
      tuvFormsSeti: setSecimi(baglam.denetim.tuvFormsSeti, TUV_FORMS_SETLERI, TUV),
      kalemler: await kalemListesi(baglam),
      // İndirilen ZIP adı: "<Modül> <askı> <hız> <kapasite> <MR/MRL> <Firma adı> Denetim Raporu"
      zipAdi: [
        YAZDIR_MODUL_ETIKETI[ceModulKodu(baglam.denetim.modul)],
        baglam.asansor?.askiTipi?.replace(':', '-'),
        baglam.asansor?.hiz != null ? `${baglam.asansor.hiz} ms` : '',
        baglam.asansor?.beyanYuku != null && baglam.asansor?.beyanYuku !== '' ? `${baglam.asansor.beyanYuku} kg` : '',
        baglam.asansor?.makinaKonumu,
        baglam.firma?.ad,
        'Denetim Raporu',
      ].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/yazdir/:kod', async (req, res) => {
  try {
    const baglam = await denetimYukle(req.params.id);
    if (!baglam) return res.status(404).json({ message: 'Denetim bulunamadı' });
    const kalem = uretilebilirKalem(baglam, req.params.kod);
    if (!kalem) return res.status(400).json({ message: 'Bu belge henüz yazdırılamıyor' });
    if (aktifTopluIs(req.params.id)) return res.status(409).json({ message: 'Toplu yazdırma sürüyor — bitmesini bekleyin.' });
    const isId = isBaslat({
      tescilId: req.params.id,
      tip: 'tekli',
      ad: `${kalem.no}-${kalem.ad}`,
      kalemler: [{ kod: kalem.kod, no: kalem.no, ad: kalem.ad }],
      zorla: req.body?.zorla === true,
      calistir: calistir(req.params.id),
    });
    res.status(202).json({ isId });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

router.post('/:id/yazdir-toplu', async (req, res) => {
  try {
    if (!(await Denetim.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Denetim bulunamadı' });
    const mevcut = aktifTopluIs(req.params.id);
    if (mevcut) return res.status(202).json({ isId: mevcut, mevcut: true });
    if (tescildeAktifIsVar(req.params.id)) {
      return res.status(409).json({ message: 'Bu denetimde başka bir yazdırma sürüyor — bitmesini bekleyin.' });
    }
    const baglam = await denetimYukle(req.params.id);
    const isId = isBaslat({
      tescilId: req.params.id,
      tip: 'toplu',
      ad: 'Tümünü Yazdır',
      kalemler: aktifKalemler(baglam).filter((k) => k.tip === 'sablon' && k.hazir !== false).map(({ kod, no, ad }) => ({ kod, no, ad })),
      zorla: false,
      calistir: calistir(req.params.id),
    });
    res.status(202).json({ isId, mevcut: false });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

router.get('/:id/yazdir/isler', (req, res) => res.json(tescilIsleri(req.params.id)));

router.delete('/:id/yazdir/isler/:isId', (req, res) => {
  const iptal = isIptal(req.params.id, req.params.isId);
  res.status(iptal ? 200 : 404).json({ iptal });
});

router.delete('/:id/yazdir', async (req, res) => {
  try {
    if (tescildeAktifIsVar(req.params.id)) {
      return res.status(409).json({ message: 'Devam eden yazdırma var — bitmesini bekleyin veya iptal edin.' });
    }
    const denetim = await Denetim.findById(req.params.id).lean();
    if (!denetim) return res.status(404).json({ message: 'Denetim bulunamadı' });
    const liste = denetim.uretilenBelgeler ?? [];
    await Denetim.updateOne({ _id: denetim._id }, { $set: { uretilenBelgeler: [] } });
    const silinen = await anahtarlariSil(liste.flatMap((u) => [u.docx?.dosyaAnahtari, u.pdf?.dosyaAnahtari]));
    res.json({ silinen: liste.length, depodanSilinen: silinen });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

export default router;

// ---- Tescil Yazdır'ın kullandığı risk analiz formu arayüzü ----
export const riskGrupAktif = (asansor, grup) => !!riskDurumu(asansor)[grup];

// { yol, veri, secenek }: şablon yolu, doldurulacak veri ve sablonDoldur seçenekleri.
// Şablon tescilin şablon setinden alınır (tescil-temp1/24.Risk Analiz Formu.docx)
export async function riskFormHazirla({ asansor, firma, tescil }, grup) {
  const t = await sablonVerisi({ tescil, firma, asansor });
  const taban = { ...t, as_firma_adresi: t.adres, montaj_adresi: t.montaj_adres, ...(await riskVerisi(asansor)) };
  const yayim = riskYayimTarihi({ _id: tescil._id, denetimTarihi: tescil.abUygunlukBeyaniTarihi ?? tescil.createdAt });
  return {
    yol: path.join(TEMPLATES_DIR, tescil.sablonSeti || 'tescil-temp1', '24.Risk Analiz Formu.docx'),
    veri: riskFormAlanlari(asansor, grup, taban, yayim),
    secenek: { cokluGorseller: { 'risk_analiz_resimlerİ': riskResimAnahtarlari(asansor, grup) }, xmlYama: riskXmlYama },
  };
}

// Test/araçlar için
export { anketVerisi, doldurmaSecenegi };
