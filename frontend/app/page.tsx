import { InputCards } from '@/components/InputCards';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="shell py-5">
        <div className="panel px-6 py-4">
          <h1 className="text-2xl font-bold text-accent-ink">SwiftNotes Reader</h1>
        </div>
      </header>
      <section className="shell pb-10">
        <InputCards />
      </section>
    </main>
  );
}
