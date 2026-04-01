import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import type { Meeting } from '@/types';

interface SidebarProps {
  meetings: Meeting[];
  isOpen: boolean;
  onToggle: () => void;
  onCreateMeeting?: (title: string) => void;
}

const navItems = [
  { to: '/', label: '대시보드', icon: '📊' },
  { to: '/action-items', label: '통합 뷰', icon: '✅' },
];

export function Sidebar({ meetings, isOpen, onToggle, onCreateMeeting }: SidebarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    const title = newTitle.trim();
    if (title && onCreateMeeting) {
      onCreateMeeting(title);
      setNewTitle('');
      setIsAdding(false);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-60 bg-[var(--color-sidebar)] border-r border-[var(--color-border)]
          flex flex-col transition-transform duration-200
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="px-5 py-5 text-lg font-bold text-white tracking-tight">
          <span className="text-[var(--color-primary)]">N</span>udge
        </div>

        {/* Navigation */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary-light)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[#1a1a1e] hover:text-[#ddd]'
                }`
              }
            >
              <span className="w-5 text-center">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Divider */}
        <div className="h-px bg-[var(--color-border)] my-3" />

        {/* Meetings */}
        <div className="px-3 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[11px] text-[var(--color-text-dim)] uppercase tracking-widest">
              미팅
            </span>
            <button
              onClick={() => setIsAdding(true)}
              className="w-5 h-5 flex items-center justify-center rounded text-[var(--color-text-dim)] hover:text-white hover:bg-[var(--color-primary)] transition-colors text-sm"
              title="새 미팅 추가"
            >
              +
            </button>
          </div>
          {isAdding && (
            <div className="px-3 pb-2">
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                  if (e.key === 'Escape') { setIsAdding(false); setNewTitle(''); }
                }}
                onBlur={() => { if (!newTitle.trim()) setIsAdding(false); }}
                placeholder="미팅 이름 입력..."
                className="w-full px-2.5 py-1.5 rounded-md text-sm bg-[#1a1a1e] border border-[var(--color-border)] text-white placeholder-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          )}
          {meetings.map((meeting) => (
            <NavLink
              key={meeting.id}
              to={`/meetings/${meeting.id}`}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary-light)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[#1a1a1e] hover:text-[#ddd]'
                }`
              }
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: meeting.color || '#666' }}
              />
              <span className="truncate">{meeting.title}</span>
            </NavLink>
          ))}
        </div>
      </aside>
    </>
  );
}
