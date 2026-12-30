import { ApiError, request } from './api';
import { authBasliklari } from './authDepo';

const BASE_URL = import.meta.env.VITE_API_URL as string;

export interface KutuphaneIzni {
  kullaniciId: string;
  goruntule: boolean;
  indir: boolean;
}

export interface KutuphaneDosyasi {
  _id: string;
  ad: string;
  dosyaAdi: string;
  mimeType: string;
  boyut: number;
  // Sistem dosyası kodu (ör. risk-talimati-dip); bu dosyalar silinemez
  sistemKodu?: string;
  createdAt: string;
  // Giriş yapan kullanıcının bu dosya üzerindeki hakları
  goruntule: boolean;
  indir: boolean;
  // Kullanıcı bazlı izinler: yalnız Admin'e gelir
  izinler?: KutuphaneIzni[];
}

export function getKutuphane(): Promise<KutuphaneDosyasi[]> {
  return request<KutuphaneDosyasi[]>('/kutuphane');
}

// Multipart olduğu için JSON tabanlı request() sarmalayıcısını kullanmaz.
export async function yukleKutuphane(file: File, ad: string): Promise<KutuphaneDosyasi> {
  const fd = new FormData();
  fd.append('ad', ad);
  fd.append('dosya', file);
  const res = await fetch(`${BASE_URL}/kutuphane`, { method: 'POST', body: fd, headers: authBasliklari() });
  if (!res.ok) {
    let message = `Yükleme başarısız (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      /* gövde JSON değilse varsayılan mesaj kalır */
    }
    throw new ApiError(message, res.status);
  }
  return res.json() as Promise<KutuphaneDosyasi>;
}

export function kaydetKutuphaneIzinleri(id: string, izinler: KutuphaneIzni[]): Promise<KutuphaneDosyasi> {
  return request<KutuphaneDosyasi>(`/kutuphane/${id}/izinler`, { method: 'PUT', body: JSON.stringify({ izinler }) });
}

export async function getKutuphaneUrl(id: string, indir = false): Promise<string> {
  const { url } = await request<{ url: string }>(`/kutuphane/${id}/url${indir ? '?indir=1' : ''}`);
  return url;
}

export function deleteKutuphane(id: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/kutuphane/${id}`, { method: 'DELETE' });
}
