<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useFileViewer } from '@/composables/useFileViewer';
import { usePdfCanvasViewer } from '@/composables/usePdfCanvasViewer';

// artidoksan1 ui-kit'teki FileViewerHost'un taşıması — WhatsApp tarzı tam
// ekran dosya görüntüleyici. App.vue'da BİR KEZ mount edilir; herhangi bir
// component useFileViewer().openFile(...) ile açar.
const { isOpen, file, closeFile } = useFileViewer();

const MIN_SCALE = 0.25;
const MAX_SCALE = 4;
const SCALE_STEP = 0.5;

// Kullanıcının +/-/sığdır ile kontrol ettiği çarpan (1 = taban sığdırma ölçeği).
const scale = ref(1);
const containerEl = ref<HTMLElement | null>(null);
const stageEl = ref<HTMLElement | null>(null);

// PDF için iki sığdırma modu: 'width' = genişliğe sığdır, 'height' = tüm sayfa ekranda.
const pdfFitMode = ref<'width' | 'height'>('width');

const canZoomIn = computed(() => scale.value < MAX_SCALE);
const canZoomOut = computed(() => scale.value > MIN_SCALE);

function zoomIn() {
  scale.value = Math.min(MAX_SCALE, scale.value + SCALE_STEP);
}

function zoomOut() {
  scale.value = Math.max(MIN_SCALE, scale.value - SCALE_STEP);
}

const canFit = computed(() => scale.value !== 1);

function fitToPage() {
  scale.value = 1;
}

const pdfFitToggleLabel = computed(() => (pdfFitMode.value === 'width' ? 'Sayfaya Sığdır' : 'Genişliğe Sığdır'));

async function togglePdfFit() {
  pdfFitMode.value = pdfFitMode.value === 'width' ? 'height' : 'width';
  scale.value = 1;
  await computePdfBaseScale();
  if (pdfDoc.value) await renderAllPdfPages();
}

const zoomPercent = computed(() => {
  const oran = file.value?.type === 'pdf' ? pdfBaseScale.value * scale.value : scale.value;
  return Math.round(oran * 100);
});

const downloadName = computed(() => {
  if (!file.value) return 'dosya';
  if (file.value.name) return file.value.name;
  const clean = file.value.url.split(/[?#]/)[0];
  try {
    return decodeURIComponent(clean.split('/').pop() || 'dosya');
  } catch {
    return clean.split('/').pop() || 'dosya';
  }
});

const pdfStageEl = ref<HTMLElement | null>(null);

const {
  pdfDoc,
  pdfPageCount,
  pdfLoading,
  pdfError,
  pdfBaseScale,
  setCanvasRef,
  computePdfBaseScale,
  renderAllPdfPages,
  loadPdf,
  teardownPdf,
} = usePdfCanvasViewer({ scale, fitMode: pdfFitMode, stageEl, pdfStageEl });

watch(
  () => (isOpen.value && file.value?.type === 'pdf' ? file.value.url : null),
  (url) => {
    teardownPdf();
    if (url) loadPdf(url);
  },
);

watch(scale, () => {
  if (file.value?.type === 'pdf') renderAllPdfPages();
});

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeFile();
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault();
    zoomIn();
  } else if (e.key === '-') {
    e.preventDefault();
    zoomOut();
  }
}

// ---- İki parmak yakınlaştırma (pinch) + tutup çekerek gezinme ----
// Resim/video: ölçek transform ile anlık uygulanır; büyütülmüş resim translate ile gezdirilir
// (transform taşma oluşturmadığından stage scroll'u resimde işe yaramaz).
// PDF: pinch sırasında ucuz bir CSS önizleme ölçeği uygulanır, parmaklar kalkınca gerçek
// ölçek işlenip sayfalar bir kez yeniden çizilir; tek parmak gezinme stage scroll'uyla doğaldır.
const imgOffset = ref({ x: 0, y: 0 });
const imgEl = ref<HTMLImageElement | null>(null);
const pdfIcEl = ref<HTMLElement | null>(null);
const pdfPinchPreview = ref(1);
// PDF önizleme ölçeğinin merkezi: pinch başladığı andaki parmak ortası (.file-viewer__pdf'e göre)
const pdfPinchOrigin = ref({ x: 0, y: 0 });
const etkilesimde = ref(false); // pinch/sürükleme sırasında transition kapatılır
let pinch: { startDist: number; startScale: number; oncekiF: { x: number; y: number } } | null = null;
let surukle: { sx: number; sy: number; sl: number; st: number; ox: number; oy: number; hareket: boolean } | null = null;

