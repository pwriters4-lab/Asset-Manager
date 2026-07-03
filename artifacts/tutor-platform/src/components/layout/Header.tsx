import { User } from "@workspace/api-client-react";
import { MonitorPlay, LogOut, GraduationCap, BookOpen, ShieldCheck } from "lucide-react";

const ROLE_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  student: {
    label: "Student",
    icon: <GraduationCap className="w-3.5 h-3.5" />,
    color: "bg-rose-100 text-rose-700",
  },
  teacher: {
    label: "Teacher",
    icon: <BookOpen className="w-3.5 h-3.5" />,
    color: "bg-red-100 text-red-700",
  },
  admin: {
    label: "Admin",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
    color: "bg-primary/10 text-primary",
  },
};

export function Header({ user, onLogout }: { user: User; onLogout: () => void }) {
  const roleMeta = ROLE_META[user.role] ?? { label: user.role, icon: null, color: "bg-muted text-muted-foreground" };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/90 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm flex-shrink-0">
            <MonitorPlay className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-extrabold text-base tracking-tight text-foreground">TUTOR</span>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider hidden sm:inline border-l border-border pl-2">
              {user.school_subheading}
            </span>
          </div>
        </div>

        {/* Right side: user badge + logout */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* User pill */}
          <div className="flex items-center gap-2 bg-secondary rounded-full px-3 py-1.5 border border-border">
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${roleMeta.color}`}>
              {roleMeta.icon}
              {roleMeta.label}
            </span>
            <span className="text-sm font-semibold text-foreground hidden sm:inline truncate max-w-[140px]">
              {user.name}
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            title="Switch user"
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 px-3 py-2 rounded-lg border border-border hover:border-primary/30 transition-all duration-150"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Switch</span>
          </button>
        </div>
      </div>
    </header>
  );
}
