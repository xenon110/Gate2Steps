import { Header } from '@/components/header';
import { SyllabusDisplay } from '@/components/syllabus-display';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <SyllabusDisplay />
      </main>
    </div>
  );
}