const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
const dokunusMesafesi = (t: TouchList) =>
  Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
const dokunusOrta = (t: TouchList) =>
  ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });

function stageTouchStart(e: TouchEvent) {
  if (e.touches.length === 2) {
    const orta = dokunusOrta(e.touches);
    pinch = { startDist: dokunusMesafesi(e.touches), startScale: scale.value, oncekiF: orta };
    if (file.value?.type === 'pdf' && pdfIcEl.value) {
      const r = pdfIcEl.value.getBoundingClientRect();
      pdfPinchOrigin.value = { x: orta.x - r.left, y: orta.y - r.top };
    }
    etkilesimde.value = true;
  } else if (e.touches.length === 1 && file.value?.type === 'image' && scale.value > 1) {
    surukle = {
      sx: e.touches[0].clientX, sy: e.touches[0].clientY, sl: 0, st: 0,
      ox: imgOffset.value.x, oy: imgOffset.value.y, hareket: false,
    };
    etkilesimde.value = true;
  }
}

function stageTouchMove(e: TouchEvent) {
  if (pinch && e.touches.length === 2) {
    e.preventDefault();
    const orta = dokunusOrta(e.touches);
    const hedef = clampScale(pinch.startScale * (dokunusMesafesi(e.touches) / pinch.startDist));
    if (file.value?.type === 'pdf') {
      // Önizleme ölçeği parmakların İLK ortası merkezli büyür; parmaklar birlikte
      // kayarsa içerik scroll ile taşınır — odak parmak altında kalır
      pdfPinchPreview.value = hedef / (scale.value || 1);
      if (stageEl.value) {
        stageEl.value.scrollLeft -= orta.x - pinch.oncekiF.x;
        stageEl.value.scrollTop -= orta.y - pinch.oncekiF.y;
      }
    } else if (file.value?.type === 'image' && imgEl.value) {
      // Odak (parmak ortası) sabit kalır: ölçek görüntü merkezine göre uygulandığından
      // odak-merkez farkı ölçek oranıyla telafi edilir; parmak ortası kayması da eklenir
      const r = imgEl.value.getBoundingClientRect();
      const cX = (r.left + r.right) / 2;
      const cY = (r.top + r.bottom) / 2;
      const eski = scale.value || 1;
      imgOffset.value = {
        x: imgOffset.value.x + (orta.x - pinch.oncekiF.x) + (1 - hedef / eski) * (orta.x - cX),
        y: imgOffset.value.y + (orta.y - pinch.oncekiF.y) + (1 - hedef / eski) * (orta.y - cY),
      };
      scale.value = hedef;
    } else {
      scale.value = hedef; // video: merkezden ölçek yeterli
    }
    pinch.oncekiF = orta;
  } else if (surukle && e.touches.length === 1) {
    e.preventDefault();
    surukle.hareket = true;
    imgOffset.value = {
      x: surukle.ox + (e.touches[0].clientX - surukle.sx),
      y: surukle.oy + (e.touches[0].clientY - surukle.sy),
    };
  }
}

function stageTouchEnd(e: TouchEvent) {
  if (pinch && e.touches.length < 2) {
    if (file.value?.type === 'pdf' && pdfPinchPreview.value !== 1) {
      const sahne = stageEl.value;
      const oran = pdfPinchPreview.value;
      scale.value = clampScale(scale.value * oran); // watcher sayfaları yeniden çizer
      pdfPinchPreview.value = 1;
      // Son parmak ortası (odak) ekranda SABİT kalır: içerik oranla büyüyünce
      // scroll, odağın altındaki nokta yerinde kalacak şekilde ayarlanır
      if (sahne && oran !== 1) {
        const sr = sahne.getBoundingClientRect();
        const fx = pinch.oncekiF.x - sr.left;
        const fy = pinch.oncekiF.y - sr.top;
        sahne.scrollLeft = (sahne.scrollLeft + fx) * oran - fx;
        sahne.scrollTop = (sahne.scrollTop + fy) * oran - fy;
      }
    }
    pinch = null;
  }
  if (e.touches.length === 0) {
    surukle = null;
    etkilesimde.value = false;
  }
}

