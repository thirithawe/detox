import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { ToastBanner } from '../components/common/ToastBanner';

export function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7EF]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastBanner />
    </div>
  );
}
