import type { Asansor } from '@/services/asansorService';
import type { Firma } from '@/services/firmaService';
import type { SmmFirmasi } from '@/services/smmFirmaService';

// Asansör bilgilerini hesap/çizim programlarının okuduğu JSON şemasına döker
// (ornek_630kg_1ms.json biçimi). Uzunluklar mm, kütleler kg. Sistemde karşılığı
// olmayan alanlar null bırakılır.
const n = (v: number | null | undefined) => (v == null ? null : v);
const s = (v: string | null | undefined) => v ?? '';
const KONUM: Record<string, string> = { on: 'Ön', arka: 'Arka', sol: 'Sol', sag: 'Sağ' };
const YON: Record<string, string> = { sag: 'Sağ', sol: 'Sol', merkezi: 'Merkezi' };
const AGIRLIK_KONUM: Record<string, string> = { sag: 'Sağ', sol: 'Sol', arka: 'Arka', yan: 'Yan', sol_arka: 'Sol Arka', sag_arka: 'Sağ Arka' };
const REG_KONUM: Record<string, string> = { 'sol-on': 'Sol Ön', 'sol-arka': 'Sol Arka', 'sag-on': 'Sağ Ön', 'sag-arka': 'Sağ Arka' };
const PANEL: Record<string, string> = { paslanmaz: 'Paslanmaz', cam: 'Cam' };
const PALANGA_KONUM: Record<string, string> = { yok: 'Yok', 'kabin-ustu': 'Kabin Üstü', 'kabin-alti': 'Kabin Altı' };
const FREN: Record<string, string> = { 'kabin-alti': 'Kabin Altı', 'kabin-ustu': 'Kabin Üstü' };
const et = (h: Record<string, string>, v: string | null | undefined) => (v ? (h[v] ?? v) : '');