// Fare ile tutup çekme: resimde translate, PDF/videoda stage scroll'u sürülür
function stagePointerDown(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  const sahne = stageEl.value;
  if (!sahne) return;
  surukle = {
    sx: e.clientX, sy: e.clientY, sl: sahne.scrollLeft, st: sahne.scrollTop,
    ox: imgOffset.value.x, oy: imgOffset.value.y, hareket: false,
  };
  etkilesimde.value = true;
  sahne.setPointerCapture(e.pointerId);
}

function stagePointerMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || !surukle) return;
  const dx = e.clientX - surukle.sx;
  const dy = e.clientY - surukle.sy;
  if (Math.abs(dx) + Math.abs(dy) > 4) surukle.hareket = true;
  if (file.value?.type === 'image' && scale.value > 1) {
    imgOffset.value = { x: surukle.ox + dx, y: surukle.oy + dy };
  } else if (stageEl.value) {
    stageEl.value.scrollLeft = surukle.sl - dx;
    stageEl.value.scrollTop = surukle.st - dy;
  }
}

function stagePointerUp(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  surukle = null;
  etkilesimde.value = false;
}

// Boş alana tıklayınca kapanma, sürükleme hareketiyle karışmasın: bırakmadan önce
// hareket olduysa takip eden click yoksayılır
let sonSuruklemeHareketliydi = false;
function stageClick(e: MouseEvent) {
  if (e.target !== stageEl.value) return;
  if (sonSuruklemeHareketliydi) { sonSuruklemeHareketliydi = false; return; }
  closeFile();
}

function stagePointerUpWrapped(e: PointerEvent) {
  sonSuruklemeHareketliydi = !!surukle?.hareket;
  stagePointerUp(e);
}

// Ölçek sığdırmaya dönünce resim kaydırması sıfırlanır
watch(scale, (s) => {
  if (s <= 1) imgOffset.value = { x: 0, y: 0 };
});

