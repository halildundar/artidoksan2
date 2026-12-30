<script setup lang="ts">
// Risk analizi yapılmış satırın altında ilgili talimat PDF'sinin görüntüle/indir bağlantıları.
// Görünürlük ve indirilebilirlik Kütüphane'deki dosya izinleriyle Admin tarafından verilir/alınır.
import { ref } from 'vue';
import { getKutuphaneUrl, type KutuphaneDosyasi } from '@/services/kutuphaneService';

const props = defineProps<{ dosya?: KutuphaneDosyasi }>();
const hata = ref('');

async function ac(indir: boolean) {
  if (!props.dosya) return;
  hata.value = '';
  try {
    window.open(await getKutuphaneUrl(props.dosya._id, indir), '_blank');
  } catch (e) {
    hata.value = e instanceof Error ? e.message : 'Talimat açılamadı';
  }
}
</script>

<template>
  <div v-if="dosya && (dosya.goruntule || dosya.indir)"
    class="mt-1.5 flex flex-wrap items-center gap-1.5 bg-surface-800 px-3 py-2 ring-1 ring-white/5">
    <span class="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{{ dosya.ad }}</span>
    <button v-if="dosya.goruntule" type="button" @click="ac(false)"
      class="shrink-0 bg-surface-900 px-2.5 py-1.5 text-[11px] font-semibold text-ink ring-1 ring-white/10">Görüntüle</button>
    <button v-if="dosya.indir" type="button" @click="ac(true)"
      class="shrink-0 bg-surface-900 px-2.5 py-1.5 text-[11px] font-semibold text-ink ring-1 ring-white/10">İndir</button>
    <span v-if="hata" class="basis-full text-[11px] text-red-300">{{ hata }}</span>
  </div>
</template>