export function asansorJson(a: Asansor, firma: Firma | null = null, havuz: SmmFirmasi | null = null) {
  // SMM: önce havuzdaki güncel kayıt, yoksa asansördeki seçim anı kopyası, yoksa firmadaki kopya
  const smm = (k: 'Unvan' | 'Adres' | 'MakMuhAdSoyad' | 'MakMuhOdaSicilNo' | 'ElkMuhAdSoyad' | 'ElkMuhOdaSicilNo') =>
    s((havuz as unknown as Record<string, string> | null)?.[k.charAt(0).toLowerCase() + k.slice(1)] ||
      (a as unknown as Record<string, string>)[`smm${k}`] || (firma as unknown as Record<string, string> | null)?.[`smm${k}`]);
  const blok = a.agirlikBloklari ?? [];
  const blokAdet = blok.reduce((t, b) => t + (b.adet || 0), 0);
  const askiOrani = a.askiTipi ? Number(a.askiTipi.split(':')[0]) : null;
  const kapiYuk = a.giris1KapiYukseklik;
  const palanga = !!askiOrani && askiOrani >= 2;
  return {
    _aciklama: `${s(a.seriNo) || 'Asansör'}: ${a.beyanYuku ?? '?'} kg / ${a.kisiSayisi ?? '?'} kişi / ${a.hiz ?? '?'} m/s. Uzunluklar mm, kütleler kg.`,
    smm: {
      unvan: smm('Unvan'),
      adres: smm('Adres'),
      telefon: null,
      faks: null,
      mak_muh: smm('MakMuhAdSoyad'),
      mak_muh_sicil: smm('MakMuhOdaSicilNo'),
      mak_muh_smm_no: null,
      elk_muh: smm('ElkMuhAdSoyad'),
      elk_muh_sicil: smm('ElkMuhOdaSicilNo'),
      elk_muh_smm_no: null,
    },
    firma: {
      unvan: s(firma?.unvan || firma?.ad),
      adres: s(firma?.adres),
      vergi_dairesi: s(firma?.vergiDairesi),
      vergi_no: s(firma?.vergiNo),
    },
    proje: {
      seri_no: s(a.seriNo),
      ruhsat_no: s(a.yapiRuhsatNo),
      montaj_yili: n(a.montajYili),
      yapi_sahibi: s(a.yapiSahibiAdi),
      muteahhit: s(a.yapiMuteahhidi),
      il_ilce: [a.ilce, a.il].filter(Boolean).join('/').toLocaleUpperCase('tr-TR'),
      mahalle: s(a.mahalle),
      ada_parsel: [a.ada, a.parsel].filter(Boolean).join('/'),
      adres: s(a.adres),
      muteahhit_adres: null,
      muteahhit_vergi_dairesi: null,
      muteahhit_vergi_no: null,
      yapi_sahibi_adres: null,
      yapi_sahibi_vergi_dairesi: null,
      yapi_sahibi_vergi_no: null,
    },
    teknik: {
      tahrik: a.tahrikTipi === 'hidrolik' ? 'Hidrolik' : a.tahrikTipi === 'elektrikli' ? 'Elektrikli' : '',
      sinif: a.sinif === 'yuk' ? 'Yük' : a.sinif ? 'İnsan' : '',
      makine_konumu: s(a.makinaKonumu),
      aski_orani: askiOrani,
      durak_sayisi: n(a.durakSayisi),
      beyan_yuku_Q: n(a.beyanYuku),
      kisi_sayisi: n(a.kisiSayisi),
      hiz_v: n(a.hiz),
      seyir: n(a.seyirMesafesi),
      karsi_agirlik_konumu: et(AGIRLIK_KONUM, a.karsiAgirlikKonumu),
    },
    kuyu: {
      genislik: n(a.kuyuGenislik),
      derinlik: n(a.kuyuDerinlik),
      boy: n(a.kuyuBoyu),
      dip_yuksekligi: n(a.kuyuDipYukseklik),
      son_kat_yuksekligi: n(a.sonKatYukseklik ?? a.kuyuUstSonKat),
      kabin_ray_sol_duvar: null,
      ray_kapi_RK: n(a.rayRK ?? a.kabinRayDurakKapisiArasi),
    },
    katlar: (a.katYukseklikleri ?? []).map((k) => ({
      ad: `${k.kat}. Kat`,
      yukseklik: n(k.yukseklik),
      kapi_yuksekligi: n(k.kapiYuksekligi ?? kapiYuk),
    })),
    kabin: {
      genislik: n(a.kabinGenislik),
      derinlik: n(a.kabinDerinlik),
      yukseklik: n(a.kabinYukseklik),
      on_mesafe: null,
      kapi_kenar_sol_mesafe: n(a.kabinKapiKenarSolMesafe),
      kapi_kenar_sag_mesafe: n(a.kabinKapiKenarSagMesafe),
      agirlik: n(a.kabinAgirligi),
      panel_malzemesi: et(PANEL, a.kabinPanelMalzemesi),
      giris_tipi: a.kabinGirisTipi === 'cift' ? 'Çift Giriş' : 'Tek Giriş',
    },
    kapi: {
      genislik: n(a.giris1KapiGenislik),
      yukseklik: n(a.giris1KapiYukseklik),
      adet: n(a.giris1KapiAdet),
      panel_sayisi: n(a.giris1PanelSayisi),
      tip: '',
      acilis_yonu: et(YON, a.giris1KapiYonu),
      konum: et(KONUM, a.giris1Konum),
      kasa_genisligi: null,
    },
    karsi_agirlik: {
      agirlik: n(a.karsiAgirlik),
      karkas_agirligi: n(a.karkasAgirligi),
      blok_adedi: blokAdet || null,
      blok_agirligi: blok.length ? n(blok[0].birimAgirlik) : null,
      dengeleme_q: null,
    },
    halat: {
      adet: n(a.halatAdet),
      cap: null,
      tip: s(a.halatTipi),
      marka: s(a.halatMarka),
      min_kopma_kuvveti: null,
      tahrik_kasnak_capi: n(a.tahrikKasnakCapi),
      saptirma_kasnak_capi: n(a.halatSapturmaKasnagiCapi),
      sarim_acisi: n(a.sarimAcisi),
      aski_halat_mesafesi: n(a.askiHalatArasiMesafe),
      // 2:1 ve üzeri askıda palangalar (1:1'de palanga yoktur)
      palanga_1_cap: palanga ? n(a.halatPalanga1Capi) : null,
      palanga_2_cap: palanga ? n(a.halatPalanga2Capi) : null,
      palanga_3_cap: palanga ? n(a.halatPalanga3Capi) : null,
      palanga_halat_mesafesi: palanga ? n(a.palangaHalatArasiMesafe) : null,
      palanga_konumu: palanga ? et(PALANGA_KONUM, a.kabinPalangaKonumu) : '',
      kasnaklar_yatay_mesafe: n(a.kasnaklarArasiYatayMesafe),
      kasnaklar_dikey_mesafe: n(a.kasnaklarArasiDikeyMesafe),
    },
    raylar: {
      kabin_ray_tipi: s(a.kabinRayTipi),
      kabin_ray_arasi: n(a.kabinRayArasi),
      ka_ray_tipi: s(a.karsiAgirlikRayTipi),
      ka_ray_arasi: n(a.karsiAgirlikRayArasi),
      kabin_ray_ka_ray: n(a.rayRR ?? a.kabinRayKarsiAgirlikRayArasi),
      ka_ray_duvar: null,
      konsol_araligi: null,
      marka: s(a.rayMarka),
      regulator_konumu: et(REG_KONUM, a.regulatorKonumu),
    },
    kuyu_dibi: {
      kabin_bosluk: n(a.kuyuDipBosluk),
      kabin_tampon_stroke: n(a.kuyuDipTamponStroke),
      ka_bosluk: n(a.kuyuDipKarsiBosluk),
      ka_tampon_stroke: n(a.kuyuDipKarsiStroke),
      etek_saci_taban: n(a.kuyuDipEtekSaciTabanMesafe),
      gergi_kasnagi_iv: n(a.kuyuDipIvOlcusu),
    },
    kuyu_ustu: {
      korkuluk_mesafesi: n(a.kuyuUstKorkulukMesafe),
      korkuluk_yuksekligi: n(a.kuyuUstKorkulukYuksekligi),
      suspansiyon_mesafesi: n(a.kuyuUstSuspansiyonMesafe),
      kabin_ustu_durma: n(a.kuyuUstKabinUstDurma),
    },
    makine_dairesi: {
      calisma_yuksekligi: n(a.makineDairesiCalismaYuksekligi),
      gecis_yuksekligi: n(a.makineDairesiGecisYuksekligi),
      kapi_yuksekligi: n(a.makineDairesiKapiYuksekligi),
      kapi_genisligi: null,
    },
    motor: {
      marka: s(a.motorMarkaSnapshot),
      tip: s(a.motorTip),
      disli: a.motorDisliTipi === 'dislisiz' ? 'Dişlisiz' : a.motorDisliTipi === 'dislili' ? 'Dişlili' : '',
      devir: n(a.motorRpm),
      guc_kw: n(a.motorGucKw),
      tahvil_orani: s(a.motorTahvilOrani),
    },
    fren_regulator: {
      fren_konumu: et(FREN, a.frenKonumu),
      regulator_devreye_girme_hizi: n(a.regulatorDevreyeGirmeHizi),
      regulator_marka: s(a.guvenlikAksamlari?.find((g) => g.slot === 'hiz_regulatoru')?.markaSnapshot),
      regulator_tip: s(a.guvenlikAksamlari?.find((g) => g.slot === 'hiz_regulatoru')?.tip),
    },
    tamponlar: {
      kabin_adet: n(a.kabinTamponAdedi),
      ka_adet: n(a.karsiAgirlikTamponAdedi),
      tip: '',
    },
  };
}
