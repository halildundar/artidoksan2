import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';

// Bazı ağlarda Atlas'ın SRV DNS sorgusu engelli (querySrv ECONNREFUSED) —
// .env'de DNS_SERVERS tanımlıysa (örn. 8.8.8.8,1.1.1.1) açık çözümleyici
// kullanılır. Render'da tanımsızdır, davranış değişmez.
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(','));
import cors from 'cors';
import mongoose from 'mongoose';
import adresRouter from './adres.js';
import adresKayitlariRouter from './adresKayitlari.js';
import riskMaddeleriRouter from './riskMaddeleri.js';
import katalogRouter from './katalog.js';
import asansorRouter, { varsayilanlariTamamla } from './asansor.js';
import denetimRouter from './denetim.js';
import denetimYazdirRouter from './denetimYazdir.js';
import denetciRouter from './denetciler.js';
import kullaniciRouter, { izinleriTamamla } from './kullanicilar.js';
import istatistikRouter from './istatistik.js';
import authRouter, { girisGerekli } from './auth.js';
import { izinGerekli } from './izinler.js';
import { gorunurlukFiltresi, kayitKorumasiMw, olusturanAlani, danismanAlani } from './gorunurluk.js';
import path from 'node:path';
import tescilRouter from './tescil.js';
import yazdirRouter, { sablonDoldur, convertDocxToPdf, sablonVerisi, tarihStr, anahtarlariSil, TEMPLATES_DIR, zipeResimEkle } from './yazdir.js';
import { imageSize } from 'image-size';
import smmFirmalariRouter, { SmmFirmasi } from './smmFirmalari.js';
import multer from 'multer';
import archiver from 'archiver';
import { PassThrough } from 'node:stream';
import { buildObjectKey, putObject, createViewUrl, createDownloadUrl, getObjectBuffer, getObjectStream, putObjectStream } from './storage.js';
import { kaydiVeDosyalariniSil } from './depoTemizlik.js';
import kutuphaneRouter, { talimatlariTohumla } from './kutuphane.js';
import kisaLinkRouter, { kisaIndirmeLinki } from './kisaLink.js';
import { zipTemizliginiZamanla } from './zipTemizlik.js';

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/artidoksan2';
const PORT = process.env.PORT ?? 3000;

const app = express();
app.use(cors()); // mobil uygulamalar farklı origin'den gelir
app.use('/d', kisaLinkRouter); // kısa indirme linkleri (/d/<kod> → imzalı R2 URL'ine yönlendirir)
app.use(express.json({ limit: '10mb' })); // KYS verisi (doküman listesi + uygulama kayıtları) büyük olabilir

// Kimlik doğrulama: AUTH_ZORUNLU=1 iken /api/auth ve /api/health dışındaki tüm uçlar giriş ister
// (kapalıyken uçlar açık kalır; jeton varsa kullanıcı isteğe eklenir). Tüm rotalardan ÖNCE tanımlanır.
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});
app.use('/api/auth', authRouter);
app.use('/api', (req, res, next) => (req.path === '/health' ? next() : girisGerekli()(req, res, next)));

// İzinler (api/izinler.js): HTTP yöntemi → eylem (GET okuma, POST ekleme, PUT düzenleme, DELETE silme).
// Admin tüm izinlere sahiptir. Yazdırma rotaları (/:id/yazdir...) ayrı "yazdırma" modülüne bağlıdır.
const yazdirmaYolu = (req) => /^\/[^/]+\/yazdir(\/|$)/.test(req.path);
app.use('/api/firmalar', izinGerekli('firmalar'));
app.use('/api/asansorler', izinGerekli('asansorler'));
app.use('/api/denetimler', izinGerekli((req) => (yazdirmaYolu(req) ? 'yazdirma' : 'denetimler')));
app.use('/api/tesciller', izinGerekli((req) => (yazdirmaYolu(req) ? 'yazdirma' : 'tesciller')));
app.use('/api/aksam-belgeleri', izinGerekli('guvenlik-aksamlari'));
app.use('/api/onayli-kurumlar', izinGerekli('onayli-kurumlar'));
app.use('/api/denetciler', izinGerekli('denetciler'));
app.use('/api/danismanlar', izinGerekli('danismanlar'));
app.use('/api/smm-firmalari', izinGerekli('smm-firmalari'));
app.use('/api/risk-maddeleri', izinGerekli('risk-maddeleri'));
app.use('/api/kutuphane', izinGerekli('kutuphane'));

// Tek bir yüklenmiş dosyanın kaydı (artidoksan1'deki belgeSlotSchema deseni)
const belgeSlotSchema = new mongoose.Schema(
  {
    dosyaAdi: { type: String, trim: true, required: true },
    dosyaAnahtari: { type: String, required: true },
    mimeType: { type: String, trim: true },
    boyut: { type: Number },
    yuklenmeTarihi: { type: Date, required: true },
  },
  { _id: false }
);

// CE belgesi satırı: modül + onaylı kurum + belge no + geçerlilik/bitiş + dosya
const ceBelgesiSchema = new mongoose.Schema({
  modul: { type: String, trim: true, default: '' },
  kurum: { type: String, trim: true, default: '' },
  belgeNo: { type: String, trim: true, default: '' },
  gecerlilikTarihi: { type: Date, default: null },
  bitisTarihi: { type: Date, default: null },
  dosya: { type: belgeSlotSchema, default: null },
});

