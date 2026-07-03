import { useGetAdminMetrics, useListUsers, useSimulateTermPayment, getGetAdminMetricsQueryKey, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Users, GraduationCap, Banknote, CheckCircle2, AlertCircle } from "lucide-react";

export function AdminView() {
  const { data: metrics } = useGetAdminMetrics({ query: { queryKey: getGetAdminMetricsQueryKey() } });
  const { data: users } = useListUsers({ query: { queryKey: getListUsersQueryKey() } });
  const simulatePayment = useSimulateTermPayment();
  const queryClient = useQueryClient();

  const students = users?.filter(u => u.role === 'student') || [];

  const handleSimulatePayment = (studentId: number) => {
    const toastId = toast.loading("Processing Safaricom Daraja STK Push...");
    simulatePayment.mutate({ data: { student_id: studentId } }, {
      onSuccess: () => {
        toast.success("Payment received via M-Pesa. Term active.", { id: toastId });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminMetricsQueryKey() });
      },
      onError: () => {
        toast.error("M-Pesa push failed", { id: toastId });
      }
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Institutional Dashboard</h2>
        <p className="text-muted-foreground">Monitor platform engagement and payment compliance across the school.</p>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Enrolled</p>
              <h3 className="text-3xl font-bold">{metrics.total_students}</h3>
            </div>
          </div>
          <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Faculty</p>
              <h3 className="text-3xl font-bold">{metrics.total_teachers}</h3>
            </div>
          </div>
          <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Banknote className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <h3 className="text-3xl font-bold text-primary">KES {metrics.total_revenue.toLocaleString()}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-secondary/20">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-muted-foreground" />
            Student Roster & Compliance
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary/10">
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground">Student Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground">Contact Email</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground">Term Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {students.map(student => (
                <tr key={student.id} className="hover:bg-secondary/5 transition-colors">
                  <td className="px-6 py-4 font-medium">{student.name}</td>
                  <td className="px-6 py-4 text-muted-foreground text-sm">{student.email}</td>
                  <td className="px-6 py-4">
                    {student.active_term_paid ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Cleared
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Unpaid
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!student.active_term_paid && (
                      <button
                        onClick={() => handleSimulatePayment(student.id)}
                        disabled={simulatePayment.isPending}
                        className="inline-flex items-center justify-center bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,168,89,0.3)] hover:shadow-[0_0_20px_rgba(0,168,89,0.5)]"
                      >
                        {simulatePayment.isPending ? "Pushing..." : "Simulate STK Push"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}