import './globals.css';
import RegisterSW from '../components/RegisterSW';
export const metadata = { title: 'KKN 39 Tepus – Kelompok B', description: 'Dashboard proker, jadwal, progres, dan absensi KKN', manifest: '/manifest.json', icons: { icon: '/icon.svg' } };
export const viewport = { themeColor: '#191919' };
export default function RootLayout({ children }) {
  return (<html lang="id"><body>{children}<RegisterSW /></body></html>);
}
