import { useState, useEffect } from "react";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { Header } from "./components/layout/Header";
import { AdminView } from "./components/views/AdminView";
import { TeacherView } from "./components/views/TeacherView";
import { StudentView } from "./components/views/StudentView";

export function MainApp() {
  const { data: users, isLoading } = useListUsers({ query: { queryKey: getListUsersQueryKey() } });
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
    if (users && users.length > 0 && !selectedUserId) {
      // Find admin to default to, or just first user
      const admin = users.find(u => u.role === 'admin');
      setSelectedUserId(admin ? admin.id : users[0].id);
    }
  }, [users, selectedUserId]);

  if (isLoading || !users) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const selectedUser = users.find(u => u.id === selectedUserId) || users[0];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
      <Header users={users} selectedUser={selectedUser} onSelectUser={(u) => setSelectedUserId(u.id)} />
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {selectedUser.role === 'admin' && <AdminView />}
        {selectedUser.role === 'teacher' && <TeacherView user={selectedUser} />}
        {selectedUser.role === 'student' && <StudentView user={selectedUser} />}
      </main>
    </div>
  );
}