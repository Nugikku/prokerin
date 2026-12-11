import './globals.css';
import RegisterSW from '../components/RegisterSW';
export const metadata = { title: 'Prokerin – Penjadwalan & Relasi Proker Organisasi', description: 'Platform penjadwalan otomatis, relasi kategori, dan pemantauan program kerja untuk ormawa dan organisasi.', manifest: '/manifest.json', icons: { icon: '/icon.svg' } };
export const viewport = { themeColor: '#191919' };
export default function RootLayout({ children }) {
  return (<html lang="id"><body>{children}<RegisterSW /></body></html>);
}
