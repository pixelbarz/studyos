import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileNav } from '../components/layout/MobileNav';
import { Header } from '../components/layout/Header';

export function MainLayout() {
  return (
    <div className="flex min-h-screen w-full bg-slate-950 text-slate-200 overflow-x-hidden">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col min-w-0">
        <Header />
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-[1440px] flex-1 min-w-0 px-4 pb-24 pt-6 sm:px-6 md:px-8 md:pb-10 lg:px-10 lg:pt-8">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
