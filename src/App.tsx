import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MainLayout } from '@/components/layout/MainLayout';
import { Dashboard } from '@/pages/Dashboard';
import { TopicPage } from '@/pages/TopicPage';
import { ProjectPage } from '@/pages/ProjectPage';
import { CareerToolsPage } from '@/pages/CareerToolsPage';
import { ComingSoon } from '@/pages/ComingSoon';

export default function App() {
  return (
    <TooltipProvider delay={200}>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="topic/:slug" element={<TopicPage />} />
            <Route path="project/:slug" element={<ProjectPage />} />
            <Route path="career-tools" element={<CareerToolsPage />} />
            <Route path="*" element={<ComingSoon title="Page not found" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
