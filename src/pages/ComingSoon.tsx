import { Link } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-6 py-24 text-center">
      <div className="rounded-full bg-muted p-4">
        <Construction className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">
        This topic is on the roadmap but hasn't been written yet. Content is being added
        incrementally, section by section.
      </p>
      <Button variant="outline" render={<Link to="/" />}>
        Back to Dashboard
      </Button>
    </div>
  );
}
