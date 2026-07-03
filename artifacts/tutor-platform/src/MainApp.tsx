import { useState } from "react";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { User } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { LoginPage } from "./pages/LoginPage";
import { Header } from "./components/layout/Header";
import { AdminView } from "./components/views/AdminView";
import { TeacherView } from "./components/views/TeacherView";
import { StudentView } from "./components/views/StudentView";

export function MainApp() {
  const { data: users, isLoading } = useListUsers({ query: { queryKey: getListUsersQueryKey() } });
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  if (isLoading || !users) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-md">
            <Loader2 className="w-6 h-6 animate-spin text-white" />
          </div>
          <p className="text-sm text-muted-foreground">Loading Tutor Platform…</p>
        </div>
      </div>
    );
  }

  if (!loggedInUser) {
    return <LoginPage users={users} onLogin={setLoggedInUser} />;
  }

  // Keep logged-in user in sync with latest data (e.g. after term payment)
  const currentUser = users.find(u => u.id === loggedInUser.id) ?? loggedInUser;

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
      <Header user={currentUser} onLogout={() => setLoggedInUser(null)} />
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 animate-in fade-in slide-in-from-bottom-3 duration-400">
        {currentUser.role === 'admin' && <AdminView />}
        {currentUser.role === 'teacher' && <TeacherView user={currentUser} />}
        {currentUser.role === 'student' && <StudentView user={currentUser} />}
      </main>
    </div>
  );
}
