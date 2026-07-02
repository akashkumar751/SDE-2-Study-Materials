import {
  Coffee,
  Leaf,
  Network,
  Database,
  Cloud,
  Shapes,
  Boxes,
  Code2,
  Binary,
  Activity,
  Sparkles,
  FolderGit2,
  Users,
  Building2,
  Mic,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  Coffee,
  Leaf,
  Network,
  Database,
  Cloud,
  Shapes,
  Boxes,
  Code2,
  Binary,
  Activity,
  Sparkles,
  FolderGit2,
  Users,
  Building2,
  Mic,
  RotateCcw,
};

export function getIcon(name?: string): LucideIcon {
  return (name && ICON_MAP[name]) || Boxes;
}
