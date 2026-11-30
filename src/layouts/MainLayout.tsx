import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';

export default function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <div className="hidden lg:flex py-4 pl-5 pr-2">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden bg-transparent">
        <div className="px-6 pt-4 pb-2">
          <Navbar />
        </div>
        <main className="clay-scroll flex-1 overflow-y-auto px-6 pb-8 pt-2">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