watch(isOpen, async (open) => {
  if (open) {
    scale.value = 1;
    pdfFitMode.value = 'width';
    imgOffset.value = { x: 0, y: 0 };
    pdfPinchPreview.value = 1;
    pinch = null;
    surukle = null;
    document.body.style.overflow = 'hidden';
    await nextTick();
    containerEl.value?.focus();
  } else {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen && file"
      ref="containerEl"
      class="file-viewer"
      role="dialog"
      aria-modal="true"
      aria-label="Dosya görüntüleyici"
      tabindex="-1"
      @keydown="onKeydown"
    >
      <div class="file-viewer__toolbar">
        <span class="file-viewer__name">{{ downloadName }}</span>
        <div class="file-viewer__actions">
          <button type="button" class="file-viewer__btn" aria-label="Uzaklaştır" :disabled="!canZoomOut" @click="zoomOut">
            −
          </button>
          <span class="file-viewer__zoom-label">{{ zoomPercent }}%</span>
          <button type="button" class="file-viewer__btn" aria-label="Yakınlaştır" :disabled="!canZoomIn" @click="zoomIn">
            +
          </button>
          <button
            v-if="file.type === 'pdf'"
            type="button"
            class="file-viewer__btn"
            :aria-label="pdfFitToggleLabel"
            :title="pdfFitToggleLabel"
            @click="togglePdfFit"
          >
            ⛶
          </button>
          <button v-else type="button" class="file-viewer__btn" aria-label="Sayfaya sığdır" :disabled="!canFit" @click="fitToPage">
            ⛶
          </button>
          <a
            class="file-viewer__btn"
            :href="file.downloadUrl ?? file.url"
            :download="downloadName"
            aria-label="İndir"
            target="_blank"
            rel="noopener"
          >
            <!-- Unicode ok (⭳) Android fontlarında yok — SVG ikon kullanılır -->
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v12" />
              <path d="m8 11 4 4 4-4" />
              <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
          </a>
          <button type="button" class="file-viewer__btn" aria-label="Kapat" @click="closeFile">✕</button>
        </div>
      </div>

      <div ref="stageEl" class="file-viewer__stage" @click="stageClick"
        @touchstart="stageTouchStart" @touchmove="stageTouchMove"
        @touchend="stageTouchEnd" @touchcancel="stageTouchEnd"
        @pointerdown="stagePointerDown" @pointermove="stagePointerMove"
        @pointerup="stagePointerUpWrapped" @pointercancel="stagePointerUp">
        <img
          v-if="file.type === 'image'"
          ref="imgEl"
          :src="file.url"
          :alt="downloadName"
          class="file-viewer__media file-viewer__media--image"
          :style="{
            transform: `translate(${imgOffset.x}px, ${imgOffset.y}px) scale(${scale})`,
            transition: etkilesimde ? 'none' : 'transform 0.15s ease',
          }"
          draggable="false"
        />
        <video
          v-else-if="file.type === 'video'"
          :src="file.url"
          class="file-viewer__media file-viewer__media--video"
          :style="{ transform: `scale(${scale})` }"
          controls
          autoplay
        />
        <div v-else ref="pdfStageEl" class="file-viewer__pdf-wrap">
          <p v-if="pdfLoading" class="file-viewer__status">Yükleniyor...</p>
          <div v-else-if="pdfError" class="file-viewer__status">
            {{ pdfError }}
            <a :href="file.downloadUrl ?? file.url" target="_blank" rel="noopener" class="file-viewer__status-link">İndirmeyi dene</a>
          </div>
          <div v-else ref="pdfIcEl" class="file-viewer__pdf"
            :style="pdfPinchPreview !== 1
              ? { transform: `scale(${pdfPinchPreview})`, transformOrigin: `${pdfPinchOrigin.x}px ${pdfPinchOrigin.y}px` }
              : undefined">
            <canvas
              v-for="i in pdfPageCount"
              :key="i"
              class="file-viewer__pdf-page"
              :ref="(el) => setCanvasRef(i, el as Element | null)"
            />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* artidoksan1'den taşınan, kendi içinde kapalı overlay stilleri. */
.file-viewer {
  position: fixed;
  inset: 0;
  z-index: 20000000;
  display: flex;
  flex-direction: column;
  background: #000;
  outline: none;
}

.file-viewer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: 0 0 auto;
  padding: 10px 16px;
  padding-top: calc(10px + env(safe-area-inset-top));
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
}

.file-viewer__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  opacity: 0.85;
}

.file-viewer__actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
}

.file-viewer__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: #fff;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.file-viewer__btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

.file-viewer__btn:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.8);
  outline-offset: 2px;
}

.file-viewer__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.file-viewer__zoom-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 36px;
  padding: 0 4px;
  color: #fff;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
  user-select: none;
}

.file-viewer__stage {
  flex: 1 1 auto;
  overflow: auto;
  padding: 16px;
  /* İçerik taşarsa scroll üstten başlasın, taşmazsa ortalansın. */
  display: flex;
  align-items: center;
  justify-content: center;
  align-items: safe center;
  justify-content: safe center;
  /* Tek parmak doğal kaydırma kalır; iki parmak pinch'i tarayıcı yerine biz işleriz */
  touch-action: pan-x pan-y;
  cursor: grab;
}

.file-viewer__stage:active {
  cursor: grabbing;
}

.file-viewer__media {
  display: block;
  margin: 0 auto;
  transition: transform 0.15s ease;
  user-select: none;
  -webkit-user-drag: none;
}

.file-viewer__media--image,
.file-viewer__media--video {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.file-viewer__status {
  color: #fff;
  text-align: center;
  margin-top: 40px;
  opacity: 0.8;
}

.file-viewer__status-link {
  color: #fff;
  text-decoration: underline;
  margin-left: 6px;
}

.file-viewer__pdf-wrap {
  /* Sayfa sahneden genişse sarmal, içerik genişliğine büyür: sol kenar da
  kaydırılarak erişilebilir kalır (salt ortalama sol taşmayı kırpıyordu) */
  width: max-content;
  min-width: 100%;
  min-height: 100%;
}

.file-viewer__pdf {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.file-viewer__pdf-page {
  display: block;
  background: #fff;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
}
</style>
