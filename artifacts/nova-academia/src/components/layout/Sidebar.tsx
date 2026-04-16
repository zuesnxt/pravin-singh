import { Link, useLocation } from "wouter";
import { GraduationCap, LayoutDashboard, Users, BookOpen, Brain, Settings, Bell, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "OVERVIEW",
    items: [
      { href: "/", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/students", icon: Users, label: "Students" },
    ],
  },
  {
    label: "LEARNING",
    items: [
      { href: "/courses", icon: BookOpen, label: "Courses" },
      { href: "/concepts", icon: Brain, label: "Concept Explorer" },
    ],
  },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col h-screen border-r border-sidebar-border overflow-y-auto">
      {/* Logo */}
      <div className="p-6">
        <Link href="/" className="flex flex-col gap-2 group">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground group-hover:bg-primary/90 transition-colors">
              <GraduationCap size={20} />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight">Nova Academia</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-sidebar-foreground/60 font-semibold ml-11">
            AI Education Platform
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-2 space-y-8">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <h3 className="px-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-3">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between px-2 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} className={cn(isActive ? "text-primary-foreground" : "text-sidebar-foreground/50")} />
                      {item.label}
                    </div>
                    {isActive && <ChevronRight size={16} className="text-primary-foreground/70" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Quick Action */}
      <div className="px-4 py-4">
        <Link href="/concepts">
          <div className="p-4 rounded-lg bg-sidebar-accent hover:bg-sidebar-accent/80 transition-colors cursor-pointer border border-sidebar-border group">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded bg-primary/20 text-primary">
                <Brain size={18} />
              </div>
              <span className="font-semibold text-sm group-hover:text-primary transition-colors">Concept Explorer</span>
            </div>
            <p className="text-xs text-sidebar-foreground/60 leading-relaxed">
              AI-powered deep dives into complex academic topics.
            </p>
          </div>
        </Link>
      </div>

      {/* User */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-primary-foreground font-bold shadow-sm">
            DR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Dr. Rania Hassan</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">Platform Administrator</p>
          </div>
          <button className="p-2 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent rounded-md transition-colors">
            <Settings size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}