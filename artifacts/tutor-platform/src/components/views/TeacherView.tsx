import { useState } from "react";
import { useGetTeacherMetrics, useUploadVideo, getGetTeacherMetricsQueryKey } from "@workspace/api-client-react";
import { User, VideoInputTierType } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, PlayCircle, BarChart3, Wallet, Eye } from "lucide-react";

export function TeacherView({ user }: { user: User }) {
  const { data: metrics } = useGetTeacherMetrics(user.id, { query: { queryKey: getGetTeacherMetricsQueryKey(user.id) } });
  const uploadVideo = useUploadVideo();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tier, setTier] = useState<VideoInputTierType>('base');
  const [price, setPrice] = useState("100");

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error("Title is required");
      return;
    }
    
    const toastId = toast.loading("Uploading content...");
    uploadVideo.mutate({
      data: {
        teacher_id: user.id,
        title,
        description,
        tier_type: tier,
        price_kes: tier === 'premium' ? parseInt(price, 10) : undefined
      }
    }, {
      onSuccess: () => {
        toast.success("Video published to platform", { id: toastId });
        queryClient.invalidateQueries({ queryKey: getGetTeacherMetricsQueryKey(user.id) });
        setTitle("");
        setDescription("");
        setTier('base');
      },
      onError: () => {
        toast.error("Failed to upload video", { id: toastId });
      }
    });
  }

  const meetsTarget = metrics && metrics.weekly_count >= 3;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Studio & Analytics</h2>
        <p className="text-muted-foreground">Publish lessons and track your premium earnings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleUpload} className="bg-card rounded-2xl border border-border p-6 shadow-sm sticky top-24">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              Publish Content
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Lesson Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="e.g. Intro to Organic Chemistry"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Description (Optional)</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2.5 min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="Key concepts covered..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Access Tier</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTier('base')}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${tier === 'base' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border text-muted-foreground hover:bg-secondary'}`}
                  >
                    Base Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setTier('premium')}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${tier === 'premium' ? 'bg-accent/10 border-accent text-accent' : 'bg-background border-border text-muted-foreground hover:bg-secondary'}`}
                  >
                    Premium
                  </button>
                </div>
              </div>

              {tier === 'premium' && (
                <div className="animate-in slide-in-from-top-2 fade-in">
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Single Video Price (KES)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">KES</span>
                    <input
                      type="number"
                      min="10"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      className="w-full bg-background border border-border rounded-lg pl-14 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all text-accent font-semibold"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={uploadVideo.isPending}
                className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(0,168,89,0.2)] hover:shadow-[0_0_25px_rgba(0,168,89,0.4)] disabled:opacity-50"
              >
                {uploadVideo.isPending ? "Uploading..." : "Publish to Platform"}
              </button>
            </div>
          </form>
        </div>

        {/* Stats & Table */}
        <div className="lg:col-span-2 space-y-6">
          {metrics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                    <BarChart3 className={`w-6 h-6 ${meetsTarget ? 'text-primary' : 'text-amber-500'}`} />
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${meetsTarget ? 'bg-primary/10 text-primary border-primary/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                    Target: 3/week
                  </span>
                </div>
                <div>
                  <h3 className="text-4xl font-bold mb-1">{metrics.weekly_count}</h3>
                  <p className="text-sm text-muted-foreground font-medium">Uploads this week</p>
                </div>
              </div>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-accent/5 rounded-full blur-2xl group-hover:bg-accent/10 transition-colors" />
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-accent" />
                  </div>
                </div>
                <div className="relative z-10">
                  <h3 className="text-4xl font-bold text-accent mb-1">
                    <span className="text-xl text-accent/70 mr-1">KES</span>
                    {metrics.total_earnings.toLocaleString()}
                  </h3>
                  <p className="text-sm text-muted-foreground font-medium">Total Premium Earnings</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-secondary/20">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-muted-foreground" />
                Published Library
              </h3>
            </div>
            
            <div className="divide-y divide-border">
              {metrics?.videos.map(video => (
                <div key={video.id} className="p-6 hover:bg-secondary/5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-lg mb-1">{video.title}</h4>
                    <div className="flex items-center gap-3 text-sm">
                      {video.tier_type === 'premium' ? (
                        <span className="text-accent bg-accent/10 px-2 py-0.5 rounded font-medium text-xs border border-accent/20">Premium • KES {video.price_kes}</span>
                      ) : (
                        <span className="text-primary bg-primary/10 px-2 py-0.5 rounded font-medium text-xs border border-primary/20">Base Tier</span>
                      )}
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> {video.views} views
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {metrics?.videos.length === 0 && (
                <div className="p-12 text-center text-muted-foreground">
                  <PlayCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>You haven't uploaded any videos yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}