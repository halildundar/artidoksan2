import express from 'express';
import mongoose from 'mongoose';
import { kaydiVeDosyalariniSil } from './depoTemizlik.js';
import { gorunurlukFiltresi, kayitKorumasi, olusturanAlani, gorunurMu } from './gorunurluk.js';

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

// Modul B: güvenlik aksamı kataloğundan seçilen satır (bilgiler seçim
// anında kopyalanır; belgeId katalog kaydına geri dönük bakış içindir)
const denetimAksamSchema = new mongoose.Schema({
  bilesenTipiKodu: { type: String, trim: true, default: '' },
  bilesenTipiAdi: { type: String, trim: true, default: '' },
  belgeId: { type: String, default: '' },
  marka: { type: String, trim: true, default: '' },
  tip: { type: String, trim: true, default: '' },
  sertifikaNo: { type: String, trim: true, default: '' },
});

// Denetim kaydı: firma + asansör + modül + denetim tarihi.
// Modul G detayı: ek proje dosyası (PDF/ZIP) + AB uygunluk beyanı ve
// son kontrol tarihleri. Modul B ek olarak: tip projeleri (ZIP listesi)
// ve katalogdan seçilen güvenlik aksamları.
const denetimSchema = new mongoose.Schema(
  {
    firmaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Firma', required: true },
    asansorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asansor', required: true },
    // Modül G: denetimi yapan denetçi (Ayarlar > Denetçiler)
    denetciId: { type: mongoose.Schema.Types.ObjectId, ref: 'Denetci', default: null },
    // Kayıt sahipliği (api/gorunurluk.js): ekleyen kullanıcı (yalnız sunucu yazar)
    olusturanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici', default: undefined, index: true },
    // Onaylı kurum: firmanın seçilen CE belgeleri (boşsa modüle uyanlar otomatik)
    ceBelgeIdleri: { type: [String], default: [] },
    // Yazdır: şablon klasörü seçimleri (Teknik Dosya 1 = ce-td-temp1, Tüv Forms 1 = tuv-temp1)
    teknikDosyaSeti: { type: String, trim: true, default: 'ce-td-temp1' },
    tuvFormsSeti: { type: String, trim: true, default: 'tuv-temp1' },
    // Modül B "TYPE APPROVAL CERTIFICATE" ürün açıklaması: makine daireli / dairesiz / her ikisi (yazdırmadan önce seçilir)
    makineTipi: { type: String, enum: ['daireli', 'dairesiz', 'her-ikisi', null], default: null },
    modul: { type: String, trim: true, default: '' },
    denetimTarihi: { type: Date, required: true },
    ekProje: { type: dosyaSlotSchema, default: null },
    abUygunlukBeyaniTarihi: { type: Date, default: null },
    sonKontrolTarihi: { type: Date, default: null },
    // Süreç durumu
    durum: { type: String, enum: ['planlandi', 'devam', 'tamamlandi'], default: 'planlandi' },
    dosyaGonderildi: { type: Boolean, default: false },
    dosyaGonderimTarihi: { type: Date, default: null },
    belgelendirmeYapildi: { type: Boolean, default: false },
    belgelendirmeTarihi: { type: Date, default: null },
    tipProjeler: { type: [dosyaSlotSchema], default: [] },
    // Modul B: yazdırmaya eklenecek Certificate Annex formları (etiket: "800 kg 1.6 ms 1-1 askı")
    certificateAnnexler: { type: [String], default: [] },
    guvenlikAksamlari: { type: [denetimAksamSchema], default: [] },
    // Modul E: montaj sözleşmesi ve malzeme faturası dosya/fotoğrafları
    montajSozlesmeleri: { type: [dosyaSlotSchema], default: [] },
    malzemeFaturalari: { type: [dosyaSlotSchema], default: [] },
    // Modül B: firmanın doldurduğu marka listesi (dosya/fotoğraf)
    markaListesiDosyalari: { type: [dosyaSlotSchema], default: [] },
    // Yazdır: şablondan üretilen DOCX+PDF çiftleri (denetimYazdir.js yönetir)
    uretilenBelgeler: {
      type: [
        new mongoose.Schema(
          {
            sablonKodu: { type: String, required: true },
            sablonAdi: { type: String, default: '' },
            docx: { type: dosyaSlotSchema, default: null },
            pdf: { type: dosyaSlotSchema, default: null },
            uretimTarihi: { type: Date, default: null },
            kaynakOzeti: { type: String, default: '' },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, collection: 'denetimler' }
);

export const Denetim = mongoose.model('Denetim', denetimSchema);

const POPULATE = [
  { path: 'firmaId', select: 'ad unvan telefon il ilce' },
  { path: 'asansorId', select: 'seriNo yapiRuhsatNo il ilce kisiSayisi beyanYuku makinaKonumu askiTipi hiz durakSayisi asansorProjesiDosya' },
  { path: 'denetciId', select: 'adSoyad muhendisTuru imzaKase onayliKurumNobo onayliKurumUnvan onayliKurumAdres' },
];

const router = express.Router();

// :id'li rotalarda kullanıcı bu denetimi göremiyorsa 404
router.param('id', kayitKorumasi('denetim'));

// GET /api/denetimler — firma ve asansör özetiyle, yeniden eskiye
router.get('/', async (req, res) => {
  try {
    const denetimler = await Denetim.find(await gorunurlukFiltresi(req.kullanici, 'denetim'))
      .sort({ denetimTarihi: -1, createdAt: -1 })
      .populate(POPULATE);
    res.json(denetimler);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const denetim = await Denetim.findById(req.params.id).populate(POPULATE);
    if (!denetim) return res.status(404).json({ message: 'Denetim bulunamadı' });
    res.json(denetim);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { firmaId, asansorId, modul, denetimTarihi, denetciId } = req.body ?? {};
    if (!firmaId || !asansorId) {
      return res.status(400).json({ message: 'Firma ve asansör seçimi zorunludur' });
    }
    if (!denetimTarihi) {
      return res.status(400).json({ message: 'Denetim tarihi zorunludur' });
    }
    // Denetçi kullanıcı kendi adına denetim ekler (denetçi = kendi kaydı); başkası için ekleyemez
    const k = req.kullanici;
    const atananDenetci = k?.rol === 'denetci' ? (k.kaynakId ?? null) : (denetciId || null);
    // Seçilen firma/asansör kullanıcının görebildiği kayıtlar olmalı
    if (k && k.rol !== 'admin') {
      if (!(await gorunurMu(k, 'firma', firmaId)) || !(await gorunurMu(k, 'asansor', asansorId))) {
        return res.status(404).json({ message: 'Firma veya asansör bulunamadı' });
      }
    }
    const denetim = await Denetim.create({ firmaId, asansorId, modul, denetimTarihi, denetciId: atananDenetci, ...olusturanAlani(req) });
    res.status(201).json(await denetim.populate(POPULATE));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const {
      firmaId, asansorId, modul, denetimTarihi, denetciId, ceBelgeIdleri, teknikDosyaSeti, tuvFormsSeti, makineTipi,
      ekProje, abUygunlukBeyaniTarihi, sonKontrolTarihi,
      tipProjeler, certificateAnnexler, guvenlikAksamlari, montajSozlesmeleri, malzemeFaturalari, markaListesiDosyalari,
      durum, dosyaGonderildi, belgelendirmeYapildi,
    } = req.body ?? {};
    // Onay kutusu işaretlenince tarih otomatik (ilk işaretleme), kaldırılınca temizlenir
    let dosyaGonderimTarihi;
    let belgelendirmeTarihi;
    if (dosyaGonderildi !== undefined || belgelendirmeYapildi !== undefined) {
      const mevcut = await Denetim.findById(req.params.id).select('dosyaGonderimTarihi belgelendirmeTarihi');
      if (dosyaGonderildi !== undefined) {
        dosyaGonderimTarihi = dosyaGonderildi ? (mevcut?.dosyaGonderimTarihi ?? new Date()) : null;
      }
      if (belgelendirmeYapildi !== undefined) {
        belgelendirmeTarihi = belgelendirmeYapildi ? (mevcut?.belgelendirmeTarihi ?? new Date()) : null;
      }
    }
    // undefined alanlar Mongoose tarafından ayıklanır — kısmi PUT
    // (denetçi/danışman kullanıcı denetçi atamasını değiştiremez)
    const atamaDegisebilir = !req.kullanici || req.kullanici.rol === 'admin';
    const denetim = await Denetim.findByIdAndUpdate(
      req.params.id,
      {
        firmaId, asansorId, modul, denetimTarihi, denetciId: atamaDegisebilir ? denetciId : undefined, ceBelgeIdleri, teknikDosyaSeti, tuvFormsSeti, makineTipi,
        ekProje, abUygunlukBeyaniTarihi, sonKontrolTarihi,
        tipProjeler, certificateAnnexler, guvenlikAksamlari, montajSozlesmeleri, malzemeFaturalari, markaListesiDosyalari,
        durum, dosyaGonderildi, dosyaGonderimTarihi, belgelendirmeYapildi, belgelendirmeTarihi,
      },
      { new: true, runValidators: true }
    ).populate(POPULATE);
    if (!denetim) return res.status(404).json({ message: 'Denetim bulunamadı' });
    res.json(denetim);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    // Kayıtla birlikte yüklenen ve üretilen dosyalar da R2'den silinir
    const sonuc = await kaydiVeDosyalariniSil('Denetim', req.params.id);
    if (!sonuc) return res.status(404).json({ message: 'Denetim bulunamadı' });
    res.json({ ok: true, depodanSilinen: sonuc.depodanSilinen });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