// Personel sekmesi mühendis satırı: tür + ad soyad + belgeler (dosya/foto)
const muhendisSchema = new mongoose.Schema({
  tur: { type: String, enum: ['elektrik', 'makine'], default: 'elektrik' },
  adSoyad: { type: String, trim: true, default: '' },
  belgeler: { type: [belgeSlotSchema], default: [] },
});

const firmaSchema = new mongoose.Schema(
  {
    ad: { type: String, required: true, trim: true },
    unvan: { type: String, trim: true, default: '' },
    telefon: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    il: { type: String, trim: true, default: '' },
    ilce: { type: String, trim: true, default: '' },
    mahalle: { type: String, trim: true, default: '' },
    postaKodu: { type: String, trim: true, default: '' },
    adres: { type: String, trim: true, default: '' },
    yetkili: { type: String, trim: true, default: '' },
    vergiDairesi: { type: String, trim: true, default: '' },
    vergiNo: { type: String, trim: true, default: '' },
    belgeler: {
      logo: { type: belgeSlotSchema, default: undefined },
      imzaKase: { type: belgeSlotSchema, default: undefined },
      imzaSirkusu: { type: belgeSlotSchema, default: undefined },
      vergiLevhasi: { type: belgeSlotSchema, default: undefined },
      sicilGazetesi: { type: belgeSlotSchema, default: undefined },
      faaliyetBelgesi: { type: belgeSlotSchema, default: undefined },
    },
    // Kurum evrakları çoklu dosya listeleri (belgeler'deki tekil yuvalar
    // geriye uyum için listenin ilk dosyasıyla senkron tutulur)
    kurumEvrakDosyalari: {
      imzaSirkusu: { type: [belgeSlotSchema], default: undefined },
      vergiLevhasi: { type: [belgeSlotSchema], default: undefined },
      sicilGazetesi: { type: [belgeSlotSchema], default: undefined },
      faaliyetBelgesi: { type: [belgeSlotSchema], default: undefined },
    },
    // Sanayi Sicil Belgesi: no + tarih + dosya
    sanayiSicilBelgeNo: { type: String, trim: true, default: '' },
    sanayiSicilBelgeTarihi: { type: Date, default: null },
    sanayiSicilDosya: { type: belgeSlotSchema, default: null },
    // TSE-HYB Belgesi: no + ilk veriliş + geçerlilik tarihi + dosya
    hybBelgeNo: { type: String, trim: true, default: '' },
    hybIlkVerilis: { type: Date, default: null },
    hybGecerlilik: { type: Date, default: null },
    hybDosya: { type: belgeSlotSchema, default: null },
    // ISO belgesi (yalnız dosya)
    isoDosya: { type: belgeSlotSchema, default: null },
    // CE belgeleri tablosu
    ceBelgeleri: { type: [ceBelgesiSchema], default: [] },
    // Cihazlar sekmesi: serbest dosya/fotoğraf listesi (yükleme hep sona ekler)
    cihazDosyalari: { type: [belgeSlotSchema], default: [] },
    // KYS (Modül E Kalite El Kitabı): firma bilgisi dışındaki girdiler, politika/hedef/doküman listesi,
    // revizyonlar, düzenlenmiş şablonlar ve uygulama kayıtları. Listeleme yanıtlarını şişirmemek için
    // varsayılan olarak seçilmez; /api/firmalar/:id/kys ile okunur/yazılır.
    kys: { type: mongoose.Schema.Types.Mixed, default: undefined, select: false },
    // Personel sekmesi: sabit görev sahipleri (ad soyad)
    personel: {
      genelMudur: { type: String, trim: true, default: '' },
      kytTemsilcisi: { type: String, trim: true, default: '' },
      montajSorumlusu: { type: String, trim: true, default: '' },
      bakimSorumlusu: { type: String, trim: true, default: '' },
      satinAlmaSorumlusu: { type: String, trim: true, default: '' },
      sonKontrolSorumlusu: { type: String, trim: true, default: '' },
    },
    // Personel sekmesi: mühendis listesi (birden fazla eklenebilir)
    muhendisler: { type: [muhendisSchema], default: [] },
    // Personel sekmesi: SGK dökümü dosyaları/fotoğrafları (yükleme hep sona ekler)
    sgkDokumleri: { type: [belgeSlotSchema], default: [] },
    // SMM Bilgileri: kendi bünyesinde veya başka bir firma (varsayılan başka)
    smmTuru: { type: String, enum: ['kendi', 'baska', null], default: null },
    // Havuzdan seçilen SMM firması (bilgiler seçim anında kopyalanır) + yıl
    smmFirmaId: { type: mongoose.Schema.Types.ObjectId, ref: 'SmmFirmasi', default: null },
    smmYil: { type: Number, default: null },
    // SMM firmasıyla yapılan sözleşme (PDF veya resim)
    smmSozlesme: { type: belgeSlotSchema, default: null },
    // SMM firmasının imza-kaşesi (PNG) — seçim anında havuz kaydından kopyalanır
    smmImzaKase: { type: belgeSlotSchema, default: null },
    smmKisaAd: { type: String, trim: true, default: '' },
    smmUnvan: { type: String, trim: true, default: '' },
    smmAdres: { type: String, trim: true, default: '' },
    smmBuroTescilBelgesi: { type: belgeSlotSchema, default: null },
    // Makine mühendisi
    smmMakMuhAdSoyad: { type: String, trim: true, default: '' },
    smmMakMuhOdaSicilNo: { type: String, trim: true, default: '' },
    smmMakMuhTelefon: { type: String, trim: true, default: '' },
    smmMakMuhSmmBelgesi: { type: belgeSlotSchema, default: null },
    smmMakMuhImzaSirkusu: { type: belgeSlotSchema, default: null },
    // Elektrik mühendisi
    smmElkMuhAdSoyad: { type: String, trim: true, default: '' },
    smmElkMuhOdaSicilNo: { type: String, trim: true, default: '' },
    smmElkMuhTelefon: { type: String, trim: true, default: '' },
    smmElkMuhSmmBelgesi: { type: belgeSlotSchema, default: null },
    smmElkMuhImzaSirkusu: { type: belgeSlotSchema, default: null },
    // Kayıt sahipliği (api/gorunurluk.js): ekleyen kullanıcı (yalnız sunucu yazar) ve atanan danışman
    olusturanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici', default: undefined, index: true },
    danismanIdler: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Danisman' }], default: [], index: true },
  },
  { timestamps: true, collection: 'firmalar' }
);

