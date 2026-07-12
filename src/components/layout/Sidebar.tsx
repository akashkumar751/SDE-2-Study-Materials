import { NavLink } from 'react-router-dom';
import { LayoutDashboard, GraduationCap, FileSearch } from 'lucide-react';
import { SECTIONS } from '@/data/sections';
import { getIcon } from '@/lib/icons';
import { isSlugAvailable } from '@/lib/availability';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <GraduationCap className="h-5 w-5 text-primary" />
        <span className="font-semibold tracking-tight">SDE-2 Prep</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <nav className="flex flex-col gap-1 p-3">
          <NavLink
            to="/"
            onClick={onNavigate}
            end
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )
            }
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>

          <NavLink
            to="/career-tools"
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )
            }
          >
            <FileSearch className="h-4 w-4" />
            Career Tools
          </NavLink>

          {SECTIONS.map((section) => {
            const Icon = getIcon(section.icon);
            return (
              <div key={section.slug} className="mt-3">
                <div className="flex items-center gap-2 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/50">
                  <Icon className="h-3.5 w-3.5" />
                  {section.label}
                </div>
                <div className="flex flex-col gap-0.5">
                  {section.topics.map((topic) => (
                    <NavLink
                      key={topic.slug}
                      to={
                        section.slug === 'projects'
                          ? `/project/${topic.slug}`
                          : `/topic/${topic.slug}`
                      }
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm transition-colors',
                          isActive
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        )
                      }
                    >
                      <span className="truncate">{topic.title}</span>
                      {!isSlugAvailable(topic.slug) && (
                        <Badge variant="outline" className="shrink-0 text-[10px] px-1.5 py-0 opacity-60">
                          soon
                        </Badge>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
