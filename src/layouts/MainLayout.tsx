import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileNav } from '../components/layout/MobileNav';
import { Header } from '../components/layout/Header';

export function MainLayout() {
  return (
    <div className="flex min-h-screen w-full bg-slate-950 text-slate-200 overflow-x-hidden">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 px-3 pb-24 pt-4 sm:px-4 sm:pt-5 md:px-6 md:pb-8 min-w-0">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