const Firma = mongoose.model('Firma', firmaSchema);

// Onaylı kurumlar (artidoksan1'deki OnayliKurum modelinin uyarlaması)
const onayliKurumSchema = new mongoose.Schema(
  {
    nobo: { type: String, required: true, trim: true, index: true },
    unvan: { type: String, required: true, trim: true },
    ulke: { type: String, trim: true, default: '' },
    adres: { type: String, trim: true, default: '' },
    telefon: { type: String, trim: true, default: '' },
    eposta: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    kurumTipi: { type: String, trim: true, default: '' },
    sonOnayTarihi: { type: Date, default: null },
  },
  { timestamps: true, collection: 'onaylikurumlar' }
);

const OnayliKurum = mongoose.model('OnayliKurum', onayliKurumSchema);

function onayliKurumPayload(body) {
  const { nobo, unvan, ulke, adres, telefon, eposta, website, kurumTipi, sonOnayTarihi } = body ?? {};
  return { nobo, unvan, ulke, adres, telefon, eposta, website, kurumTipi, sonOnayTarihi: sonOnayTarihi || null };
}

app.get('/api/onayli-kurumlar', async (req, res) => {
  try {
    const filter = {};
    const search = req.query.search;
    if (search) {
      filter.$or = [
        { unvan: { $regex: String(search), $options: 'i' } },
        { nobo: { $regex: String(search), $options: 'i' } },
        { ulke: { $regex: String(search), $options: 'i' } },
      ];
    }
    const kurumlar = await OnayliKurum.find(filter).lean();
    // Türkiye kayıtları listenin başında, grup içi ünvana göre Türkçe sıralı
    kurumlar.sort(
      (a, b) =>
        Number(b.ulke === 'Türkiye') - Number(a.ulke === 'Türkiye') ||
        (a.unvan ?? '').localeCompare(b.unvan ?? '', 'tr')
    );
    // Her istekte en fazla LIMIT kayıt döner; scroll ile devamı ?skip= ile alınır
    const LIMIT = 100;
    const skip = Math.max(0, Number(req.query.skip) || 0);
    res.json({ items: kurumlar.slice(skip, skip + LIMIT), total: kurumlar.length, limit: LIMIT });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Form select'leri için hafif tam liste (sadece _id, nobo, unvan)
app.get('/api/onayli-kurumlar-secenekler', async (_req, res) => {
  try {
    const kurumlar = await OnayliKurum.find({}, { nobo: 1, unvan: 1, ulke: 1 }).lean();
    kurumlar.sort(
      (a, b) =>
        Number(b.ulke === 'Türkiye') - Number(a.ulke === 'Türkiye') ||
        (a.unvan ?? '').localeCompare(b.unvan ?? '', 'tr')
    );
    res.json(kurumlar.map(({ _id, nobo, unvan }) => ({ _id, nobo, unvan })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/onayli-kurumlar/:id', async (req, res) => {
  try {
    const kurum = await OnayliKurum.findById(req.params.id);
    if (!kurum) return res.status(404).json({ message: 'Onaylı kurum bulunamadı' });
    res.json(kurum);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/onayli-kurumlar', async (req, res) => {
  try {
    const payload = onayliKurumPayload(req.body);
    if (!payload.nobo?.trim() || !payload.unvan?.trim()) {
      return res.status(400).json({ message: 'NoBo numarası ve ünvan zorunludur' });
    }
    const kurum = await OnayliKurum.create(payload);
    res.status(201).json(kurum);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/onayli-kurumlar/:id', async (req, res) => {
  try {
    const payload = onayliKurumPayload(req.body);
    if (!payload.nobo?.trim() || !payload.unvan?.trim()) {
      return res.status(400).json({ message: 'NoBo numarası ve ünvan zorunludur' });
    }
    const kurum = await OnayliKurum.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!kurum) return res.status(404).json({ message: 'Onaylı kurum bulunamadı' });
    res.json(kurum);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/onayli-kurumlar/:id', async (req, res) => {
  try {
    const kurum = await OnayliKurum.findByIdAndDelete(req.params.id);
    if (!kurum) return res.status(404).json({ message: 'Onaylı kurum bulunamadı' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Danışmanlar: yalnızca ad soyad, il, email, telefon
const danismanSchema = new mongoose.Schema(
  {
    adSoyad: { type: String, required: true, trim: true },
    il: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    telefon: { type: String, trim: true, default: '' },
  },
  { timestamps: true, collection: 'danismanlar' }
);

const Danisman = mongoose.model('Danisman', danismanSchema);

app.get('/api/danismanlar', async (_req, res) => {
  try {
    const danismanlar = await Danisman.find().lean();
    danismanlar.sort((a, b) => (a.adSoyad ?? '').localeCompare(b.adSoyad ?? '', 'tr'));
    res.json(danismanlar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/danismanlar/:id', async (req, res) => {
  try {
    const danisman = await Danisman.findById(req.params.id);
    if (!danisman) return res.status(404).json({ message: 'Danışman bulunamadı' });
    res.json(danisman);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/danismanlar', async (req, res) => {
  try {
    const { adSoyad, il, email, telefon } = req.body ?? {};
    if (!adSoyad || !adSoyad.trim()) {
      return res.status(400).json({ message: 'Ad soyad zorunludur' });
    }
    const danisman = await Danisman.create({ adSoyad, il, email, telefon });
    res.status(201).json(danisman);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/danismanlar/:id', async (req, res) => {
  try {
    const { adSoyad, il, email, telefon } = req.body ?? {};
    if (!adSoyad || !adSoyad.trim()) {
      return res.status(400).json({ message: 'Ad soyad zorunludur' });
    }
    const danisman = await Danisman.findByIdAndUpdate(
      req.params.id,
      { adSoyad, il, email, telefon },
      { new: true, runValidators: true }
    );
    if (!danisman) return res.status(404).json({ message: 'Danışman bulunamadı' });
    res.json(danisman);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/danismanlar/:id', async (req, res) => {
  try {
    const danisman = await Danisman.findByIdAndDelete(req.params.id);
    if (!danisman) return res.status(404).json({ message: 'Danışman bulunamadı' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


app.use('/api/adres', adresRouter);
app.use('/api/adres-kayitlari', adresKayitlariRouter);
app.use('/api/risk-maddeleri', riskMaddeleriRouter);
app.use('/api', katalogRouter);
app.use('/api/asansorler', asansorRouter);
app.use('/api/denetciler', denetciRouter);
app.use('/api/kullanicilar', girisGerekli('admin'), kullaniciRouter);
app.use('/api/istatistik', istatistikRouter);
app.use('/api/denetimler', denetimYazdirRouter); // /:id/yazdir rotaları (önce eşleşmeli)
app.use('/api/denetimler', denetimRouter);
app.use('/api/tesciller', yazdirRouter); // /:id/yazdir rotaları (önce eşleşmeli)
app.use('/api/tesciller', tescilRouter);
app.use('/api/smm-firmalari', smmFirmalariRouter);
app.use('/api/kutuphane', kutuphaneRouter);

// Dosya yükleme: multipart ile gelir, R2'ye yazılır, slot kaydı döner.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });
const IZINLI_MIMELER = [
  'image/png', 'image/jpeg', 'image/webp', 'application/pdf',
  // Denetim ek projesi ZIP olarak da yüklenebilir (Windows tarayıcıları
  // x-zip-compressed gönderir)
  'application/zip', 'application/x-zip-compressed',
  // Asansör JSON dışa aktarımı (yalnız admin arayüzünden üretilir)
  'application/json',
];

app.post('/api/upload', (req, res, next) => {
  upload.single('dosya')(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Dosya çok büyük (en fazla 15 MB)' });
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const dosya = req.file;
    if (!dosya) return res.status(400).json({ message: 'Dosya gerekli' });
    if (!IZINLI_MIMELER.includes(dosya.mimetype)) {
      return res.status(400).json({ message: 'Desteklenmeyen dosya türü (PNG/JPEG/WebP/PDF/ZIP/JSON)' });
    }
    // multer originalname'i latin1 okur — Türkçe karakterler için düzeltilir
    const dosyaAdi = Buffer.from(dosya.originalname, 'latin1').toString('utf8');
    const key = buildObjectKey('firmalar', dosyaAdi);
    await putObject(key, dosya.buffer, dosya.mimetype);
    res.status(201).json({
      dosyaAdi,
      dosyaAnahtari: key,
      mimeType: dosya.mimetype,
      boyut: dosya.size,
      yuklenmeTarihi: new Date().toISOString(),
    });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

// Önizleme/görüntüleme için kısa ömürlü imzalı URL
app.get('/api/dosya-url', async (req, res) => {
  try {
    const key = req.query.key;
    if (!key) return res.status(400).json({ message: 'key gerekli' });
    // ?indir=1&ad=<dosya adı> → tarayıcı indirme olarak davranır
    const url =
      req.query.indir === '1'
        ? await createDownloadUrl(String(key), String(req.query.ad || 'dosya'))
        : await createViewUrl(String(key));
    res.json({ url });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

// ---- ZIP indirme linki: verilen dosyalar R2'den okunur, tek ZIP'te
// toplanıp R2'ye yazılır ve paylaşılabilir imzalı indirme linki döner ----
const ZIP_URL_TTL_SECONDS = 7 * 24 * 60 * 60; // imzalı URL üst sınırı (7 gün)

// ZIP tamamen AKIŞLA üretilir: kaynak dosyalar R2'den stream okunur, archiver
// çıktısı multipart upload ile R2'ye yazılır. ZIP'in tamamı hiçbir an bellekte
// tutulmaz — eski buffer'lı yol Render Free'nin 512 MB sınırını aşıyordu.

// Birden çok dosya için paylaşılabilir (7 gün geçerli) indirme linkleri —
// PDF raporlarının içine gömülen dosya linkleri için kullanılır.
app.post('/api/dosya-linkleri', async (req, res) => {
  try {
    const { dosyalar, kisa } = req.body ?? {};
    if (!Array.isArray(dosyalar) || !dosyalar.length) {
      return res.status(400).json({ message: 'Dosya listesi boş' });
    }
    if (dosyalar.length > 500) {
      return res.status(400).json({ message: 'En fazla 500 dosya için link üretilebilir' });
    }
    const linkler = {};
    for (const d of dosyalar) {
      if (!d?.dosyaAnahtari || linkler[d.dosyaAnahtari]) continue;
      // kisa=true: paylaşılacak link kısa (/d/<kod>) üretilir; PDF içine gömülenler uzun imzalı kalır
      linkler[d.dosyaAnahtari] = kisa
        ? await kisaIndirmeLinki(req, String(d.dosyaAnahtari), String(d.dosyaAdi || 'dosya'), ZIP_URL_TTL_SECONDS)
        : await createDownloadUrl(String(d.dosyaAnahtari), String(d.dosyaAdi || 'dosya'), ZIP_URL_TTL_SECONDS);
    }
    res.json({ linkler });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

app.post('/api/zip-link', async (req, res) => {
  let yukleme = null;
  try {
    const { ad, dosyalar } = req.body ?? {};
    const gecerli = (Array.isArray(dosyalar) ? dosyalar : []).filter((d) => d?.dosyaAnahtari);
    if (!gecerli.length) {
      return res.status(400).json({ message: 'Ziplenecek dosya listesi boş' });
    }
    // İndirilen dosya adı her zaman .zip ile biter
    const zipTaban = String(ad || 'dosyalar').trim() || 'dosyalar';
    const zipAdi = /\.zip$/i.test(zipTaban) ? zipTaban : `${zipTaban}.zip`;
    const key = buildObjectKey('zipler', zipAdi);

    const archive = archiver('zip', { zlib: { level: 6 } });
    const cikis = new PassThrough();
    let boyut = 0;
    cikis.on('data', (parca) => { boyut += parca.length; });
    // archiver hatası (kaynak akış dahil) upload'a iletilir; dinleyicisiz 'error' süreci düşürür
    archive.on('error', (e) => cikis.destroy(e));
    archive.pipe(cikis);
    yukleme = putObjectStream(key, cikis, 'application/zip');
    const bitti = yukleme.done();

    // Aynı dosya adı iki kez geçerse ZIP içinde " (2)", " (3)"… ekiyle ayrışır.
    // Girdiler SIRAYLA eklenir: bir girdinin R2 akışı tamamen ZIP'e yazılmadan
    // sıradakinin akışı açılmaz (açık bekleyen bağlantılar zaman aşımına uğramasın)
    const kullanilan = new Map();
    for (const d of gecerli) {
      let isim = String(d.dosyaAdi || 'dosya');
      const sayi = (kullanilan.get(isim) ?? 0) + 1;
      kullanilan.set(isim, sayi);
      if (sayi > 1) {
        const nokta = isim.lastIndexOf('.');
        isim = nokta > 0 ? `${isim.slice(0, nokta)} (${sayi})${isim.slice(nokta)}` : `${isim} (${sayi})`;
      }
      const akis = await getObjectStream(String(d.dosyaAnahtari));
      await new Promise((resolve, reject) => {
        const tamam = () => { archive.off('error', hata); resolve(); };
        const hata = (e) => { archive.off('entry', tamam); reject(e); };
        archive.once('entry', tamam);
        archive.once('error', hata);
        archive.append(akis, { name: isim });
      });
    }
    await archive.finalize();
    await bitti;

    const url = await kisaIndirmeLinki(req, key, zipAdi, ZIP_URL_TTL_SECONDS, boyut);
    res.json({ url, boyut, dosyaSayisi: gecerli.length });
  } catch (err) {
    if (yukleme) await yukleme.abort().catch(() => {});
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

// Tek firma rotaları (:id, /kys dahil): kullanıcı bu firmayı göremiyorsa 404
app.use('/api/firmalar/:id', kayitKorumasiMw('firma'));

app.get('/api/firmalar', async (req, res) => {
  try {
    const firmalar = await Firma.find(await gorunurlukFiltresi(req.kullanici, 'firma')).sort({ createdAt: -1 });
    res.json(firmalar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/firmalar', async (req, res) => {
  try {
    const {
      ad, unvan, telefon, email, il, ilce, mahalle, postaKodu, adres, yetkili, vergiDairesi, vergiNo, belgeler,
      sanayiSicilBelgeNo, sanayiSicilBelgeTarihi, sanayiSicilDosya,
      hybBelgeNo, hybIlkVerilis, hybGecerlilik, hybDosya, isoDosya, ceBelgeleri, cihazDosyalari,
      personel, muhendisler, sgkDokumleri, kurumEvrakDosyalari,
      smmTuru, smmFirmaId, smmYil, smmSozlesme, smmImzaKase, smmKisaAd, smmUnvan, smmAdres, smmBuroTescilBelgesi,
      smmMakMuhAdSoyad, smmMakMuhOdaSicilNo, smmMakMuhTelefon, smmMakMuhSmmBelgesi, smmMakMuhImzaSirkusu,
      smmElkMuhAdSoyad, smmElkMuhOdaSicilNo, smmElkMuhTelefon, smmElkMuhSmmBelgesi, smmElkMuhImzaSirkusu,
    } = req.body ?? {};
    if (!ad || !ad.trim()) {
      return res.status(400).json({ message: 'Firma adı zorunludur' });
    }
    const firma = await Firma.create({
      ad, unvan, telefon, email, il, ilce, mahalle, postaKodu, adres, yetkili, vergiDairesi, vergiNo, belgeler,
      sanayiSicilBelgeNo, sanayiSicilBelgeTarihi, sanayiSicilDosya,
      hybBelgeNo, hybIlkVerilis, hybGecerlilik, hybDosya, isoDosya, ceBelgeleri, cihazDosyalari,
      personel, muhendisler, sgkDokumleri, kurumEvrakDosyalari,
      smmTuru, smmFirmaId, smmYil, smmSozlesme, smmImzaKase, smmKisaAd, smmUnvan, smmAdres, smmBuroTescilBelgesi,
      smmMakMuhAdSoyad, smmMakMuhOdaSicilNo, smmMakMuhTelefon, smmMakMuhSmmBelgesi, smmMakMuhImzaSirkusu,
      smmElkMuhAdSoyad, smmElkMuhOdaSicilNo, smmElkMuhTelefon, smmElkMuhSmmBelgesi, smmElkMuhImzaSirkusu,
      ...olusturanAlani(req),
      ...danismanAlani(req, req.body, true),
    });
    res.status(201).json(firma);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/firmalar/:id', async (req, res) => {
  try {
    const firma = await Firma.findById(req.params.id);
    if (!firma) return res.status(404).json({ message: 'Firma bulunamadı' });
    res.json(firma);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/firmalar/:id/kys', async (req, res) => {
  try {
    const firma = await Firma.findById(req.params.id).select('+kys');
    if (!firma) return res.status(404).json({ message: 'Firma bulunamadı' });
    res.json(firma.kys ?? null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/firmalar/:id/kys', async (req, res) => {
  try {
    const kys = req.body;
    if (!kys || typeof kys !== 'object' || Array.isArray(kys)) return res.status(400).json({ message: 'Geçersiz KYS verisi' });
    const firma = await Firma.findByIdAndUpdate(req.params.id, { $set: { kys } }, { new: true }).select('_id');
    if (!firma) return res.status(404).json({ message: 'Firma bulunamadı' });
    res.json({ ok: true, kaydedildi: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/firmalar/:id', async (req, res) => {
  try {
    const {
      ad, unvan, telefon, email, il, ilce, mahalle, postaKodu, adres, yetkili, vergiDairesi, vergiNo, belgeler,
      sanayiSicilBelgeNo, sanayiSicilBelgeTarihi, sanayiSicilDosya,
      hybBelgeNo, hybIlkVerilis, hybGecerlilik, hybDosya, isoDosya, ceBelgeleri, cihazDosyalari,
      personel, muhendisler, sgkDokumleri, kurumEvrakDosyalari,
      smmTuru, smmFirmaId, smmYil, smmSozlesme, smmImzaKase, smmKisaAd, smmUnvan, smmAdres, smmBuroTescilBelgesi,
      smmMakMuhAdSoyad, smmMakMuhOdaSicilNo, smmMakMuhTelefon, smmMakMuhSmmBelgesi, smmMakMuhImzaSirkusu,
      smmElkMuhAdSoyad, smmElkMuhOdaSicilNo, smmElkMuhTelefon, smmElkMuhSmmBelgesi, smmElkMuhImzaSirkusu,
    } = req.body ?? {};
    if (!ad || !ad.trim()) {
      return res.status(400).json({ message: 'Firma adı zorunludur' });
    }
    // undefined alanlar Mongoose tarafından güncellemeden ayıklanır —
    // yalnız gönderilen alanlar değişir (kısmi PUT)
    const firma = await Firma.findByIdAndUpdate(
      req.params.id,
      {
        ad, unvan, telefon, email, il, ilce, mahalle, postaKodu, adres, yetkili, vergiDairesi, vergiNo, belgeler,
        sanayiSicilBelgeNo, sanayiSicilBelgeTarihi, sanayiSicilDosya,
        hybBelgeNo, hybIlkVerilis, hybGecerlilik, hybDosya, isoDosya, ceBelgeleri, cihazDosyalari,
      personel, muhendisler, sgkDokumleri, kurumEvrakDosyalari,
        smmTuru, smmFirmaId, smmYil, smmSozlesme, smmImzaKase, smmKisaAd, smmUnvan, smmAdres, smmBuroTescilBelgesi,
        smmMakMuhAdSoyad, smmMakMuhOdaSicilNo, smmMakMuhTelefon, smmMakMuhSmmBelgesi, smmMakMuhImzaSirkusu,
        smmElkMuhAdSoyad, smmElkMuhOdaSicilNo, smmElkMuhTelefon, smmElkMuhSmmBelgesi, smmElkMuhImzaSirkusu,
        ...danismanAlani(req, req.body),
      },
      { new: true, runValidators: true }
    );
    if (!firma) return res.status(404).json({ message: 'Firma bulunamadı' });
    res.json(firma);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---- SMM Proje Hizmet Sözleşmesi üretimi ----
// Şablon (tescil-temp1/22) firma + SMM bilgileriyle doldurulur, SMM firmasının
// imza-kaşesi (PNG) imza bloğundaki PROJE FİRMASI alanına basılır, PDF üretilip
// firmanın smmSozlesme yuvasına kaydedilir. Eski sözleşme dosyası R2'den silinir.
// Kaşe görselleri İMZA TABLOSUNDA YER KAPLAMADAN basılır: hedef paragrafa kayan
// (wrapNone, metin arkasında) çapalı görsel eklenir. Sözleşme tek sayfada kalır,
// kaşe gerekirse üstteki yazıyla çakışır (kullanıcı kararı). Konum hücreye göre
// sütun/paragraf görelidir — canlı LibreOffice 7.4'te sayfa göreli kutular kayar.
function kayanKaseXml(rId, wPx, hPx, docPrId) {
  const cx = Math.round(wPx * 9525);
  const cy = Math.round(hPx * 9525);
  return (
    '<w:r><w:drawing>'
    + `<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${251658240 + docPrId}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">`
    + '<wp:simplePos x="0" y="0"/>'
    + '<wp:positionH relativeFrom="column"><wp:posOffset>150000</wp:posOffset></wp:positionH>'
    // Kaşe ünvan satırının biraz ALTINDA durur (kullanıcı ayarı): üst kenarı ünvan
    // paragrafının ~0,5 cm altından başlar, gövdesi boş imza alanına uzanır
    + '<wp:positionV relativeFrom="paragraph"><wp:posOffset>200000</wp:posOffset></wp:positionV>'
    + `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>`
    + `<wp:docPr id="${docPrId}" name="Kase${docPrId}"/>`
    + '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'
    + '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
    + '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
    + `<pic:nvPicPr><pic:cNvPr id="${docPrId}" name="kase"/><pic:cNvPicPr/></pic:nvPicPr>`
    + `<pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`
    + `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>`
    + '</pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>'
  );
}

// İmza tablosundaki hücre paragrafları yalnız etiketten oluşur (TARAFLAR'daki
// geçişler "PROJE FİRMASI: {smm_firma_unvan}" gibi öneklidir): düz metni tam
// eşleşen SON paragraf bulunur, kapanışından önce kayan kaşe run'ı eklenir
const KASE_KUTU_PX = [160, 80];
async function kaseleriBas(zip, xml, kaseler) {
  let sayac = 7000;
  for (const { hedef, anahtar } of kaseler) {
    const buffer = await getObjectBuffer(anahtar);
    const { width, height } = imageSize(buffer);
    const oran = Math.min(KASE_KUTU_PX[0] / width, KASE_KUTU_PX[1] / height);
    let sonSon = -1;
    for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
      const duz = m[0].replace(/<[^>]+>/g, '').trim();
      if (duz === hedef) sonSon = m.index + m[0].length;
    }
    if (sonSon === -1) continue;
    sayac += 1;
    const rId = zipeResimEkle(zip, 'word/document.xml', buffer, sayac);
    const run = kayanKaseXml(rId, Math.round(width * oran), Math.round(height * oran), 9000 + sayac);
    const ic = sonSon - '</w:p>'.length;
    xml = xml.slice(0, ic) + run + xml.slice(ic);
  }
  return xml;
}

app.post('/api/firmalar/:id/smm-sozlesme-olustur', async (req, res) => {
  try {
    const firma = await Firma.findById(req.params.id);
    if (!firma) return res.status(404).json({ message: 'Firma bulunamadı' });
    if (!firma.smmUnvan && !firma.smmKisaAd) {
      return res.status(400).json({ message: 'Önce SMM Bilgileri bölümünden bir SMM firması seçin.' });
    }
    // İmza-kaşe: firmadaki kopya, yoksa havuzdaki güncel SMM kaydı (bulunursa firmaya da
    // kopyalanır). Kaşe yüklü değilse sözleşme kaşesiz üretilir (imza alanı boş kalır).
    let imzaKase = firma.smmImzaKase ?? null;
    if (!imzaKase?.dosyaAnahtari && firma.smmFirmaId) {
      imzaKase = (await SmmFirmasi.findById(firma.smmFirmaId).select('imzaKase').lean())?.imzaKase ?? null;
      if (imzaKase?.dosyaAnahtari) firma.smmImzaKase = imzaKase;
    }
    const yol = path.join(TEMPLATES_DIR, 'tescil-temp1', '22 - Proje Hizmet Sözleşmesi.docx');
    // Tescildeki şablonla aynı etiketler; sözleşme tarihi bugün
    const t = await sablonVerisi({ tescil: { ceBelgeIdleri: [], uretilenBelgeler: [] }, firma, asansor: null });
    const veri = { ...t, pro_hizmet_soz_tarih: tarihStr(new Date()) };
    // Kaşeler: HİZMET ALAN altına firmanın kendi kaşesi, PROJE FİRMASI altına SMM kaşesi
    // (yüklü olmayan atlanır — sözleşme kaşesiz de üretilir)
    const kaseler = [];
    if (firma.belgeler?.imzaKase?.dosyaAnahtari) kaseler.push({ hedef: '{unvan}', anahtar: firma.belgeler.imzaKase.dosyaAnahtari });
    if (imzaKase?.dosyaAnahtari) kaseler.push({ hedef: '{smm_firma_unvan}', anahtar: imzaKase.dosyaAnahtari });
    const docx = await sablonDoldur(yol, veri, null, kaseler.length
      ? { zipYama: (zip, xml) => kaseleriBas(zip, xml, kaseler) }
      : {});
    const pdf = await convertDocxToPdf(docx);
    const dosyaAdi = `Proje Hizmet Sözleşmesi - ${firma.ad}.pdf`;
    const key = buildObjectKey('firmalar', dosyaAdi);
    await putObject(key, pdf, 'application/pdf');
    const eskiAnahtar = firma.smmSozlesme?.dosyaAnahtari;
    firma.smmSozlesme = { dosyaAdi, dosyaAnahtari: key, mimeType: 'application/pdf', boyut: pdf.length, yuklenmeTarihi: new Date() };
    await firma.save();
    if (eskiAnahtar) await anahtarlariSil([eskiAnahtar]).catch(() => {});
    res.json(firma);
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

app.delete('/api/firmalar/:id', async (req, res) => {
  try {
    // Bağlı kayıt kalırsa yetim asansör/tescil/denetim oluşur — önce onlar silinmeli
    const [asansor, tescil, denetim] = await Promise.all(
      ['Asansor', 'Tescil', 'Denetim'].map((ad) => mongoose.model(ad).countDocuments({ firmaId: req.params.id }))
    );
    if (asansor || tescil || denetim) {
      const parcalar = [
        asansor && `${asansor} asansör`,
        tescil && `${tescil} tescil`,
        denetim && `${denetim} denetim`,
      ].filter(Boolean);
      return res.status(409).json({
        message: `Bu firmaya bağlı ${parcalar.join(', ')} var. Firmayı silmek için önce bunları silin.`,
      });
    }
    // Firmanın logo, imza/kaşe, belge ve personel dosyaları da R2'den silinir
    const sonuc = await kaydiVeDosyalariniSil('Firma', req.params.id);
    if (!sonuc) return res.status(404).json({ message: 'Firma bulunamadı' });
    res.json({ ok: true, depodanSilinen: sonuc.depodanSilinen });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Beklenmeyen bir Promise hatası tüm API'yi düşürmesin (Node 15+ varsayılanı
// çökmektir): loglanır, süreç çalışmaya devam eder
process.on('unhandledRejection', (neden) => {
  console.error('Yakalanmamış Promise hatası:', neden instanceof Error ? neden.stack : neden);
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    // Bağlantı adresindeki kullanıcı/şifre günlüğe yazılmaz
    console.log(`MongoDB bağlandı: ${MONGODB_URI.replace(/\/\/[^@/]*@/, '//***@')}`);
    izinleriTamamla()
      .then((n) => n && console.log(`${n} kullanıcıya mevcut erişimi korumak için tüm izinler yazıldı`))
      .catch((e) => console.error('Kullanıcı izinleri yazılamadı:', e.message));
    varsayilanlariTamamla()
      .then((n) => n && console.log(`${n} asansör kaydına varsayılan ölçüler yazıldı`))
      .catch((e) => console.error('Varsayılan ölçüler yazılamadı:', e.message));
    talimatlariTohumla()
      .then((n) => n && console.log(`${n} risk analiz talimatı kütüphaneye eklendi`))
      .catch((e) => console.error('Risk analiz talimatları eklenemedi:', e.message));
    zipTemizliginiZamanla(); // 7 günden eski "Tümünü İndir" ZIP'lerini R2'den siler
    app.listen(PORT, () => console.log(`API hazır: http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB bağlantı hatası:', err.message);
    process.exit(1);
  });
