import { NavLink } from 'react-router-dom';
import { getSession } from '@/lib/auth';
import { LayoutDashboard, Users, ClipboardList, ShieldAlert, PieChart, AlarmClock, FileWarning, Package, Settings, Boxes } from 'lucide-react';

const navItems = [
  { name: '儀表板', path: '/', icon: LayoutDashboard },
  { name: '領料單管理', path: '/requisitions', icon: ClipboardList },
  { name: '物料管制', path: '/controls', icon: ShieldAlert },
  { name: '物料庫存', path: '/materials', icon: Package },
  { name: '不良品管理', path: '/defective', icon: FileWarning },
  { name: '稽催作業', path: '/expediting', icon: AlarmClock },
  { name: '統計作業', path: '/statistics', icon: PieChart },
  { name: '人員管理', path: '/staff', icon: Users },
  { name: '系統設定', path: '/settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="clay-panel w-68 min-w-[260px] flex flex-col h-full overflow-hidden">
      <div className="px-5 pt-6 pb-4 flex items-center gap-3">
        <div className="clay-icon-bubble w-11 h-11 flex items-center justify-center bg-gradient-to-br from-[#f26946] to-[#dc4622] text-white shrink-0">
          <Boxes className="w-6 h-6 stroke-[2.3px]" aria-hidden="true" />
        </div>
        <div className="leading-tight">
          <div className="font-black text-xl tracking-tight text-primary">Material Hub</div>
          <div className="text-[11px] font-bold text-muted-foreground tracking-wider">領料單管理系統</div>
        </div>
      </div>

      <div className="mx-5 mb-2 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#dfd3c3] to-transparent" />

      <nav className="clay-scroll flex-1 px-4 py-2 space-y-2.5 overflow-y-auto">
        {navItems
          .filter(item => item.path !== '/settings' || getSession()?.role === 'admin' || getSession()?.canAccessSettings)
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-[15px] font-bold transition-all ${
                    isActive
                      ? 'clay-btn-primary text-white'
                      : 'rounded-[18px] text-[#5a4a3a] hover:clay-btn hover:text-foreground'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-white/25 text-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.45)]'
                          : 'bg-[#efe6d8] text-primary shadow-[inset_2px_2px_4px_rgba(164,142,116,0.22),inset_-2px_-2px_4px_rgba(255,255,255,0.9)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 stroke-[2.3px]" aria-hidden="true" />
                    </span>
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
      </nav>
    </aside>
  );
}
