import { useState } from "react";
import { useListVideos, useSimulateTermPayment, useSimulatePremiumPayment, getListVideosQueryKey, getListUsersQueryKey } from "@workspace/api-client-react";
import { User, VideoWithAccess } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Lock, Play, Unlock, ShieldAlert, MonitorPlay, Star } from "lucide-react";

export function StudentView({ user }: { user: User }) {
  const { data: videos } = useListVideos({ student_id: user.id }, { query: { queryKey: getListVideosQueryKey({ student_id: user.id }) } });
  
  if (!user.active_term_paid) {
    return <TermPaywall user={user} />;
  }

  const baseVideos = videos?.filter(v => v.tier_type === 'base') || [];
  const premiumVideos = videos?.filter(v => v.tier_type === 'premium') || [];

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-2">My Learning Hub</h2>
        <p className="text-muted-foreground">Access your base curriculum and unlock premium teacher content.</p>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <MonitorPlay className="w-6 h-6 text-primary" />
          <h3 className="text-2xl font-semibold">Base Curriculum</h3>
        </div>
        {baseVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {baseVideos.map(video => (
              <VideoCard key={video.id} video={video} studentId={user.id} />
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border border-dashed rounded-2xl p-12 text-center">
            <p className="text-muted-foreground">No base videos available yet.</p>
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <Star className="w-6 h-6 text-accent" />
          <h3 className="text-2xl font-semibold text-accent">Premium Library</h3>
        </div>
        {premiumVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {premiumVideos.map(video => (
              <VideoCard key={video.id} video={video} studentId={user.id} />
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border border-dashed rounded-2xl p-12 text-center">
            <p className="text-muted-foreground">No premium videos available yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function TermPaywall({ user }: { user: User }) {
  const simulatePayment = useSimulateTermPayment();
  const queryClient = useQueryClient();

  const handlePayTerm = () => {
    const toastId = toast.loading("Processing Safaricom Daraja STK Push...");
    simulatePayment.mutate({ data: { student_id: user.id } }, {
      onSuccess: () => {
        toast.success("Term fee received via M-Pesa. Access granted.", { id: toastId });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListVideosQueryKey({ student_id: user.id }) });
      },
      onError: () => toast.error("M-Pesa payment failed", { id: toastId })
    });
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in zoom-in-95 duration-500">
      <div className="bg-card border border-border rounded-3xl p-8 md:p-12 max-w-lg w-full text-center shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
        
        <div className="w-20 h-20 bg-background rounded-full border-4 border-card flex items-center justify-center mx-auto mb-6 relative z-10 shadow-lg">
          <ShieldAlert className="w-10 h-10 text-primary" />
        </div>
        
        <h2 className="text-3xl font-bold mb-4 relative z-10">Term Access Locked</h2>
        <p className="text-muted-foreground mb-8 text-lg relative z-10 leading-relaxed">
          Your tuition for the current term has not been settled. Pay now via M-Pesa to unlock the base curriculum.
        </p>

        <button
          onClick={handlePayTerm}
          disabled={simulatePayment.isPending}
          className="w-full relative z-10 bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-semibold py-4 rounded-xl shadow-[0_0_30px_rgba(0,168,89,0.3)] hover:shadow-[0_0_40px_rgba(0,168,89,0.5)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {simulatePayment.isPending ? "Awaiting STK Pin..." : "Pay via M-Pesa STK Push"}
        </button>
      </div>
    </div>
  );
}

function VideoCard({ video, studentId }: { video: VideoWithAccess, studentId: number }) {
  const [showModal, setShowModal] = useState(false);
  const isPremium = video.tier_type === 'premium';
  
  if (isPremium && !video.has_access) {
    return (
      <>
        <div onClick={() => setShowModal(true)} className="rounded-2xl border border-accent/20 bg-card overflow-hidden cursor-pointer hover:border-accent/40 hover:shadow-[0_0_30px_rgba(255,170,0,0.1)] transition-all group relative flex flex-col h-full">
          <div className="aspect-video bg-black flex items-center justify-center relative border-b border-accent/10">
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent z-10" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent/20 to-transparent opacity-50 mix-blend-screen" />
            <div className="w-16 h-16 rounded-full bg-accent/20 backdrop-blur-md border border-accent/30 flex items-center justify-center z-20 group-hover:scale-110 transition-transform duration-300">
              <Lock className="w-7 h-7 text-accent" />
            </div>
          </div>
          <div className="p-5 relative z-20 flex-1 flex flex-col">
            <h3 className="font-bold text-lg text-foreground mb-1 line-clamp-2">{video.title}</h3>
            <p className="text-sm text-muted-foreground mb-4 font-medium">{video.teacher_name}</p>
            <div className="mt-auto flex items-center justify-between">
              <span className="text-accent font-bold bg-accent/10 px-2.5 py-1 rounded-md text-xs border border-accent/20 tracking-wide uppercase">Premium</span>
              <span className="text-sm font-bold text-accent">KES {video.price_kes}</span>
            </div>
          </div>
        </div>
        {showModal && <PremiumModal video={video} studentId={studentId} onClose={() => setShowModal(false)} />}
      </>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-video bg-black relative">
        <video 
          controls 
          className="w-full h-full object-cover" 
          src={video.video_url} 
          poster={`https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80&auto=format&fit=crop`} 
          preload="metadata" 
        />
        {isPremium && (
          <div className="absolute top-3 right-3 bg-accent text-accent-foreground text-xs font-bold px-2 py-1 rounded shadow-lg flex items-center gap-1">
            <Unlock className="w-3 h-3" /> Unlocked
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-lg text-foreground mb-1 line-clamp-2">{video.title}</h3>
        <p className="text-sm text-muted-foreground font-medium mb-4">{video.teacher_name}</p>
        {video.description && (
          <p className="text-sm text-muted-foreground/80 mb-4 line-clamp-2">{video.description}</p>
        )}
        <div className="mt-auto">
          {isPremium ? (
            <span className="text-accent font-bold bg-accent/10 px-2.5 py-1 rounded-md text-xs border border-accent/20 tracking-wide uppercase">Premium Access</span>
          ) : (
            <span className="text-primary font-bold bg-primary/10 px-2.5 py-1 rounded-md text-xs border border-primary/20 tracking-wide uppercase">Base Tier</span>
          )}
        </div>
      </div>
    </div>
  )
}

function PremiumModal({ video, studentId, onClose }: { video: VideoWithAccess, studentId: number, onClose: () => void }) {
  const sim = useSimulatePremiumPayment();
  const queryClient = useQueryClient();

  const handlePay = (type: 'single' | 'subscription') => {
    const tid = toast.loading("Processing Safaricom Daraja STK Push...");
    sim.mutate({
      data: { 
        student_id: studentId, 
        payment_type: type, 
        video_id: type === 'single' ? video.id : undefined, 
        teacher_id: type === 'subscription' ? video.teacher_id : undefined 
      }
    }, {
      onSuccess: () => {
        toast.success(`Payment successful. Content unlocked!`, { id: tid });
        queryClient.invalidateQueries({ queryKey: getListVideosQueryKey({ student_id: studentId }) });
        onClose();
      },
      onError: () => toast.error("M-Pesa payment failed", { id: tid })
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-card max-w-md w-full rounded-3xl border border-accent/20 overflow-hidden shadow-2xl shadow-accent/10 animate-in zoom-in-95 duration-200">
        <div className="p-8 text-center relative">
          <div className="absolute inset-0 bg-gradient-to-b from-accent/10 to-transparent pointer-events-none" />
          <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mx-auto mb-5 relative z-10 border-4 border-card shadow-lg">
            <Lock className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-foreground relative z-10">Premium Content</h2>
          <p className="text-muted-foreground text-sm relative z-10">"{video.title}" by {video.teacher_name}</p>
        </div>
        
        <div className="px-8 pb-8 space-y-4">
          <button 
            onClick={() => handlePay('single')} 
            disabled={sim.isPending}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-border hover:border-accent hover:bg-accent/5 transition-all text-left group"
          >
            <div>
              <div className="font-bold text-foreground group-hover:text-accent transition-colors">Unlock Single Video</div>
              <div className="text-xs text-muted-foreground mt-0.5">Lifetime access to this specific lesson</div>
            </div>
            <div className="font-bold text-accent text-lg">KES {video.price_kes}</div>
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink-0 mx-4 text-xs font-medium text-muted-foreground uppercase">Or best value</span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          <button 
            onClick={() => handlePay('subscription')} 
            disabled={sim.isPending}
            className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-accent bg-accent/5 hover:bg-accent/10 transition-all text-left shadow-[0_0_15px_rgba(255,170,0,0.15)] group"
          >
            <div>
              <div className="font-bold text-accent">Teacher Pass</div>
              <div className="text-xs text-muted-foreground mt-0.5">30-day access to all of {video.teacher_name}'s premium content</div>
            </div>
            <div className="font-bold text-accent text-lg">KES 1,000</div>
          </button>
        </div>
        
        <div className="p-4 border-t border-border bg-secondary/20 flex justify-center">
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-sm font-medium px-4 py-2">Cancel</button>
        </div>
      </div>
    </div>
  )
}