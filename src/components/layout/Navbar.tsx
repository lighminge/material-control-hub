import { User, LogOut, Boxes } from 'lucide-react';
import { getSession, logout } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { CalendarModal } from '@/components/CalendarModal';
import { getTaiwanDateInfo } from '@/utils/taiwanFestivals';
import type { TaiwanDateInfo } from '@/utils/taiwanFestivals';

export function Navbar() {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [dateInfo, setDateInfo] = useState<TaiwanDateInfo | null>(null);

  useEffect(() => {
    setDateInfo(getTaiwanDateInfo(new Date()));
  }, []);

  return (
    <>
      <header className="clay-panel min-h-[76px] py-2.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="clay-icon-bubble w-9 h-9 flex items-center justify-center bg-gradient-to-br from-[#f26946] to-[#dc4622] text-white">
            <Boxes className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-black text-xl text-primary">Material Hub</span>
        </div>
        <div className="hidden lg:block" />
        <div className="flex items-center gap-4">
          {dateInfo && (
            <button
              type="button"
              onClick={() => setIsCalendarOpen(true)}
              className="clay-btn flex flex-col items-center w-[114px] overflow-hidden relative cursor-pointer p-0 shrink-0 rounded-[20px]"
              title="行事曆設定"
            >
              <div className="bg-gradient-to-r from-[#f26946] to-[#dc4622] text-white w-full text-center py-1 font-bold text-xs shadow-[inset_0_2px_4px_rgba(255,220,205,0.45)]">
                {dateInfo.dateStr.split('-')[0]} 年 {dateInfo.dateStr.split('-')[1]} 月
              </div>

              <div className="text-3xl font-black text-foreground mt-1 mb-0 leading-none tracking-tighter">
                {dateInfo.dateStr.split('-')[2]}
              </div>

              <div className="text-[11px] font-bold text-muted-foreground mb-1 mt-0.5">
                {dateInfo.weekStr}
              </div>

              {dateInfo.festivals.length > 0 && (
                <div className="w-full bg-amber-100/90 text-amber-800 font-bold text-[10px] text-center py-0.5 border-t border-amber-200/70 truncate px-1.5">
                  {dateInfo.festivals.join('、')}
                </div>
              )}
            </button>
          )}
          <div className="clay-well flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-foreground">
            <span className="clay-icon-bubble w-7 h-7 rounded-full flex items-center justify-center bg-gradient-to-br from-[#60a5fa] to-[#3b82f6] text-white">
              <User className="w-4 h-4 stroke-[2.5px]" aria-hidden="true" />
            </span>
            <span>{getSession()?.name || getSession()?.username}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5 h-10 px-4"
            onClick={async () => { await logout(); window.location.reload(); }}
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            登出
          </Button>
        </div>
      </header>
      <CalendarModal isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} />
    </>
  );
}
