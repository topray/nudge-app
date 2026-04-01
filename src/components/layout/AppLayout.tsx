import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAppStore } from '@/stores/useAppStore';
import type { Meeting } from '@/types';

interface AppLayoutProps {
  meetings: Meeting[];
  onCreateMeeting?: (title: string) => void;
}

export function AppLayout({ meetings, onCreateMeeting }: AppLayoutProps) {
  const { sidebarOpen, toggleSidebar } = useAppStore();

  return (
    <div className="flex min-h-screen bg-[var(--color-bg)]">
      <Sidebar
        meetings={meetings}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        onCreateMeeting={onCreateMeeting}
      />

      <main className="flex-1 overflow-y-auto">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center px-4 py-3 border-b border-[var(--color-border)]">
          <button
            onClick={toggleSidebar}
            className="text-[var(--color-text-muted)] hover:text-white"
          >
            ☰
          </button>
          <span className="ml-3 text-sm font-bold text-white">
            <span className="text-[var(--color-primary)]">N</span>udge
          </span>
        </div>

        <div className="p-8 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
