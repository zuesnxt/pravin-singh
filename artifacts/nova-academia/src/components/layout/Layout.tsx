import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-background">
          <div className="max-w-7xl mx-auto p-8 space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}