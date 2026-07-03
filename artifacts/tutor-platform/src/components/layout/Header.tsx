import { User } from "@workspace/api-client-react";
import { MonitorPlay, ChevronDown } from "lucide-react";

export function Header({ users, selectedUser, onSelectUser }: { users: User[], selectedUser: User, onSelectUser: (u: User) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_15px_rgba(0,168,89,0.3)]">
            <MonitorPlay className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <h1 className="text-xl font-bold leading-tight tracking-tight text-foreground">TUTOR</h1>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider hidden sm:inline-block border-l border-border pl-2 ml-1">Kiamaina Senior School</span>
            </div>
            <span className="text-xs text-primary leading-none font-medium mt-1">{selectedUser.school_subheading}</span>
          </div>
        </div>

        <div className="relative group">
          <button className="flex items-center gap-2 bg-secondary/50 hover:bg-secondary px-4 py-2 rounded-lg border border-border transition-colors">
            <div className="flex flex-col text-left">
              <span className="text-sm font-semibold leading-tight text-foreground">{selectedUser.name}</span>
              <span className="text-xs text-muted-foreground capitalize leading-tight">{selectedUser.role}</span>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground ml-2" />
          </button>
          
          <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border bg-secondary/20">Mock Login As</div>
            <div className="max-h-[60vh] overflow-y-auto">
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => onSelectUser(u)}
                  className={`w-full text-left px-4 py-3 hover:bg-secondary transition-colors flex items-center justify-between ${selectedUser.id === u.id ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-foreground border-l-2 border-transparent'}`}
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{u.name}</span>
                    <span className="text-xs opacity-70 capitalize">{u.role}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}