import { useState } from "react";
import { User } from "@workspace/api-client-react";
import { GraduationCap, BookOpen, ShieldCheck, ArrowRight, ChevronLeft, MonitorPlay } from "lucide-react";

type Role = "admin" | "teacher" | "student";

interface RoleCard {
  role: Role;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
}

const ROLE_CARDS: RoleCard[] = [
  {
    role: "student",
    label: "Student",
    description: "Access your curriculum, watch lectures, and unlock premium content.",
    icon: <GraduationCap className="w-7 h-7" />,
    color: "text-rose-600",
    bg: "bg-rose-50 hover:bg-rose-100",
    border: "border-rose-200 hover:border-rose-400",
  },
  {
    role: "teacher",
    label: "Teacher",
    description: "Publish lessons, manage your content library, and track earnings.",
    icon: <BookOpen className="w-7 h-7" />,
    color: "text-red-700",
    bg: "bg-red-50 hover:bg-red-100",
    border: "border-red-200 hover:border-red-500",
  },
  {
    role: "admin",
    label: "Administrator",
    description: "Monitor platform metrics, manage student compliance, and oversee revenue.",
    icon: <ShieldCheck className="w-7 h-7" />,
    color: "text-primary",
    bg: "bg-primary/5 hover:bg-primary/10",
    border: "border-primary/20 hover:border-primary/60",
  },
];

interface LoginPageProps {
  users: User[];
  onLogin: (user: User) => void;
}

export function LoginPage({ users, onLogin }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const roleUsers = selectedRole ? users.filter(u => u.role === selectedRole) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-red-50/30 to-rose-50/50 flex flex-col">
      {/* Top bar */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <MonitorPlay className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight text-foreground">TUTOR</span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider border-l border-border pl-3 ml-1">
            Kiamaina Senior School
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-3xl">
          {!selectedRole ? (
            /* Role selection */
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-5">
                  Welcome to the Portal
                </div>
                <h1 className="text-4xl font-extrabold text-foreground mb-3 tracking-tight">
                  Sign in to <span className="text-primary">Tutor</span>
                </h1>
                <p className="text-muted-foreground text-base max-w-sm mx-auto leading-relaxed">
                  Select your role to access your personalised dashboard for Kiamaina Senior School.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {ROLE_CARDS.map((card) => (
                  <button
                    key={card.role}
                    onClick={() => setSelectedRole(card.role)}
                    className={`group relative flex flex-col items-start gap-4 p-6 rounded-2xl border-2 transition-all duration-200 text-left shadow-sm hover:shadow-md cursor-pointer ${card.bg} ${card.border}`}
                  >
                    <div className={`${card.color} p-3 rounded-xl bg-white/70 shadow-sm`}>
                      {card.icon}
                    </div>
                    <div>
                      <div className={`text-base font-bold mb-1 ${card.color}`}>{card.label}</div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{card.description}</p>
                    </div>
                    <ArrowRight className={`w-4 h-4 absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity ${card.color}`} />
                  </button>
                ))}
              </div>

              <p className="text-center text-xs text-muted-foreground mt-8">
                This is a demonstration platform — no password required.
              </p>
            </div>
          ) : (
            /* User selection for chosen role */
            <div className="animate-in fade-in slide-in-from-right-4 duration-400">
              <button
                onClick={() => setSelectedRole(null)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors group"
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                Back to role selection
              </button>

              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Select your account
                </h2>
                <p className="text-sm text-muted-foreground capitalize">
                  Signing in as a{" "}
                  <span className="font-semibold text-primary capitalize">{selectedRole}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                {roleUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => onLogin(user)}
                    className="group flex items-center gap-4 bg-white hover:bg-primary hover:text-white border-2 border-border hover:border-primary rounded-2xl p-5 text-left transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <div className="w-11 h-11 rounded-full bg-primary/10 group-hover:bg-white/20 flex items-center justify-center flex-shrink-0 transition-colors">
                      <span className="text-primary group-hover:text-white font-bold text-base transition-colors">
                        {user.name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{user.name}</div>
                      <div className="text-xs text-muted-foreground group-hover:text-white/70 truncate transition-colors">
                        {user.email}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 flex-shrink-0 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Decorative footer line */}
      <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-30" />
    </div>
  );
}
