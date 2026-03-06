import { Header } from "@/shared/components/Header";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-border/50 py-6 text-center text-sm text-text-muted">
        <p>© {new Date().getFullYear()} YTConvert. For personal use only.</p>
      </footer>
    </div>
  );
}
