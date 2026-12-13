import { Router } from 'express';
import mongoose from 'mongoose';
import { kaydiVeDosyalariniSil } from './depoTemizlik.js';
import { gorunurlukFiltresi, kayitKorumasi, olusturanAlani, danismanAlani } from './gorunurluk.js';

// Asansör modeli — artidoksan1 Asansor.js'in uyarlaması (kullanıcı/rol,
// danışman snapshot'ı ve tescil dosyası alanları bu projede yok).
const dosyaSlotSchema = new mongoose.Schema(
  {
    dosyaAdi: { type: String, trim: true, required: true },
    dosyaAnahtari: { type: String, required: true },
    mimeType: { type: String, trim: true },
    boyut: { type: Number },
    yuklenmeTarihi: { type: Date, required: true },
  },
  { _id: false }
);

const katYuksekligiSchema = new mongoose.Schema(
  {
    kat: { type: Number, required: true },
    yukseklik: { type: Number, required: true },
    // Bu durağın kapı yüksekliği (mm); 2000 altı "Alçak durak kapıları" risk analizi gerektirir
    kapiYuksekligi: { type: Number, default: null },
  },
  { _id: false }
);

const agirlikBloguSchema = new mongoose.Schema(
  { adet: { type: Number, required: true }, birimAgirlik: { type: Number, required: true } },
  { _id: false }
);

// Risk analizinde seçilen madde: katalog id'sine ek olarak metin ve resim
// snapshot'ı da saklanır (madde sonradan değişse de kayıt kendi kopyasını taşır)
const riskMaddeSecimSchema = new mongoose.Schema(
  {
    maddeId: { type: mongoose.Schema.Types.ObjectId, ref: 'RiskMaddesi', default: null },
    metin: { type: String, trim: true, default: '' },
    resim: { type: dosyaSlotSchema, default: undefined },
    // Asansöre özgü ek fotoğraflar (risk durumları panelinden eklenir)
    fotolar: { type: [dosyaSlotSchema], default: [] },
  },
  { _id: false }
);

