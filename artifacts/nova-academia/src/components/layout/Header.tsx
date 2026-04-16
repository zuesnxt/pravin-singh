import { Bell, Settings } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 border-b bg-background flex items-center justify-between px-8 shrink-0">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">
          AI Education Platform • SDG 4 · Quality Education
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-100">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          Live · All systems normal
        </div>

        <div className="flex items-center gap-4 text-muted-foreground">
          <button className="relative p-2 hover:bg-muted rounded-full transition-colors">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent border-2 border-background"></span>
          </button>
          <button className="p-2 hover:bg-muted rounded-full transition-colors">
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}