import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { findNavTopic } from '@/data/sections';
import { getProject } from '@/data/projectRegistry';

export function Breadcrumbs() {
  const location = useLocation();
  const params = useParams();

  const crumbs: { label: string; to?: string }[] = [{ label: 'Dashboard', to: '/' }];

  if (location.pathname.startsWith('/topic/') && params.slug) {
    const found = findNavTopic(params.slug);
    if (found) {
      crumbs.push({ label: found.section.label });
      crumbs.push({ label: found.title });
    }
  } else if (location.pathname.startsWith('/project/') && params.slug) {
    const project = getProject(params.slug);
    crumbs.push({ label: 'Project Deep Dives' });
    crumbs.push({ label: project?.title ?? params.slug });
  } else if (location.pathname === '/search') {
    crumbs.push({ label: 'Search' });
  }

  if (crumbs.length === 1) return null;

  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground overflow-hidden">
      <Home className="h-3.5 w-3.5 shrink-0" />
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1.5 min-w-0">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          {crumb.to ? (
            <Link to={crumb.to} className="hover:text-foreground transition-colors shrink-0">
              {crumb.label}
            </Link>
          ) : (
            <span
              className={i === crumbs.length - 1 ? 'text-foreground font-medium truncate' : 'truncate'}
            >
              {crumb.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
