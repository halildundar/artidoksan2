<script setup lang="ts">
import { useAuth } from '@/composables/useAuth';
import KullaniciMenusu from '@/components/KullaniciMenusu.vue';
import { IonPage, IonContent, IonHeader, onIonViewWillEnter } from '@ionic/vue';
import { computed, ref, watch } from 'vue';
import {
  getDenetimler, createDenetim, deleteDenetim,
  type Denetim, type DenetimFirmaOzet, type DenetimAsansorOzet, DENETIM_DURUMLARI, denetimDurumu,
} from '@/services/denetimService';
import { getFirmalar, type Firma } from '@/services/firmaService';
import { getAsansorler, type Asansor } from '@/services/asansorService';
import { getDenetciler, MUHENDIS_ETIKETLERI, type Denetci } from '@/services/denetciService';
import AramaliSelect from '@/components/AramaliSelect.vue';
import SilmeOnayi from '@/components/SilmeOnayi.vue';
import { blurActive } from '@/utils/blurActive';
import { useRouter } from 'vue-router';

// İzinler: düğmeler kullanıcının yetkisine göre gösterilir (gerçek denetim sunucuda yapılır)
const { izinVar, kullanici } = useAuth();
// Denetçi kullanıcı denetimi kendi adına ekler: denetçi seçimi kendi kaydına sabitlenir (sunucu da zorlar)
const denetciKilitli = computed(() => kullanici.value?.rol === 'denetci');
const router = useRouter();

const denetimler = ref<Denetim[]>([]);
const yukleniyor = ref(false);
const hata = ref('');

async function yukle() {
  yukleniyor.value = true;
  hata.value = '';
  try {
    denetimler.value = await getDenetimler();
  } catch (e) {
    hata.value = e instanceof Error ? e.message : 'Denetimler yüklenemedi';
  } finally {
    yukleniyor.value = false;
  }
}

onIonViewWillEnter(yukle);

// Populate edilmiş firma/asansör özetleri (liste gösterimi)
function firmaAdi(d: Denetim): string {
  const f = d.firmaId as DenetimFirmaOzet | null;
  return f && typeof f === 'object' ? f.ad : '—';
}

function asansorOzeti(d: Denetim): string {
  const a = d.asansorId as DenetimAsansorOzet | null;
  if (!a || typeof a !== 'object') return '—';
  const konum = [a.ilce, a.il].filter(Boolean).join('/');
  return [a.seriNo || a.yapiRuhsatNo || '—', konum].filter(Boolean).join(' • ');
}

function tarih(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR');
}

// Detay sayfası Modul G ve Modul B için var; diğer modüllerde dokunma işlevsiz
const DETAYLI_MODULLER = ['Modul G', 'Modul B', 'Modul E', 'Modul H1'];

function detayAc(d: Denetim) {
  if (!DETAYLI_MODULLER.includes(d.modul)) return;
  blurActive();
  router.push(`/denetim/${d._id}`);
}

