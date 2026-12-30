import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import TabsPage from '../views/TabsPage.vue'
import { AUTH_ZORUNLU, hazirSozu, setGirisHedefi, useAuth } from '@/composables/useAuth';

const routes: Array<RouteRecordRaw> = [
  // Giriş, hesap doğrulama ve şifre sıfırlama (oturum gerektirmez)
  { path: '/giris', component: () => import('@/views/GirisPage.vue'), meta: { acik: true } },
  { path: '/dogrula', component: () => import('@/views/SifreBelirlePage.vue'), meta: { acik: true, mod: 'dogrula' } },
  { path: '/sifre-sifirla', component: () => import('@/views/SifreBelirlePage.vue'), meta: { acik: true, mod: 'sifirla' } },
  // Tam sayfa formlar — sekme düzeninin dışında, alt menü görünmez
  {
    path: '/firma/yeni',
    component: () => import('@/views/FirmaFormPage.vue')
  },
  {
    path: '/firma/:id/duzenle',
    component: () => import('@/views/FirmaFormPage.vue')
  },
  {
    path: '/ayarlar/onayli-kurumlar/yeni',
    component: () => import('@/views/OnayliKurumFormPage.vue')
  },
  {
    path: '/ayarlar/onayli-kurumlar/:id/duzenle',
    component: () => import('@/views/OnayliKurumFormPage.vue')
  },
  {
    // Yeni asansör: önce ÖN BİLGİ formu doldurulur, kaydedince detaya geçilir
    path: '/asansor/yeni',
    component: () => import('@/views/AsansorOnBilgiPage.vue')
  },
  {
    path: '/asansor/:id/on-bilgi',
    component: () => import('@/views/AsansorOnBilgiPage.vue')
  },
  {
    // Detay: buton grubu (şema modalları) + bölüm özetleri
    path: '/asansor/:id',
    component: () => import('@/views/AsansorDetayPage.vue')
  },
  {
    // Tam form: tüm teknik alanların akordeon formu (detaydan "Tam Form" ile)
    path: '/asansor/:id/duzenle',
    component: () => import('@/views/AsansorFormPage.vue')
  },
  {
    path: '/ayarlar/guvenlik-aksamlari/yeni',
    component: () => import('@/views/CeBelgesiFormPage.vue')
  },
  {
    path: '/ayarlar/guvenlik-aksamlari/:id/duzenle',
    component: () => import('@/views/CeBelgesiFormPage.vue')
  },
  {
    // Denetim detayı (Modul G): ek proje + tarih girişleri
    path: '/denetim/:id',
    component: () => import('@/views/DenetimDetayPage.vue')
  },
  {
    // Tescil detayı: Modul G ile aynı içerik + CE belge seçimi
    path: '/tescil/:id',
    component: () => import('@/views/TescilDetayPage.vue')
  },
  {
    path: '/ayarlar/smm-firmalari/yeni',
    component: () => import('@/views/SmmFirmaFormPage.vue')
  },
  {
    path: '/ayarlar/smm-firmalari/:id/duzenle',
    component: () => import('@/views/SmmFirmaFormPage.vue')
  },
  {
    path: '/ayarlar/danismanlar/yeni',
    component: () => import('@/views/DanismanFormPage.vue')
  },
  {
    path: '/ayarlar/danismanlar/:id/duzenle',
    component: () => import('@/views/DanismanFormPage.vue')
  },
  {
    path: '/ayarlar/kullanicilar/yeni',
    component: () => import('@/views/KullaniciFormPage.vue')
  },
  {
    path: '/ayarlar/kullanicilar/:id/duzenle',
    component: () => import('@/views/KullaniciFormPage.vue')
  },
  {
    path: '/ayarlar/denetciler/yeni',
    component: () => import('@/views/DenetciFormPage.vue')
  },
  {
    path: '/ayarlar/denetciler/:id/duzenle',
    component: () => import('@/views/DenetciFormPage.vue')
  },
  {
    path: '/',
    component: TabsPage,
    children: [
      {
        path: '',
        redirect: '/anasayfa'
      },
      {
        path: 'anasayfa',
        component: () => import('@/views/AnasayfaPage.vue')
      },
      {
        path: 'asansor',
        component: () => import('@/views/AsansorPage.vue')
      },
      {
        path: 'guv-aksam',
        component: () => import('@/views/GuvenlikAksamiPage.vue')
      },
      {
        path: 'rapor',
        component: () => import('@/views/RaporPage.vue')
      },
      {
        path: 'denetim',
        component: () => import('@/views/DenetimPage.vue')
      },
      {
        path: 'tescil',
        component: () => import('@/views/TescilPage.vue')
      },
      {
        path: 'firma',
        component: () => import('@/views/FirmaPage.vue')
      },
      {
        path: 'ayarlar',
        component: () => import('@/views/AyarlarPage.vue')
      },
      {
        path: 'ayarlar/onayli-kurumlar',
        component: () => import('@/views/OnayliKurumlarPage.vue')
      },
      {
        path: 'ayarlar/danismanlar',
        component: () => import('@/views/DanismanlarPage.vue')
      },
      {
        path: 'ayarlar/kullanicilar',
        component: () => import('@/views/KullanicilarPage.vue')
      },
      {
        path: 'ayarlar/denetciler',
        component: () => import('@/views/DenetcilerPage.vue')
      },
      {
        // CE belge kataloğu içeriği Güvenlik Aksamlar'a taşındı (kullanıcı
        // isteği) — CE Belgeleri şimdilik boş placeholder.
        path: 'ayarlar/ce-belgeleri',
        component: () => import('@/views/AyarAltSayfasi.vue'),
        meta: { baslik: 'CE Belgeleri' }
      },
      {
        path: 'ayarlar/guvenlik-aksamlari',
        component: () => import('@/views/CeBelgeleriPage.vue')
      },
      {
        path: 'ayarlar/smm-firmalari',
        component: () => import('@/views/SmmFirmalariPage.vue')
      },
      {
        path: 'ayarlar/kutuphane',
        component: () => import('@/views/KutuphanePage.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Yol → modül eşlemesi: sayfaya girmek için okuma, /yeni için ekleme, /duzenle için düzenleme izni gerekir
// (sunucu zaten engeller; bu yalnız kullanıcıyı yetkisiz sayfada tutmamak içindir)
const ROTA_MODULLERI: Array<[RegExp, string]> = [
  [/^\/(firma)(\/|$)/, 'firmalar'],
  [/^\/(asansor)(\/|$)/, 'asansorler'],
  [/^\/(denetim)(\/|$)/, 'denetimler'],
  [/^\/(tescil)(\/|$)/, 'tesciller'],
  [/^\/rapor(\/|$)/, 'rapor'],
  [/^\/ayarlar\/onayli-kurumlar(\/|$)/, 'onayli-kurumlar'],
  [/^\/ayarlar\/denetciler(\/|$)/, 'denetciler'],
  [/^\/ayarlar\/danismanlar(\/|$)/, 'danismanlar'],
  [/^\/ayarlar\/smm-firmalari(\/|$)/, 'smm-firmalari'],
  [/^\/ayarlar\/(guvenlik-aksamlari|ce-belgeleri)(\/|$)/, 'guvenlik-aksamlari'],
];
function rotaIzniVar(yol: string): boolean {
  const { izinVar, adminMi } = useAuth();
  if (/^\/ayarlar\/kullanicilar(\/|$)/.test(yol)) return adminMi.value; // kullanıcı yönetimi yalnız Admin
  const eslesen = ROTA_MODULLERI.find(([re]) => re.test(yol));
  if (!eslesen) return true;
  const eylem = /\/yeni$/.test(yol) ? 'olusturma' : /\/duzenle$/.test(yol) ? 'duzenleme' : 'okuma';
  return izinVar(eslesen[1], eylem);
}

// Rota koruması: giriş zorunluyken oturumsuz kullanıcı giriş sayfasına yönlendirilir
router.beforeEach(async (to) => {
  if (!AUTH_ZORUNLU) return true;
  await hazirSozu; // oturum geri yüklemesi bitsin
  const { girisliMi } = useAuth();
  if (!to.meta.acik && !girisliMi.value) {
    setGirisHedefi(to.fullPath); // adres çubuğunda sorgu (?hedef=) olmasın
    return '/giris';
  }
  if (to.path === '/giris' && girisliMi.value) return '/';
  if (!to.meta.acik && !rotaIzniVar(to.path)) return '/anasayfa';
  return true;
});

export default router
