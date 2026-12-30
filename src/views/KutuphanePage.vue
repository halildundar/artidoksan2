<script setup lang="ts">
import { IonPage, IonContent, IonHeader, onIonViewWillEnter } from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import SilmeOnayi from '@/components/SilmeOnayi.vue';
import { blurActive } from '@/utils/blurActive';
import {
  getKutuphane, yukleKutuphane, deleteKutuphane, getKutuphaneUrl, kaydetKutuphaneIzinleri,
  type KutuphaneDosyasi, type KutuphaneIzni,
} from '@/services/kutuphaneService';
import { getKullanicilar, type Kullanici } from '@/services/kullaniciService';

const router = useRouter();
const { izinVar, adminMi } = useAuth();

const dosyalar = ref<KutuphaneDosyasi[]>([]);
const yukleniyor = ref(false);
const hata = ref('');

async function yukle() {
  yukleniyor.value = true;
  hata.value = '';
  try {
    dosyalar.value = await getKutuphane();
  } catch (e) {
    hata.value = e instanceof Error ? e.message : 'Kütüphane yüklenemedi';
  } finally {
    yukleniyor.value = false;
  }
}
onIonViewWillEnter(yukle);

function git(path: string) {
  blurActive();
  router.push(path);
}

function boyutYaz(b: number) {
  if (b >= 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(b / 1024))} KB`;
}

// ---- Dosya ekleme ----
const girdi = ref<HTMLInputElement | null>(null);
const yukleniyorDosya = ref(false);

async function dosyaSecildi(e: Event) {
  const el = e.target as HTMLInputElement;
  const secilen = Array.from(el.files ?? []);
  el.value = '';
  if (!secilen.length) return;
  yukleniyorDosya.value = true;
  hata.value = '';
  try {
    for (const f of secilen) {
      const yeni = await yukleKutuphane(f, f.name);
      dosyalar.value.unshift(yeni);
    }
  } catch (err) {
    hata.value = err instanceof Error ? err.message : 'Dosya yüklenemedi';
  } finally {
    yukleniyorDosya.value = false;
  }
}

// ---- Görüntüle / indir ----
async function ac(d: KutuphaneDosyasi, indir: boolean) {
  hata.value = '';
  try {
    const url = await getKutuphaneUrl(d._id, indir);
    window.open(url, '_blank');
  } catch (err) {
    hata.value = err instanceof Error ? err.message : 'Dosya açılamadı';
  }
}

// ---- Silme ----
const silinecek = ref<KutuphaneDosyasi | null>(null);
const siliniyor = ref(false);

async function silOnayla() {
  const d = silinecek.value;
  if (!d) return;
  siliniyor.value = true;
  try {
    await deleteKutuphane(d._id);
    dosyalar.value = dosyalar.value.filter((x) => x._id !== d._id);
  } catch (err) {
    hata.value = err instanceof Error ? err.message : 'Dosya silinemedi';
  } finally {
    silinecek.value = null;
    siliniyor.value = false;
  }
}

// ---- Dosya izinleri (yalnız Admin) ----
const izinDosyasi = ref<KutuphaneDosyasi | null>(null);
const kullanicilar = ref<Kullanici[]>([]);
const izinSatirlari = ref<Record<string, { goruntule: boolean; indir: boolean }>>({});
const izinKaydediliyor = ref(false);
const izinHata = ref('');

async function izinAc(d: KutuphaneDosyasi) {
  izinHata.value = '';
  try {
    if (!kullanicilar.value.length) {
      // Admin zaten tüm erişime sahip; yalnız aktif, admin olmayan kullanıcılar listelenir
      kullanicilar.value = (await getKullanicilar()).filter((k) => k.rol !== 'admin' && k.aktif !== false);
    }
  } catch (err) {
    hata.value = err instanceof Error ? err.message : 'Kullanıcılar yüklenemedi';
    return;
  }
  izinSatirlari.value = Object.fromEntries(
    kullanicilar.value.map((k) => {
      const i = d.izinler?.find((x) => x.kullaniciId === k._id);
      return [k._id, { goruntule: !!i?.goruntule, indir: !!i?.indir }];
    })
  );
  izinDosyasi.value = d;
}

// İndirme izni görüntülemeyi de gerektirmez ama pratikte birlikte verilir; ayrı ayrı seçilebilir
async function izinKaydet() {
  const d = izinDosyasi.value;
  if (!d) return;
  izinKaydediliyor.value = true;
  izinHata.value = '';
  try {
    const izinler: KutuphaneIzni[] = Object.entries(izinSatirlari.value)
      .filter(([, v]) => v.goruntule || v.indir)
      .map(([kullaniciId, v]) => ({ kullaniciId, ...v }));
    const guncel = await kaydetKutuphaneIzinleri(d._id, izinler);
    const i = dosyalar.value.findIndex((x) => x._id === d._id);
    if (i >= 0) dosyalar.value[i] = guncel;
    izinDosyasi.value = null;
  } catch (err) {
    izinHata.value = err instanceof Error ? err.message : 'İzinler kaydedilemedi';
  } finally {
    izinKaydediliyor.value = false;
  }
}

function izinOzeti(d: KutuphaneDosyasi) {
  const n = d.izinler?.length ?? 0;
  return n ? `${n} kullanıcıya açık` : 'Yalnız Admin';
}
</script>

<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <div class="border-b border-white/5 bg-surface-bar">
        <header class="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div class="flex min-w-0 flex-1 items-center gap-2">
            <button type="button" @click="git('/ayarlar')"
              class="grid h-8 w-8 shrink-0 place-items-center bg-surface-800 text-ink ring-1 ring-white/10">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <h1 class="truncate text-base font-bold leading-8 tracking-wide text-ink">Kütüphane</h1>
          </div>
          <button v-if="izinVar('kutuphane', 'olusturma')" type="button" :disabled="yukleniyorDosya"
            @click="girdi?.click()"
            class="flex shrink-0 items-center gap-1.5 bg-[#2b5c3d] px-4 py-2.5 text-xs font-semibold text-ink ring-1 ring-white/10 active:bg-[#346e4a] disabled:opacity-50">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2.5" stroke-linecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {{ yukleniyorDosya ? 'Yükleniyor…' : 'Dosya Ekle' }}
          </button>
          <input ref="girdi" type="file" multiple class="hidden" @change="dosyaSecildi" />
        </header>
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

        <section class="space-y-2 px-4 pb-6 pt-4">
          <p v-if="yukleniyor" class="py-8 text-center text-sm text-ink-muted">Yükleniyor…</p>
          <p v-else-if="!dosyalar.length" class="py-8 text-center text-sm text-ink-muted">
            {{ adminMi || izinVar('kutuphane', 'olusturma')
              ? 'Kütüphanede dosya yok. "Dosya Ekle" ile ilk dosyayı yükleyin.'
              : 'Size açılmış bir dosya yok.' }}
          </p>

          <div v-for="d in dosyalar" :key="d._id" class="bg-surface-800 p-3 ring-1 ring-white/5">
            <div class="flex items-start gap-2">
              <span class="min-w-0 flex-1">
                <span class="block truncate text-xs font-semibold text-ink">{{ d.ad }}</span>
                <span class="mt-1 block truncate text-[11px] text-ink-muted">
                  {{ d.dosyaAdi }} • {{ boyutYaz(d.boyut) }}
                </span>
                <span v-if="adminMi" class="mt-0.5 block text-[11px] text-ink-muted/80">{{ izinOzeti(d) }}</span>
              </span>
              <button v-if="izinVar('kutuphane', 'silme') && !d.sistemKodu" type="button" @click="silinecek = d" aria-label="Dosyayı sil"
                class="grid h-7 w-7 shrink-0 place-items-center bg-surface-900 text-red-300/80 ring-1 ring-red-500/20">
                ✕
              </button>
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <button v-if="d.goruntule" type="button" @click="ac(d, false)"
                class="bg-surface-900 px-3 py-1.5 text-[11px] font-semibold text-ink ring-1 ring-white/10">
                Görüntüle
              </button>
              <button v-if="d.indir" type="button" @click="ac(d, true)"
                class="bg-surface-900 px-3 py-1.5 text-[11px] font-semibold text-ink ring-1 ring-white/10">
                İndir
              </button>
              <button v-if="adminMi" type="button" @click="izinAc(d)"
                class="bg-[#1c2a21] px-3 py-1.5 text-[11px] font-semibold text-[#6fcf97] ring-1 ring-white/10">
                İzinler
              </button>
            </div>
          </div>
        </section>
      </div>
    </ion-content>

    <!-- Dosya izinleri (Admin) -->
    <Teleport to="body">
      <div v-if="izinDosyasi" class="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
        @click.self="izinDosyasi = null">
        <div class="flex max-h-[85vh] w-full max-w-sm flex-col bg-[#101a14] p-4 ring-1 ring-white/10">
          <h2 class="text-sm font-bold text-ink">Dosya İzinleri</h2>
          <p class="mt-1 truncate text-[11px] text-ink-muted">{{ izinDosyasi.ad }}</p>
          <p class="mt-1 text-[11px] text-ink-muted/80">Admin her zaman tam erişime sahiptir.</p>

          <div class="mt-3 min-h-0 flex-1 space-y-1.5 overflow-y-auto">
            <p v-if="!kullanicilar.length" class="py-4 text-center text-xs text-ink-muted">İzin verilebilecek kullanıcı yok.</p>
            <div v-for="k in kullanicilar" :key="k._id"
              class="flex items-center gap-2 bg-surface-800 p-2 ring-1 ring-white/5">
              <span class="min-w-0 flex-1 truncate text-xs text-ink">{{ k.ad }} {{ k.soyad }}</span>
              <label class="flex shrink-0 items-center gap-1 text-[11px] text-ink-muted">
                <input v-model="izinSatirlari[k._id].goruntule" type="checkbox" /> Görüntüle
              </label>
              <label class="flex shrink-0 items-center gap-1 text-[11px] text-ink-muted">
                <input v-model="izinSatirlari[k._id].indir" type="checkbox" /> İndir
              </label>
            </div>
          </div>

          <p v-if="izinHata" class="mt-2 text-xs text-red-300">{{ izinHata }}</p>
          <div class="mt-4 flex gap-1.5">
            <button type="button" @click="izinDosyasi = null"
              class="flex-1 bg-surface-800 px-4 py-2.5 text-xs font-semibold text-ink-muted ring-1 ring-white/10">
              Vazgeç
            </button>
            <button type="button" :disabled="izinKaydediliyor" @click="izinKaydet"
              class="flex-1 bg-[#2b5c3d] px-4 py-2.5 text-xs font-semibold text-ink ring-1 ring-white/10 disabled:opacity-50">
              {{ izinKaydediliyor ? 'Kaydediliyor…' : 'Kaydet' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <SilmeOnayi :acik="silinecek != null" :siliniyor="siliniyor"
      :aciklama="silinecek ? silinecek.ad : ''"
      @vazgec="silinecek = null" @onayla="silOnayla" />
  </ion-page>
</template>