// ---- Filtreler: arama metni + modül + tarih aralığı (başlangıç ve sonrası / bitiş ve öncesi) ----
const arama = ref('');
const filtreModul = ref('');
const tarihBas = ref('');
const tarihSon = ref('');
const filtreDurum = ref('');
const filtreSurec = ref('');
const filtreVar = computed(() => !!(arama.value.trim() || filtreModul.value || tarihBas.value || tarihSon.value || filtreDurum.value || filtreSurec.value));
function filtreTemizle() {
  arama.value = ''; filtreModul.value = ''; tarihBas.value = ''; tarihSon.value = '';
  filtreDurum.value = ''; filtreSurec.value = '';
}
// Denetim tarihi yerel gün olarak yyyy-MM-dd (liste gösterimiyle aynı gün)
function yerelGun(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const trKucuk = (s: string) => s.toLocaleLowerCase('tr-TR');
const gorunenler = computed(() => {
  const q = trKucuk(arama.value.trim());
  return denetimler.value.filter((d) => {
    if (filtreModul.value && d.modul !== filtreModul.value) return false;
    if (filtreDurum.value && (d.durum ?? 'planlandi') !== filtreDurum.value) return false;
    if (filtreSurec.value === 'dosya-yok' && d.dosyaGonderildi) return false;
    if (filtreSurec.value === 'dosya-var' && !d.dosyaGonderildi) return false;
    if (filtreSurec.value === 'belge-yok' && d.belgelendirmeYapildi) return false;
    if (filtreSurec.value === 'belge-var' && !d.belgelendirmeYapildi) return false;
    const gun = yerelGun(d.denetimTarihi);
    if (tarihBas.value && gun < tarihBas.value) return false;
    if (tarihSon.value && gun > tarihSon.value) return false;
    if (q) {
      const a = d.asansorId as DenetimAsansorOzet | null;
      const metin = trKucuk([d.modul, firmaAdi(d), asansorOzeti(d), a && typeof a === 'object' ? a.yapiRuhsatNo : '', tarih(d.denetimTarihi)].filter(Boolean).join(' '));
      if (!metin.includes(q)) return false;
    }
    return true;
  });
});

// ---- Yeni denetim popup'ı (tam sayfa): modül + firma + asansör + tarih ----
const MODULLER = ['Modul B', 'Modul E', 'Modul G', 'Modul F', 'Modul H1', 'Tasarım İnceleme'];

const ekleAcik = ref(false);
const kaydediliyor = ref(false);
const form = ref<{
  modul: string; firmaId: string | null; asansorId: string | null; denetimTarihi: string; denetciId: string | null;
}>({
  modul: 'Modul B', firmaId: null, asansorId: null, denetimTarihi: '', denetciId: null,
});

const firmalar = ref<Firma[]>([]);
const firmaSecenekleri = computed(() => firmalar.value.map((f) => ({ label: f.ad, value: f._id })));

const asansorler = ref<Asansor[]>([]);
const asansorlerYukleniyor = ref(false);
const asansorSecenekleri = computed(() =>
  asansorler.value.map((a) => {
    const konum = [a.ilce, a.il].filter(Boolean).join('/');
    return { label: [a.seriNo || a.yapiRuhsatNo || a._id, konum].filter(Boolean).join(' • '), value: a._id };
  })
);

// Modül G: denetçi seçimi (Ayarlar > Denetçiler)
const denetciler = ref<Denetci[]>([]);
const denetciSecenekleri = computed(() =>
  denetciler.value.map((d) => ({
    label: [d.adSoyad, d.muhendisTuru ? MUHENDIS_ETIKETLERI[d.muhendisTuru] : ''].filter(Boolean).join(' — '),
    value: d._id,
  }))
);

function ekleAc() {
  blurActive();
  const bugun = new Date();
  // Yerel tarihi yyyy-MM-dd olarak kur (toISOString UTC kaymasına uğrar)
  const gun = `${bugun.getFullYear()}-${String(bugun.getMonth() + 1).padStart(2, '0')}-${String(bugun.getDate()).padStart(2, '0')}`;
  form.value = { modul: 'Modul B', firmaId: null, asansorId: null, denetimTarihi: gun, denetciId: denetciKilitli.value ? (kullanici.value?.kaynakId ?? null) : null };
  asansorler.value = [];
  ekleAcik.value = true;
  getDenetciler().then((l) => (denetciler.value = l)).catch(() => { /* liste alınamazsa seçenek boş kalır */ });
  if (!firmalar.value.length) {
    getFirmalar()
      .then((liste) => (firmalar.value = liste))
      .catch(() => { /* liste alınamazsa seçenekler boş kalır */ });
  }
}

// Firma değişince o firmanın asansörleri yüklenir, asansör seçimi sıfırlanır
watch(() => form.value.firmaId, async (firmaId) => {
  form.value.asansorId = null;
  asansorler.value = [];
  if (!firmaId) return;
  asansorlerYukleniyor.value = true;
  try {
    asansorler.value = await getAsansorler({ firmaId });
  } catch {
    asansorler.value = [];
  } finally {
    asansorlerYukleniyor.value = false;
  }
});

const kaydedilebilir = computed(
  () => !!form.value.firmaId && !!form.value.asansorId && !!form.value.denetimTarihi && !!form.value.modul
);

async function kaydet() {
  if (!kaydedilebilir.value || kaydediliyor.value) return;
  kaydediliyor.value = true;
  hata.value = '';
  try {
    await createDenetim({
      modul: form.value.modul,
      firmaId: form.value.firmaId!,
      asansorId: form.value.asansorId!,
      denetimTarihi: form.value.denetimTarihi,
      // Denetçi yalnız Modül G'de seçilir
      denetciId: form.value.modul === 'Modul G' ? form.value.denetciId : null,
    });
    ekleAcik.value = false;
    await yukle();
  } catch (e) {
    hata.value = e instanceof Error ? e.message : 'Denetim kaydedilemedi';
  } finally {
    kaydediliyor.value = false;
  }
}

// ---- Silme (SilmeOnayi ile) ----
const silinecek = ref<Denetim | null>(null);
const siliniyor = ref(false);

async function silOnayla() {
  const d = silinecek.value;
  if (!d) return;
  siliniyor.value = true;
  try {
    await deleteDenetim(d._id);
    denetimler.value = denetimler.value.filter((x) => x._id !== d._id);
    silinecek.value = null;
  } catch (e) {
    hata.value = e instanceof Error ? e.message : 'Denetim silinemedi';
    silinecek.value = null;
  } finally {
    siliniyor.value = false;
  }
}
</script>

<template>
  <ion-page>
    <!-- Header: scroll boyunca üstte sabit -->
    <ion-header class="ion-no-border">
      <div class="border-b border-white/5 bg-surface-bar">
        <header class="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <h1 class="text-xl font-bold leading-8 tracking-wide text-ink">Denetim</h1>
          <div class="flex shrink-0 items-center gap-2">
          <button v-if="izinVar('denetimler', 'olusturma')" type="button" @click="ekleAc"
            class="flex items-center gap-1.5 bg-[#2b5c3d] px-4 py-2.5 text-xs font-semibold text-ink ring-1 ring-white/10 active:bg-[#346e4a]">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2.5" stroke-linecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Yeni Ekle
          </button>
          <KullaniciMenusu />
        </div>
        </header>
        <!-- Filtreler: arama + modül + tarih aralığı -->
        <div class="mx-auto max-w-lg space-y-1.5 px-4 pb-3">
          <div class="flex gap-1.5">
            <input v-model="arama" type="search" placeholder="Ara: firma, seri no, il…"
              class="min-w-0 flex-1 bg-surface-900 px-2.5 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none placeholder:text-ink-muted/50 focus:ring-white/30" />
            <select v-model="filtreModul" aria-label="Modül filtresi"
              class="w-28 shrink-0 bg-surface-900 px-2 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30">
              <option value="">Tüm modüller</option>
              <option v-for="m in MODULLER" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div class="flex gap-1.5">
            <select v-model="filtreDurum" aria-label="Durum filtresi"
              class="min-w-0 flex-1 bg-surface-900 px-2 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30">
              <option value="">Tüm durumlar</option>
              <option v-for="s in DENETIM_DURUMLARI" :key="s.deger" :value="s.deger">{{ s.etiket }}</option>
            </select>
            <select v-model="filtreSurec" aria-label="Süreç filtresi"
              class="min-w-0 flex-1 bg-surface-900 px-2 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30">
              <option value="">Dosya / belge: hepsi</option>
              <option value="dosya-yok">Dosya gönderilmedi</option>
              <option value="dosya-var">Dosya gönderildi</option>
              <option value="belge-yok">Belgelendirme yapılmadı</option>
              <option value="belge-var">Belgelendirme yapıldı</option>
            </select>
          </div>
          <div class="flex items-center gap-1.5">
            <input v-model="tarihBas" type="date" :max="tarihSon || undefined" aria-label="Başlangıç tarihi"
              class="min-w-0 flex-1 bg-surface-900 px-2 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30" />
            <span class="text-xs text-ink-muted">–</span>
            <input v-model="tarihSon" type="date" :min="tarihBas || undefined" aria-label="Bitiş tarihi"
              class="min-w-0 flex-1 bg-surface-900 px-2 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30" />
            <button v-if="filtreVar" type="button" @click="filtreTemizle"
              class="shrink-0 bg-surface-800 px-2.5 py-1.5 text-[11px] font-semibold text-ink-muted ring-1 ring-white/10">
              Temizle
            </button>
          </div>
        </div>
      </div>
    </ion-header>

    <ion-content>
      <div class="mx-auto max-w-lg">
        <div v-if="hata"
          class="mx-4 mt-4 flex items-center gap-2 bg-red-950/60 px-3 py-2 ring-1 ring-red-500/20">
          <span class="min-w-0 flex-1 text-sm text-red-300">{{ hata }}</span>
          <button type="button" @click="yukle"
            class="shrink-0 bg-surface-800 px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-white/10">
            Tekrar Dene
          </button>
        </div>

        <!-- Denetim listesi -->
        <section class="space-y-2 px-4 pb-6 pt-4">
          <p v-if="yukleniyor" class="py-8 text-center text-sm text-ink-muted">Yükleniyor…</p>
          <p v-else-if="!denetimler.length" class="py-8 text-center text-sm text-ink-muted">
            Henüz denetim yok. Sağ üstteki "Yeni Ekle" ile ilk denetimi ekleyin.
          </p>
          <p v-else-if="!gorunenler.length" class="py-8 text-center text-sm text-ink-muted">
            Filtreye uyan denetim yok.
          </p>

          <div v-for="d in gorunenler" :key="d._id"
            class="flex w-full items-center gap-3 bg-surface-800 p-3 ring-1 ring-white/5">
            <!-- Satıra dokununca denetim detayı açılır (şimdilik Modul G) -->
            <button type="button" class="min-w-0 flex-1 text-left" @click="detayAc(d)">
              <span class="flex items-center gap-2">
                <span class="shrink-0 bg-[#1c2a21] px-2 py-0.5 text-[11px] font-semibold text-[#6fcf97] ring-1 ring-white/10">
                  {{ d.modul || '—' }}
                </span>
                <span class="truncate text-xs font-semibold text-ink">{{ firmaAdi(d) }}</span>
              </span>
              <span class="mt-1 block truncate text-[11px] text-ink-muted">{{ asansorOzeti(d) }}</span>
              <span class="mt-0.5 block text-[11px] text-ink-muted/80">{{ tarih(d.denetimTarihi) }}</span>
              <span class="mt-1 flex flex-wrap gap-1">
                <span class="px-1.5 py-0.5 text-[10px] font-semibold ring-1" :class="denetimDurumu(d).sinif">{{ denetimDurumu(d).etiket }}</span>
                <span v-if="d.dosyaGonderildi" class="bg-[#1c2a21] px-1.5 py-0.5 text-[10px] font-semibold text-[#6fcf97] ring-1 ring-white/10">Dosya gönderildi</span>
                <span v-if="d.belgelendirmeYapildi" class="bg-[#1c2a21] px-1.5 py-0.5 text-[10px] font-semibold text-[#6fcf97] ring-1 ring-white/10">Belgelendi</span>
              </span>
            </button>
            <svg v-if="DETAYLI_MODULLER.includes(d.modul)" class="h-4 w-4 shrink-0 text-ink-muted/60"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
            <button v-if="izinVar('denetimler', 'silme')" type="button" @click="silinecek = d" aria-label="Denetimi sil"
              class="grid h-7 w-7 shrink-0 place-items-center bg-surface-900 text-red-300/80 ring-1 ring-red-500/20">
              ✕
            </button>
          </div>
        </section>
      </div>
    </ion-content>

    <!-- Yeni denetim popup'ı — tam sayfa -->
    <Teleport to="body">
      <div v-if="ekleAcik" class="fixed inset-0 z-50 flex flex-col bg-[#101a14]">
        <div
          class="flex shrink-0 items-center justify-between border-b border-white/5 bg-surface-bar px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <h2 class="truncate text-sm font-bold text-ink">Yeni Denetim</h2>
          <button type="button" @click="ekleAcik = false"
            class="grid h-8 w-8 shrink-0 place-items-center bg-surface-800 text-ink-muted ring-1 ring-white/10">
            ✕
          </button>
        </div>

        <div class="min-h-0 flex-1 overflow-auto">
          <div class="mx-auto max-w-lg space-y-2 p-4">
            <!-- Modül seçimi -->
            <div class="block space-y-0.5">
              <span class="text-xs font-medium text-ink-muted">Modül</span>
              <div class="grid grid-cols-3 gap-1.5">
                <button v-for="m in MODULLER" :key="m" type="button" @click="form.modul = m"
                  class="px-2 py-1.5 text-xs font-semibold ring-1"
                  :class="form.modul === m
                    ? 'bg-[#2b5c3d] text-ink ring-white/10'
                    : 'bg-surface-900 text-ink-muted ring-white/10'">
                  {{ m }}
                </button>
              </div>
            </div>

            <!-- Modül G: denetimi yapan denetçi -->
            <label v-if="form.modul === 'Modul G'" class="block space-y-0.5">
              <span class="text-xs font-medium text-ink-muted">Denetçi</span>
              <AramaliSelect v-model="form.denetciId" :options="denetciSecenekleri" :disabled="denetciKilitli"
                :placeholder="denetciler.length ? 'Denetçi seçiniz' : 'Önce Ayarlar > Denetçiler\'den ekleyin'" />
            </label>

            <!-- Önce firma, ardından o firmanın asansörü seçilir -->
            <label class="block space-y-0.5">
              <span class="text-xs font-medium text-ink-muted">Asansör Firması *</span>
              <AramaliSelect v-model="form.firmaId" :options="firmaSecenekleri"
                placeholder="Firma seçiniz" />
            </label>

            <label class="block space-y-0.5">
              <span class="text-xs font-medium text-ink-muted">Asansör *</span>
              <AramaliSelect v-model="form.asansorId" :options="asansorSecenekleri"
                :disabled="!form.firmaId || asansorlerYukleniyor"
                :placeholder="!form.firmaId
                  ? 'Önce firma seçiniz'
                  : asansorlerYukleniyor
                    ? 'Yükleniyor…'
                    : asansorler.length ? 'Asansör seçiniz' : 'Bu firmada asansör yok'" />
            </label>

            <label class="block space-y-0.5">
              <span class="text-xs font-medium text-ink-muted">Denetim Tarihi *</span>
              <input v-model="form.denetimTarihi" type="date"
                class="w-full bg-surface-900 px-2.5 py-1.5 text-xs text-ink ring-1 ring-white/10 outline-none focus:ring-white/30" />
            </label>
          </div>
        </div>

        <div
          class="shrink-0 border-t border-white/5 bg-surface-bar p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div class="mx-auto flex max-w-lg gap-1.5">
            <button type="button" @click="ekleAcik = false"
              class="flex-1 bg-surface-800 px-4 py-3 text-xs font-semibold text-ink-muted ring-1 ring-white/10">
              Vazgeç
            </button>
            <button type="button" @click="kaydet" :disabled="!kaydedilebilir || kaydediliyor"
              class="flex-1 bg-[#2b5c3d] px-4 py-3 text-xs font-semibold text-ink ring-1 ring-white/10 disabled:opacity-50">
              {{ kaydediliyor ? 'Kaydediliyor…' : 'Kaydet' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <SilmeOnayi :acik="silinecek != null" :siliniyor="siliniyor"
      :aciklama="silinecek
        ? `${silinecek.modul || 'Denetim'} — ${firmaAdi(silinecek)} (${tarih(silinecek.denetimTarihi)}) kaydı silinecek. Emin misiniz?`
        : ''"
      @vazgec="silinecek = null" @onayla="silOnayla" />
  </ion-page>
</template>
