import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import multer from 'multer';
import { buildObjectKey, putObject, deleteObject, createViewUrl, createDownloadUrl } from './storage.js';

// Kütüphane (Ayarlar > Kütüphane): ortak dosya havuzu.
// - Dosya ekleme / silme: Admin ya da "kutuphane" modülünde Ekle / Sil izni verilen kullanıcılar
//   (izinGerekli('kutuphane') ile server.js'te uygulanır).
// - Dosya erişimi dosya bazlıdır: yeni dosyayı yalnız Admin (ve yükleyen) görür; Admin her dosya için
//   kullanıcılara "görüntüle" / "indir" izni verir. Kimlik doğrulama kapalıysa (kullanıcı yok) Admin gibi davranılır.
const kutuphaneSchema = new mongoose.Schema(
  {
    ad: { type: String, required: true, trim: true },
    dosyaAdi: { type: String, required: true, trim: true },
    dosyaAnahtari: { type: String, required: true },
    mimeType: { type: String, trim: true, default: '' },
    boyut: { type: Number, default: 0 },
    // Sistem dosyası (ör. risk analiz talimatı): kodla bulunur, silinemez; erişim yine dosya izinleriyle verilir
    sistemKodu: { type: String, default: undefined, index: true },
    yukleyenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici', default: undefined },
    izinler: {
      type: [
        new mongoose.Schema(
          {
            kullaniciId: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici', required: true },
            goruntule: { type: Boolean, default: false },
            indir: { type: Boolean, default: false },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, collection: 'kutuphane' }
);

export const KutuphaneDosyasi = mongoose.models.KutuphaneDosyasi || mongoose.model('KutuphaneDosyasi', kutuphaneSchema);

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

const adminMi = (req) => !req.kullanici || req.kullanici.rol === 'admin';
const ayniId = (a, b) => String(a) === String(b);

// Kullanıcının bu dosya üzerindeki etkin hakları (yükleyen: tam; admin: tam; diğerleri: dosya izni)
function haklar(req, d) {
  if (adminMi(req) || (d.yukleyenId && ayniId(d.yukleyenId, req.kullanici._id))) return { goruntule: true, indir: true };
  const i = d.izinler.find((x) => ayniId(x.kullaniciId, req.kullanici._id));
  return { goruntule: !!i?.goruntule, indir: !!i?.indir };
}

function disaAktar(req, d) {
  const h = haklar(req, d);
  return {
    _id: d._id,
    ad: d.ad,
    dosyaAdi: d.dosyaAdi,
    mimeType: d.mimeType,
    boyut: d.boyut,
    sistemKodu: d.sistemKodu,
    createdAt: d.createdAt,
    goruntule: h.goruntule,
    indir: h.indir,
    // Kullanıcı bazlı izin listesi yalnız Admin'e gönderilir
    ...(adminMi(req) ? { izinler: d.izinler.map((i) => ({ kullaniciId: String(i.kullaniciId), goruntule: i.goruntule, indir: i.indir })) } : {}),
  };
}

router.get('/', async (req, res) => {
  try {
    const liste = await KutuphaneDosyasi.find().sort({ createdAt: -1 });
    res.json(liste.map((d) => disaAktar(req, d)).filter((d) => d.goruntule || d.indir));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post(
  '/',
  (req, res, next) => {
    upload.single('dosya')(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Dosya çok büyük (en fazla 25 MB)' });
      if (err) return res.status(400).json({ message: err.message });
      next();
    });
  },
  async (req, res) => {
    try {
      const dosya = req.file;
      if (!dosya) return res.status(400).json({ message: 'Dosya gerekli' });
      // multer originalname'i latin1 okur — Türkçe karakterler için düzeltilir
      const dosyaAdi = Buffer.from(dosya.originalname, 'latin1').toString('utf8');
      const ad = String(req.body?.ad ?? '').trim() || dosyaAdi;
      const anahtar = buildObjectKey('kutuphane', dosyaAdi);
      await putObject(anahtar, dosya.buffer, dosya.mimetype);
      const d = await KutuphaneDosyasi.create({
        ad,
        dosyaAdi,
        dosyaAnahtari: anahtar,
        mimeType: dosya.mimetype,
        boyut: dosya.size,
        yukleyenId: req.kullanici?._id,
      });
      res.status(201).json(disaAktar(req, d));
    } catch (err) {
      res.status(err.status ?? 500).json({ message: err.message });
    }
  }
);

// Dosya için kullanıcı izinleri (yalnız Admin)
router.put('/:id/izinler', async (req, res) => {
  try {
    if (!adminMi(req)) return res.status(403).json({ message: 'Dosya izinlerini yalnız Admin düzenleyebilir' });
    const d = await KutuphaneDosyasi.findById(req.params.id);
    if (!d) return res.status(404).json({ message: 'Dosya bulunamadı' });
    const girdi = Array.isArray(req.body?.izinler) ? req.body.izinler : [];
    d.izinler = girdi
      .filter((i) => mongoose.isValidObjectId(i?.kullaniciId) && (i.goruntule || i.indir))
      .map((i) => ({ kullaniciId: i.kullaniciId, goruntule: !!i.goruntule, indir: !!i.indir }));
    await d.save();
    res.json(disaAktar(req, d));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// İmzalı URL: ?indir=1 → indirme (indir izni), aksi halde görüntüleme (goruntule izni)
router.get('/:id/url', async (req, res) => {
  try {
    const d = await KutuphaneDosyasi.findById(req.params.id);
    if (!d) return res.status(404).json({ message: 'Dosya bulunamadı' });
    const h = haklar(req, d);
    const indir = req.query.indir === '1';
    if (!(indir ? h.indir : h.goruntule)) {
      return res.status(403).json({ message: `Bu dosyayı ${indir ? 'indirme' : 'görüntüleme'} yetkiniz yok`, kod: 'izin-yok' });
    }
    const url = indir ? await createDownloadUrl(d.dosyaAnahtari, d.dosyaAdi) : await createViewUrl(d.dosyaAnahtari);
    res.json({ url });
  } catch (err) {
    res.status(err.status ?? 500).json({ message: err.message });
  }
});

// Silme: kütüphane Sil izni (server.js) + dosyayı görebiliyor olmak
router.delete('/:id', async (req, res) => {
  try {
    const d = await KutuphaneDosyasi.findById(req.params.id);
    if (!d) return res.status(404).json({ message: 'Dosya bulunamadı' });
    if (d.sistemKodu) return res.status(400).json({ message: 'Sistem dosyaları silinemez; erişimi izinlerden kapatabilirsiniz' });
    const h = haklar(req, d);
    if (!h.goruntule && !h.indir) return res.status(403).json({ message: 'Bu dosya üzerinde yetkiniz yok', kod: 'izin-yok' });
    await d.deleteOne();
    try {
      await deleteObject(d.dosyaAnahtari);
    } catch {
      /* depo temizliği başarısızsa kayıt yine de silinmiş kalır */
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Risk analiz talimatları: depoda (api/talimatlar) gelen PDF'ler ilk açılışta R2'ye yüklenip kütüphaneye
// sistem dosyası olarak eklenir (yalnız Admin erişir; diğer kullanıcılara dosya izinleriyle açılır).
const TALIMATLAR = [
  { kod: 'risk-talimati-dip', dosya: 'dip.pdf', ad: 'Risk Analiz Talimatı — Alçak Kuyu Dibi', dosyaAdi: 'Alcak_Kuyu_Dibi_Uyari_ve_Kullanma_Talimati.pdf' },
  { kod: 'risk-talimati-ust', dosya: 'ust.pdf', ad: 'Risk Analiz Talimatı — Alçak Kuyu Tavanı (Kabin Üstü)', dosyaAdi: 'Kabin_Ustu_Alcak_Kuyu_Tavani_Talimati.pdf' },
  { kod: 'risk-talimati-makine', dosya: 'makine.pdf', ad: 'Risk Analiz Talimatı — Alçak Tavan Makine Dairesi', dosyaAdi: 'Makine_Dairesi_Alcak_Tavan_Talimati.pdf' },
  { kod: 'risk-talimati-kapi', dosya: 'kapi.pdf', ad: 'Risk Analiz Talimatı — Alçak Durak Kapısı', dosyaAdi: 'Alcak_Durak_Kapisi_Uyari_Levhasi.pdf' },
];

export async function talimatlariTohumla() {
  const klasor = path.join(path.dirname(fileURLToPath(import.meta.url)), 'talimatlar');
  let eklenen = 0;
  for (const t of TALIMATLAR) {
    if (await KutuphaneDosyasi.exists({ sistemKodu: t.kod })) continue;
    const buffer = await readFile(path.join(klasor, t.dosya));
    const anahtar = buildObjectKey('kutuphane', t.dosyaAdi);
    await putObject(anahtar, buffer, 'application/pdf');
    await KutuphaneDosyasi.create({
      ad: t.ad, dosyaAdi: t.dosyaAdi, dosyaAnahtari: anahtar, mimeType: 'application/pdf', boyut: buffer.length, sistemKodu: t.kod,
    });
    eklenen++;
  }
  return eklenen;
}

export default router;