const guvenlikAksamSchema = new mongoose.Schema(
  {
    slot: {
      type: String,
      required: true,
      enum: [
        'kabin_tamponu', 'karsi_agirlik_tamponu', 'durak_kapi_kilidi', 'kabin_kapi_kilidi',
        // Çift girişli kabinlerde 2. girişin kapı kilitleri ayrı slotta tutulur
        'durak_kapi_kilidi_2', 'kabin_kapi_kilidi_2',
        'sarkac_test_raporu', 'yangin_sizdirmazlik_raporu', 'fren', 'karsi_agirlik_freni',
        'kontrol_karti', 'hiz_regulatoru', 'ucm_acop',
        // Halat ve ray: katalogdaki asansör bileşeni belgeleri (marka/tip/seri + fotoğraf)
        'halat', 'ray',
      ],
    },
    aksamBelgesiId: { type: mongoose.Schema.Types.ObjectId, ref: 'AksamBelgesi', required: true },
    markaSnapshot: { type: String, trim: true, default: '' },
    tip: { type: String, trim: true, default: '' },
    seriNo: { type: String, trim: true, default: '' },
    // Belgenin seçim anındaki tam bilgisi — id'ye ek olarak kaydedilir
    // (kullanıcı isteği: belge sonradan değişse de kayıt kendi kopyasını taşır).
    bilesenTipiAdi: { type: String, trim: true, default: '' },
    sertifikaNo: { type: String, trim: true, default: '' },
    belgeTipi: { type: String, trim: true, default: '' },
    gecerlilikBaslangic: { type: Date, default: null },
    gecerlilikBitis: { type: Date, default: null },
    onayliKurumNobo: { type: String, trim: true, default: '' },
    onayliKurumUnvan: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const ekBelgeSchema = new mongoose.Schema(
  { ad: { type: String, required: true, trim: true }, dosya: { type: dosyaSlotSchema, default: undefined } },
  { timestamps: true }
);

const asansorSchema = new mongoose.Schema(
  {
    firmaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Firma', default: null, index: true },
    // Kimlik alanı artık seri no (kullanıcı isteği) — ruhsat no opsiyonel.
    yapiRuhsatNo: { type: String, trim: true, default: '' },
    yapiSahibiAdi: { type: String, trim: true, default: '' },
    yapiMuteahhidi: { type: String, trim: true, default: '' },
    yapiRuhsatiDosya: { type: dosyaSlotSchema, default: undefined },
    // Asansör projesi: bir kez yüklenir; tescil ve denetimlerde görüntülenir
    asansorProjesiDosya: { type: dosyaSlotSchema, default: undefined },
    seriNo: { type: String, trim: true, default: '' },
    montajYili: { type: Number, default: null },
    abUygunlukBeyaniTarihi: { type: Date, default: null },
    il: { type: String, trim: true, default: '' },
    ilce: { type: String, trim: true, default: '' },
    mahalle: { type: String, trim: true, default: '' },
    postaKodu: { type: String, trim: true, default: '' },
    adres: { type: String, trim: true, default: '' },
    ada: { type: String, trim: true, default: '' },
    parsel: { type: String, trim: true, default: '' },
    tahrikTipi: { type: String, enum: ['elektrikli', 'hidrolik', null], default: 'elektrikli' },
    sinif: { type: String, enum: ['insan_ve_yuk', 'yuk', null], default: null },
    makinaKonumu: { type: String, enum: ['MR', 'MRL', null], default: null },
    askiTipi: { type: String, enum: ['1:1', '2:1', '3:1', '4:1', null], default: null },
    durakSayisi: { type: Number, default: null },
    katSayisi: { type: Number, default: null },
    beyanYuku: { type: Number, default: null },
    kisiSayisi: { type: Number, default: null },
    hiz: { type: Number, enum: [0.3, 0.4, 0.5, 0.6, 0.63, 0.8, 1.0, 1.2, 1.25, 1.6, 2.0, 2.5, 3.0, null], default: null },
    kabinGenislik: { type: Number, default: null },
    kabinDerinlik: { type: Number, default: null },
    kabinYukseklik: { type: Number, default: null },
    // Kabin kapısının sol/sağ kenarından kabin duvarına mesafe (mm)
    kabinKapiKenarSolMesafe: { type: Number, default: null },
    kabinKapiKenarSagMesafe: { type: Number, default: null },
    halatAdet: { type: Number, default: null },
    halatTipi: { type: String, trim: true, default: '' },
    tahrikKasnakCapi: { type: Number, default: null },
    palangaCaplari: { type: Number, default: null },
    // Halat & Kasnaklar şeması alanları (artidoksan1 güncel modeli)
    halatSapturmaKasnagiCapi: { type: Number, default: null },
    halatPalanga1Capi: { type: Number, default: null },
    halatPalanga2Capi: { type: Number, default: null },
    halatPalanga3Capi: { type: Number, default: null },
    halatSekli: { type: String, enum: ['celik_halat', 'kayis', 'kompozit_halat', null], default: null },
    // Ray Ölçüleri şeması: RR = ray–ray arası, RK = ray–kapı arası
    rayRR: { type: Number, default: null },
    rayRK: { type: Number, default: null },
    // Kuyu Dip Alanı şeması
    kuyuDipBosluk: { type: Number, default: null },
    kuyuDipTamponStroke: { type: Number, default: null },
    kuyuDipKarsiBosluk: { type: Number, default: null },
    kuyuDipKarsiStroke: { type: Number, default: null },
    kuyuDipDurmaAlani: { type: String, enum: ['50x70x100', '40x50x200', '70x100x50', null], default: null },
    // Kuyu Üst Alanı şeması
    kuyuUstKorkulukMesafe: { type: Number, default: null },
    kuyuUstKorkulukYuksekligi: { type: Number, default: null },
    kuyuUstSuspansiyonMesafe: { type: Number, default: null },
    kuyuUstKabinUstDurma: { type: Number, default: null },
    kuyuUstSonKat: { type: Number, default: null },
    kuyuUstDurmaAlani: { type: String, enum: ['50x70x100', '40x50x100', null], default: null },
    askiHalatArasiMesafe: { type: Number, default: null },
    palangaHalatArasiMesafe: { type: Number, default: null },
    kasnaklarArasiYatayMesafe: { type: Number, default: null },
    kasnaklarArasiDikeyMesafe: { type: Number, default: null },
    sarimAcisi: { type: Number, default: null },
    // Kayıt sahipliği (api/gorunurluk.js): ekleyen kullanıcı (yalnız sunucu yazar) ve atanan danışman
    olusturanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici', default: undefined, index: true },
    danismanIdler: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Danisman' }], default: [], index: true },
    regulatorKonumu: { type: String, enum: ['sol-on', 'sol-arka', 'sag-on', 'sag-arka'], default: 'sag-arka' },
    karsiAgirlikKonumu: { type: String, enum: ['arka', 'sol', 'sag', 'sol_arka', 'sag_arka'], default: 'arka' },
    kabinPalangaKonumu: { type: String, enum: ['yok', 'kabin-ustu', 'kabin-alti'], default: 'yok' },
    kabinRayTipi: {
      type: String,
      enum: ['T140/B', 'T140-2/B', 'T127/B', 'T125/B', 'T90/B', 'T89/B', 'T82/B', 'T70/B', 'T50/B', 'T90/A', 'T89/A', 'T82/A', 'T70/A', 'T50/A'],
      default: 'T89/B',
    },
    kabinRayArasi: { type: Number, default: null },
    karsiAgirlikRayTipi: {
      type: String,
      enum: ['T127/B', 'T125/B', 'T90/B', 'T89/B', 'T82/B', 'T70/B', 'T50/B', 'T90/A', 'T89/A', 'T82/A', 'T70/A', 'T50/A'],
      default: 'T50/A',
    },
    karsiAgirlikRayArasi: { type: Number, default: null },
    kabinRayDurakKapisiArasi: { type: Number, default: null },
    kabinRayKarsiAgirlikRayArasi: { type: Number, default: null },
    karsiAgirlikRayDurakKapisiArasi: { type: Number, default: null },
    kuyuDipYukseklik: { type: Number, default: null },
    // Kabin en alt konumdayken kabin alt noktasının kuyu tabanına mesafesi (mm)
    kuyuDipKabinEnAltNokta: { type: Number, default: null },
    // Kabin eşiği altındaki etek sacı ucunun kuyu tabanına mesafesi (mm)
    kuyuDipEtekSaciTabanMesafe: { type: Number, default: null },
    // (iv) ölçüsü: kabin altı ile kuyudaki en yüksek ekipman (gergi kasnağı)
    // arasındaki dikey mesafe (mm)
    kuyuDipIvOlcusu: { type: Number, default: null },
    // Makine dairesi (MR) ölçüleri (mm)
    makineDairesiCalismaYuksekligi: { type: Number, default: null },
    makineDairesiGecisYuksekligi: { type: Number, default: null },
    makineDairesiKapiYuksekligi: { type: Number, default: null },
    // Makine dairesi risk analizinde seçilen maddeler (id + snapshot)
    makineDairesiRiskMaddeleri: { type: [riskMaddeSecimSchema], default: [] },
    // Kuyu üstü risk analizinde seçilen maddeler (id + snapshot)
    kuyuUstuRiskMaddeleri: { type: [riskMaddeSecimSchema], default: [] },
    // Risk analizi uygulama resimleri (madde bazlı değil, analiz başına genel liste)
    kuyuDibiRiskResimleri: { type: [dosyaSlotSchema], default: [] },
    // Alçak durak kapıları risk analizi
    alcakKapiRiskMaddeleri: { type: [riskMaddeSecimSchema], default: [] },
    alcakKapiRiskResimleri: { type: [dosyaSlotSchema], default: [] },
    kuyuUstuRiskResimleri: { type: [dosyaSlotSchema], default: [] },
    makineDairesiRiskResimleri: { type: [dosyaSlotSchema], default: [] },
    // Kuyu dibi risk analizinde seçilen maddeler (id + snapshot)
    kuyuDibiRiskMaddeleri: { type: [riskMaddeSecimSchema], default: [] },
    katYukseklikleri: { type: [katYuksekligiSchema], default: [] },
    sonKatYukseklik: { type: Number, default: null },
    seyirMesafesi: { type: Number, default: null },
    kuyuBoyu: { type: Number, default: null },
    kuyuGenislik: { type: Number, default: null },
    kuyuDerinlik: { type: Number, default: null },
    karkasAgirligi: { type: Number, default: null },
    agirlikBloklari: { type: [agirlikBloguSchema], default: [] },
    karsiAgirlik: { type: Number, default: null },
    kabinAgirligi: { type: Number, default: null },
    kabinGirisTipi: { type: String, enum: ['tek', 'cift'], default: 'tek' },
    giris1KapiGenislik: { type: Number, default: null },
    giris1KapiYukseklik: { type: Number, default: null },
    giris1KapiAdet: { type: Number, default: null },
    giris1PanelSayisi: { type: Number, enum: [2, 3, 4, 5, null], default: null },
    giris1KapiYonu: { type: String, enum: ['sag', 'sol', 'merkezi', null], default: null },
    giris1Konum: { type: String, enum: ['on', 'arka', 'sol', 'sag'], default: 'on' },
    giris2KapiGenislik: { type: Number, default: null },
    giris2KapiYukseklik: { type: Number, default: null },
    giris2KapiAdet: { type: Number, default: null },
    giris2PanelSayisi: { type: Number, enum: [2, 3, 4, 5, null], default: null },
    giris2KapiYonu: { type: String, enum: ['sag', 'sol', 'merkezi', null], default: null },
    giris2Konum: { type: String, enum: ['on', 'arka', 'sol', 'sag', null], default: null },
    giris2Duraklar: { type: [Number], default: [] },
    // Kapı yüksekliği 2000 mm altındaysa düşük kapının bulunduğu duraklar
    giris1DusukKapiDuraklari: { type: [Number], default: [] },
    giris2DusukKapiDuraklari: { type: [Number], default: [] },
    // Kapı paneli malzemesi (giriş başına); cam seçilirse cam belgesi yüklenir
    giris1PanelMalzemesi: { type: String, enum: ['paslanmaz', 'cam', null], default: null },
    giris2PanelMalzemesi: { type: String, enum: ['paslanmaz', 'cam', null], default: null },
    giris1CamBelgesi: { type: dosyaSlotSchema, default: undefined },
    giris2CamBelgesi: { type: dosyaSlotSchema, default: undefined },
    // Kapı montaj fotoğrafları (giriş başına)
    giris1KapiFotolari: { type: [dosyaSlotSchema], default: [] },
    giris2KapiFotolari: { type: [dosyaSlotSchema], default: [] },
    // Kabin paneli malzemesi; cam seçilirse cam belgesi yüklenir + fotoğraflar
    kabinPanelMalzemesi: { type: String, enum: ['paslanmaz', 'cam', null], default: null },
    kabinCamBelgesi: { type: dosyaSlotSchema, default: undefined },
    kabinFotolari: { type: [dosyaSlotSchema], default: [] },
    motorAksamBelgesiId: { type: mongoose.Schema.Types.ObjectId, ref: 'AksamBelgesi', default: null },
    motorMarkaSnapshot: { type: String, trim: true, default: '' },
    motorTip: { type: String, trim: true, default: '' },
    motorSeriNo: { type: String, trim: true, default: '' },
    motorRpm: { type: Number, default: null },
    motorGucKw: { type: Number, default: null },
    motorTahvilOrani: { type: String, trim: true, default: '' },
    // Motor popup'ı: dişli tipi seçimi + montaj fotoğrafları
    motorDisliTipi: { type: String, enum: ['dislisiz', 'dislili', null], default: null },
    motorFotolari: { type: [dosyaSlotSchema], default: [] },
    halatMarka: { type: String, trim: true, default: '' },
    rayMarka: { type: String, trim: true, default: '' },
    kapiPanelleriMarka: { type: String, trim: true, default: '' },
    kapiPanelleriMarka2: { type: String, trim: true, default: '' },
    ekBelgeler: { type: [ekBelgeSchema], default: [] },
    // Kurum evrakları: serbest dosya/fotoğraf listesi (yükleme hep sona ekler)
    kurumEvraklari: { type: [dosyaSlotSchema], default: [] },
    // Bölüm modallarının fotoğraf alanları (dosya seçme + kamera)
    duraklarFotolari: { type: [dosyaSlotSchema], default: [] },
    kuyuDipFotolari: { type: [dosyaSlotSchema], default: [] },
    rayFotolari: { type: [dosyaSlotSchema], default: [] },
    kuyuUstFotolari: { type: [dosyaSlotSchema], default: [] },
    agirlikFotolari: { type: [dosyaSlotSchema], default: [] },
    halatKasnakFotolari: { type: [dosyaSlotSchema], default: [] },
    makineDairesiFotolari: { type: [dosyaSlotSchema], default: [] },
    // Durak/kabin kapı kilidi montaj fotoğrafları (1. ve 2. giriş ayrı)
    durakKilitFotolari: { type: [dosyaSlotSchema], default: [] },
    durakKilitFotolari2: { type: [dosyaSlotSchema], default: [] },
    kabinKilitFotolari: { type: [dosyaSlotSchema], default: [] },
    kabinKilitFotolari2: { type: [dosyaSlotSchema], default: [] },
    // Tampon montaj fotoğrafları (kabin altı / karşı ağırlık altı)
    kabinTamponFotolari: { type: [dosyaSlotSchema], default: [] },
    karsiAgirlikTamponFotolari: { type: [dosyaSlotSchema], default: [] },
    // Fren: kabin fren konumu + karşı ağırlık freni var/yok ve konumu
    frenKonumu: { type: String, enum: ['kabin-alti', 'kabin-ustu', null], default: null },
    karsiAgirlikFrenVar: { type: Boolean, default: false },
    karsiAgirlikFrenKonumu: { type: String, enum: ['alt', 'ust', null], default: null },
    // Fren montaj fotoğrafları
    frenFotolari: { type: [dosyaSlotSchema], default: [] },
    karsiAgirlikFrenFotolari: { type: [dosyaSlotSchema], default: [] },
    // Hız regülatörü: devreye girme hızı (m/s) + montaj fotoğrafları
    regulatorDevreyeGirmeHizi: { type: Number, default: null },
    hizRegulatoruFotolari: { type: [dosyaSlotSchema], default: [] },
    // Kontrol kartı montaj fotoğrafları
    kontrolKartiFotolari: { type: [dosyaSlotSchema], default: [] },
    // Halat ve ray aksam bölümlerinin montaj fotoğrafları
    halatAksamFotolari: { type: [dosyaSlotSchema], default: [] },
    rayAksamFotolari: { type: [dosyaSlotSchema], default: [] },
    // UCM/ACOP: çözüm türü (kart + motor freni / kart + hız regülatörü + fren)
    // + montaj fotoğrafları
    ucmAcopTuru: { type: String, enum: ['kart-motor-fren', 'kart-reg-fren', null], default: null },
    ucmAcopFotolari: { type: [dosyaSlotSchema], default: [] },
    guvenlikAksamlari: { type: [guvenlikAksamSchema], default: [] },
    kabinTamponAdedi: { type: Number, default: null },
    karsiAgirlikTamponAdedi: { type: Number, default: null },
    kabinIciAydinlatma: { type: Number, default: null },
    kabinUstuAydinlatma: { type: Number, default: null },
    kuyuDibiAydinlatma: { type: Number, default: null },
    makineAlaniAydinlatma: { type: Number, default: null },
    ucmAcopHizRegulatoruFrenIle: { type: Boolean, default: false },
    // SMM firması: Ayarlar > SMM Firmaları havuzundan seçilir; seçim anındaki
    // bilgiler olduğu gibi kopyalanır (havuz kaydı sonradan değişse de asansör
    // kendi snapshot'ını taşır).
    smmFirmaId: { type: mongoose.Schema.Types.ObjectId, ref: 'SmmFirmasi', default: null },
    smmYil: { type: Number, default: null },
    smmKisaAd: { type: String, trim: true, default: '' },
    smmUnvan: { type: String, trim: true, default: '' },
    smmAdres: { type: String, trim: true, default: '' },
    smmBuroTescilBelgesi: { type: dosyaSlotSchema, default: null },
    smmMakMuhAdSoyad: { type: String, trim: true, default: '' },
    smmMakMuhOdaSicilNo: { type: String, trim: true, default: '' },
    smmMakMuhTelefon: { type: String, trim: true, default: '' },
    smmMakMuhSmmBelgesi: { type: dosyaSlotSchema, default: null },
    smmMakMuhImzaSirkusu: { type: dosyaSlotSchema, default: null },
    smmElkMuhAdSoyad: { type: String, trim: true, default: '' },
    smmElkMuhOdaSicilNo: { type: String, trim: true, default: '' },
    smmElkMuhTelefon: { type: String, trim: true, default: '' },
    smmElkMuhSmmBelgesi: { type: dosyaSlotSchema, default: null },
    smmElkMuhImzaSirkusu: { type: dosyaSlotSchema, default: null },
  },
  { timestamps: true, collection: 'asansorler' }
);

export const Asansor = mongoose.model('Asansor', asansorSchema);

// Arayüzdeki ölçü/şekil pencerelerinde varsayılan olarak GÖRÜNEN değerler kayıtta da
// bulunsun: kullanıcı değiştirmemişse (alan boşsa) bu değerler veritabanına yazılır.
// Dönen nesne yalnız eksik alanları içerir ($set için).
const bosMu = (v) => v === null || v === undefined || v === '';
export function varsayilanEksikleri(a) {
  const d = {};
  const yoksa = (alan, deger) => { if (bosMu(a[alan])) d[alan] = deger; };
  const giris2 = a.kabinGirisTipi === 'cift';
  // Tahrik her zaman elektrikli
  yoksa('tahrikTipi', 'elektrikli');
  // Kabin
  yoksa('kabinGenislik', 1350);
  yoksa('kabinDerinlik', 1350);
  yoksa('kabinYukseklik', 2200);
  yoksa('kabinGirisTipi', 'tek');
  yoksa('kabinPanelMalzemesi', 'paslanmaz');
  // Kapılar: 2 panel teleskopik sol, paslanmaz
  yoksa('giris1PanelSayisi', 2); yoksa('giris1KapiYonu', 'sol'); yoksa('giris1PanelMalzemesi', 'paslanmaz');
  if (giris2) { yoksa('giris2PanelSayisi', 2); yoksa('giris2KapiYonu', 'sol'); yoksa('giris2PanelMalzemesi', 'paslanmaz'); }
  // Halat ve kasnaklar (askı tipine göre)
  // (askı tipi seçilmeden yazılmaz: varsayılanlar askı tipine bağlı)
  const birBir = a.askiTipi === '1:1';
  if (a.askiTipi) {
    yoksa('tahrikKasnakCapi', birBir ? 480 : 240);
    yoksa('halatSapturmaKasnagiCapi', 400);
    yoksa('halatPalanga1Capi', 240); yoksa('halatPalanga2Capi', 240); yoksa('halatPalanga3Capi', 240);
    yoksa('askiHalatArasiMesafe', 700);
    yoksa('kasnaklarArasiDikeyMesafe', 900);
  }
  const halat = d.askiHalatArasiMesafe ?? a.askiHalatArasiMesafe;
  const d1 = d.tahrikKasnakCapi ?? a.tahrikKasnakCapi;
  const d2 = d.halatSapturmaKasnagiCapi ?? a.halatSapturmaKasnagiCapi;
  const yatay = halat && d1 && d2 ? Math.round((halat - d1 / 2 - d2 / 2) * 10) / 10 : null;
  if (a.askiTipi && bosMu(a.kasnaklarArasiYatayMesafe) && yatay !== null) d.kasnaklarArasiYatayMesafe = yatay;
  if (a.askiTipi && bosMu(a.sarimAcisi)) {
    const dikey = d.kasnaklarArasiDikeyMesafe ?? a.kasnaklarArasiDikeyMesafe;
    if (!birBir) d.sarimAcisi = 180;
    else if (yatay > 0 && dikey > 0) d.sarimAcisi = Math.round((90 + (Math.atan(dikey / yatay) * 180) / Math.PI) * 10) / 10;
  }
  // Raylar
  if (a.karsiAgirlikKonumu === 'sag' || a.karsiAgirlikKonumu === 'sol') yoksa('rayRR', 280);
  // Kuyu dibi
  yoksa('kuyuDipYukseklik', 1500); yoksa('kuyuDipKabinEnAltNokta', 1350); yoksa('kuyuDipEtekSaciTabanMesafe', 350);
  yoksa('kuyuDipIvOlcusu', 300); yoksa('kuyuDipBosluk', 150); yoksa('kuyuDipTamponStroke', 100);
  yoksa('kuyuDipDurmaAlani', '50x70x100'); yoksa('kuyuDipKarsiBosluk', 100); yoksa('kuyuDipKarsiStroke', 100);
  // Kuyu üstü
  yoksa('kuyuUstKorkulukMesafe', 600); yoksa('kuyuUstKorkulukYuksekligi', 1100); yoksa('kuyuUstSuspansiyonMesafe', 800);
  yoksa('kuyuUstKabinUstDurma', 1250); yoksa('kuyuUstSonKat', 4250); yoksa('kuyuUstDurmaAlani', '50x70x100');
  // Hız regülatörü devreye girme hızı
  yoksa('regulatorDevreyeGirmeHizi', 1.3);
  // Son kat yüksekliği: kuyu üstü "Son Kat" ölçüsüyle aynı (ekranda da oradan gösterilir)
  yoksa('sonKatYukseklik', bosMu(a.kuyuUstSonKat) ? 4250 : a.kuyuUstSonKat);
  // Kapı adedi: kat yüksekliği listesindeki (yoksa durak sayısı) kat sayısı kadar
  const katAdedi = (a.katYukseklikleri ?? []).length || a.durakSayisi;
  if (katAdedi) yoksa('giris1KapiAdet', katAdedi);
  if (giris2 && (a.giris2Duraklar ?? []).length) yoksa('giris2KapiAdet', a.giris2Duraklar.length);
  // Ray mesafeleri: Ray Ölçüleri'ndeki RR (ray–ray) ve RK (ray–kapı) değerlerinden
  const rr = Number(a.rayRR), rk = Number(a.rayRK);
  if (rr > 0) yoksa('kabinRayKarsiAgirlikRayArasi', rr);
  if (rk > 0) yoksa('kabinRayDurakKapisiArasi', rk);
  if (rr > 0 && rk > 0) yoksa('karsiAgirlikRayDurakKapisiArasi', rr + rk);
  // Aydınlatma (lux): ölçüm kaydı yoksa aralıktan sabit (asansöre göre tohumlu) değer yazılır;
  // yazdırılan belgeler de bu kayıtlı değeri kullanır
  const tohum = a._id ? String(a._id) : String(Math.random());
  yoksa('kabinIciAydinlatma', tohumluAralik(tohum, 'kab', 100, 162));
  yoksa('kabinUstuAydinlatma', tohumluAralik(tohum, 'ust', 50, 84));
  yoksa('kuyuDibiAydinlatma', tohumluAralik(tohum, 'pit', 50, 84));
  if (a.makinaKonumu === 'MR') yoksa('makineAlaniAydinlatma', tohumluAralik(tohum, 'mak', 200, 280));
  return d;
}

// Aynı tohum her zaman aynı değeri verir (FNV-1a)
function tohumluAralik(tohum, ad, min, max) {
  let h = 2166136261;
  for (const c of `${tohum}:${ad}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return min + (Math.abs(h) % (max - min + 1));
}

// Mevcut kayıtlardaki eksik varsayılanları bir kez tamamlar (API açılışında)
export async function varsayilanlariTamamla() {
  const kayitlar = await Asansor.find().lean();
  const islemler = kayitlar
    .map((a) => ({ id: a._id, d: varsayilanEksikleri(a) }))
    .filter((x) => Object.keys(x.d).length)
    .map((x) => ({ updateOne: { filter: { _id: x.id }, update: { $set: x.d } } }));
  if (islemler.length) await Asansor.bulkWrite(islemler);
  return islemler.length;
}

// İstemciden gelen gövdeden model dışı anahtarları ayıklar (strict şema
// zaten bilinmeyenleri atar; _id/timestamps elle temizlenir).
function temizle(body) {
  // olusturanId/danismanIdler istemciden alınmaz (sunucuda danismanAlani/olusturanAlani yazar)
  const { _id, createdAt, updatedAt, __v, olusturanId, danismanIdler, danismanId, ...veri } = body ?? {};
  return veri;
}

const router = Router();

// :id'li rotalarda kullanıcı bu asansörü göremiyorsa 404
router.param('id', kayitKorumasi('asansor'));

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.firmaId) filter.firmaId = String(req.query.firmaId);
    if (req.query.search) {
      const q = String(req.query.search);
      filter.$or = [
        { yapiRuhsatNo: { $regex: q, $options: 'i' } },
        { seriNo: { $regex: q, $options: 'i' } },
        { yapiSahibiAdi: { $regex: q, $options: 'i' } },
        { il: { $regex: q, $options: 'i' } },
        { ilce: { $regex: q, $options: 'i' } },
      ];
    }
    const gorunur = await gorunurlukFiltresi(req.kullanici, 'asansor');
    const asansorler = await Asansor.find(Object.keys(gorunur).length ? { $and: [filter, gorunur] } : filter)
      .sort({ createdAt: -1 })
      .populate('firmaId', 'ad')
      .lean();
    res.json(asansorler);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const asansor = await Asansor.findById(req.params.id).lean();
    if (!asansor) return res.status(404).json({ message: 'Asansör bulunamadı' });
    // Eksik varsayılanlar (ör. alan/askı tipi sonradan girildiğinde) kayda da yazılır
    const eksik = varsayilanEksikleri(asansor);
    if (Object.keys(eksik).length) {
      await Asansor.updateOne({ _id: asansor._id }, { $set: eksik });
      Object.assign(asansor, eksik);
    }
    res.json(asansor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const veri = temizle(req.body);
    // Firma zorunlu değil: boş/yoksa asansör firmasız kaydedilir
    veri.firmaId = veri.firmaId || null;
    if (!veri.seriNo || !String(veri.seriNo).trim()) {
      return res.status(400).json({ message: 'Asansör seri no zorunludur' });
    }
    const asansor = await Asansor.create({ ...veri, ...varsayilanEksikleri(veri), ...olusturanAlani(req), ...danismanAlani(req, req.body, true) });
    res.status(201).json(asansor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const veri = temizle(req.body);
    // Kısmi güncelleme (örn. şema modalı kapanınca tek bölüm kaydı) destekli:
    // zorunlu alanlar yalnızca gövdede GÖNDERİLDİYSE boş olamaz.
    // firmaId null/boş gönderilirse asansör firmadan ayrılır (firma zorunlu değil)
    if ('firmaId' in veri) veri.firmaId = veri.firmaId || null;
    if ('seriNo' in veri && (!veri.seriNo || !String(veri.seriNo).trim())) {
      return res.status(400).json({ message: 'Asansör seri no zorunludur' });
    }
    const asansor = await Asansor.findByIdAndUpdate(req.params.id, { ...veri, ...danismanAlani(req, req.body) }, {
      new: true,
      runValidators: true,
    });
    if (!asansor) return res.status(404).json({ message: 'Asansör bulunamadı' });
    res.json(asansor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tamamen sil: asansör kaydı + yalnız bu asansöre ait dosyalar (fotoğraflar,
// belgeler) R2'den silinir. Bağlı tescil/denetim varsa reddedilir.
router.delete('/:id', async (req, res) => {
  try {
    const mevcut = await Asansor.findById(req.params.id).lean();
    if (!mevcut) return res.status(404).json({ message: 'Asansör bulunamadı' });
    const [tescil, denetim] = await Promise.all(
      ['Tescil', 'Denetim'].map((ad) => mongoose.models[ad]?.countDocuments({ asansorId: req.params.id }) ?? 0)
    );
    if (tescil || denetim) {
      const parcalar = [tescil && `${tescil} tescil`, denetim && `${denetim} denetim`].filter(Boolean);
      return res.status(409).json({
        message: `Bu asansöre bağlı ${parcalar.join(', ')} var. Asansörü silmek için önce bunları silin.`,
      });
    }
    const sonuc = await kaydiVeDosyalariniSil('Asansor', req.params.id);
    res.json({ ok: true, depodanSilinen: sonuc?.depodanSilinen ?? 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
