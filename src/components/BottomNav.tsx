import { NavLink } from 'react-router-dom';
import { LayoutGrid, Camera, Map, Bell, User } from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { to: '/', icon: LayoutGrid, label: 'HOME' },
  { to: '/pollution', icon: Map, label: 'MAP' },
  { to: '/trashlens', icon: Camera, label: 'SCAN', isAction: true },
  { to: '/crisis', icon: Bell, label: 'ALERTS' },
  { to: '/profile', icon: User, label: 'PROFILE' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[2000] bg-white border-t border-slate-100 px-4 py-3 pb-8 flex justify-between items-end shadow-[0_-10px_30px_rgba(0,0,0,0.03)]">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center gap-1.5 transition-all duration-300 min-w-[64px]",
              item.isAction ? "relative -top-6" : "",
              isActive && !item.isAction ? "text-emerald-500 scale-105" : "text-slate-300 hover:text-slate-600"
            )
          }
        >
          {({ isActive }) => (
            item.isAction ? (
              <div className="bg-slate-900 p-5 rounded-full border-[6px] border-white shadow-2xl text-white hover:bg-black transition-all active:scale-95 ring-1 ring-slate-100">
                <item.icon size={28} strokeWidth={2.5} />
              </div>
            ) : (
              <>
                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className={cn(
                  "text-[9px] font-black tracking-widest transition-colors",
                  isActive ? "text-emerald-500" : "text-slate-400"
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="w-6 h-1 bg-emerald-500 rounded-full mt-0.5" />
                )}
              </>
            )
          )}
        </NavLink>
      ))}
    </nav>
  );
}


