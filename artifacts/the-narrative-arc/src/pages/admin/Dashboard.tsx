import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LogOut, ExternalLink, Mail, CheckCircle2, XCircle, Clock, FileText, CreditCard, Crown } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { AdminPost, PaymentRequest } from "@workspace/api-client-react";

function getAuthHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "x-admin-token": token,
  };
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("admin_token");

  if (!token) {
    setLocation("/admin");
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/admin");
  };

  const { data: postsData, isLoading: loadingPosts } = useQuery({
    queryKey: ["admin_posts", "all"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/posts?status=all&limit=100`, {
        headers: getAuthHeaders(token),
      });
      if (res.status === 401) {
        localStorage.removeItem("admin_token");
        setLocation("/admin");
        throw new Error("Session expired");
      }
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    }
  });

  const { data: paymentRequestsData } = useQuery({
    queryKey: ["admin_payment_requests"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/payment-requests`, {
        headers: getAuthHeaders(token),
      });
      if (!res.ok) throw new Error("Failed to fetch payment requests");
      return res.json();
    }
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, type }: { id: number; type: "normal" | "sponsored" }) => {
      const res = await fetch(`/api/admin/posts/${id}/approve`, {
        method: "PATCH",
        headers: { ...getAuthHeaders(token), "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error("Approval failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_posts"] });
      toast({ title: "Post approved and published" });
    },
    onError: () => toast({ title: "Failed to approve post", variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/posts/${id}/reject`, {
        method: "PATCH",
        headers: getAuthHeaders(token),
      });
      if (!res.ok) throw new Error("Rejection failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_posts"] });
      toast({ title: "Post rejected" });
    },
    onError: () => toast({ title: "Failed to reject post", variant: "destructive" }),
  });

  const notifyMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/payment-requests/${id}/notify`, {
        method: "POST",
        headers: getAuthHeaders(token),
      });
      if (!res.ok) throw new Error("Notification failed");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin_payment_requests"] });
      toast({ title: data.sent ? "Notification sent" : "Email not configured", description: data.message });
    },
  });

  const posts: AdminPost[] = postsData?.posts || [];
  const paymentRequests: PaymentRequest[] = paymentRequestsData?.requests || [];
  const pendingPosts = posts.filter((p) => p.approvalStatus === "pending");
  const approvedPosts = posts.filter((p) => p.approvalStatus === "approved");
  const rejectedPosts = posts.filter((p) => p.approvalStatus === "rejected");

  return (
    <div className="min-h-[100dvh] flex flex-col bg-muted/10">
      <header className="bg-background border-b border-border py-4 px-6 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center text-primary-foreground font-serif font-bold text-xl leading-none">
            N
          </div>
          <h1 className="font-serif text-xl font-bold text-foreground">Admin Portal</h1>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-foreground gap-2">
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full p-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon={<Clock className="w-5 h-5 text-amber-600" />} label="Pending" value={pendingPosts.length} color="amber" />
          <StatCard icon={<CheckCircle2 className="w-5 h-5 text-green-600" />} label="Approved" value={approvedPosts.length} color="green" />
          <StatCard icon={<XCircle className="w-5 h-5 text-red-500" />} label="Rejected" value={rejectedPosts.length} color="red" />
          <StatCard icon={<CreditCard className="w-5 h-5 text-blue-600" />} label="Payments" value={paymentRequests.length} color="blue" />
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="bg-card border border-border/50 h-auto p-1 shadow-sm">
            <TabsTrigger value="pending" className="py-2 px-4 gap-2">
              Pending Approval
              {pendingPosts.length > 0 && (
                <span className="bg-amber-100 text-amber-700 text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {pendingPosts.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="all-posts" className="py-2 px-4">All Posts</TabsTrigger>
            <TabsTrigger value="payment-requests" className="py-2 px-4">Payment Requests</TabsTrigger>
          </TabsList>

          {/* Pending tab */}
          <TabsContent value="pending" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-600" />
                  Pending Approval
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loadingPosts ? (
                  <div className="p-8 text-center text-muted-foreground">Loading...</div>
                ) : pendingPosts.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-400" />
                    <p className="font-medium">All caught up! No pending posts.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {pendingPosts.map((post) => (
                      <PendingPostCard
                        key={post.id}
                        post={post}
                        onApprove={(type) => approveMutation.mutate({ id: post.id, type })}
                        onReject={() => rejectMutation.mutate(post.id)}
                        approving={approveMutation.isPending}
                        rejecting={rejectMutation.isPending}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All posts tab */}
          <TabsContent value="all-posts" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  All Posts ({posts.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <PostsTable
                  posts={posts}
                  onApprove={(id) => approveMutation.mutate(id)}
                  onReject={(id) => rejectMutation.mutate(id)}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment requests tab */}
          <TabsContent value="payment-requests" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Requests ({paymentRequests.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                      <tr>
                        <th className="px-4 py-4 font-medium">Author</th>
                        <th className="px-4 py-4 font-medium">Method</th>
                        <th className="px-4 py-4 font-medium">Account Title</th>
                        <th className="px-4 py-4 font-medium">Phone No</th>
                        <th className="px-4 py-4 font-medium">Transaction ID</th>
                        <th className="px-4 py-4 font-medium">Receipt</th>
                        <th className="px-4 py-4 font-medium">Amount</th>
                        <th className="px-4 py-4 font-medium">Status</th>
                        <th className="px-4 py-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {paymentRequests.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="px-6 py-8 text-center text-muted-foreground">
                            No payment requests found.
                          </td>
                        </tr>
                      ) : (
                        paymentRequests.map((req) => (
                          <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-4">
                              <div className="font-medium">{req.authorName}</div>
                              <div className="text-xs text-muted-foreground">{req.email}</div>
                            </td>
                            <td className="px-4 py-4">
                              <Badge variant="outline" className="uppercase text-xs">{req.paymentMethod}</Badge>
                            </td>
                            <td className="px-4 py-4 text-sm">
                              {req.accountTitle || <span className="text-muted-foreground/50 italic">—</span>}
                            </td>
                            <td className="px-4 py-4 font-mono text-sm">
                              {req.phoneNo || <span className="text-muted-foreground/50 italic">—</span>}
                            </td>
                            <td className="px-4 py-4 font-mono text-xs text-muted-foreground">
                              {req.transactionId || <span className="text-muted-foreground/50 italic">—</span>}
                            </td>
                            <td className="px-4 py-4">
                              {req.receiptUrl ? (
                                <a href={req.receiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                                  View <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : <span className="text-muted-foreground/50 italic text-xs">—</span>}
                            </td>
                            <td className="px-4 py-4 font-medium">{req.amount}</td>
                            <td className="px-4 py-4">
                              <Badge variant={req.status === 'confirmed' ? 'default' : req.status === 'rejected' ? 'destructive' : 'secondary'}>
                                {req.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <Button variant="outline" size="sm" onClick={() => notifyMutation.mutate(req.id)}>
                                <Mail className="w-4 h-4 mr-2" /> Notify
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const colorMap: Record<string, string> = {
    amber: "bg-amber-50 border-amber-100",
    green: "bg-green-50 border-green-100",
    red: "bg-red-50 border-red-100",
    blue: "bg-blue-50 border-blue-100",
  };
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color] || "bg-muted/30 border-border"}`}>
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-sm font-medium text-muted-foreground">{label}</span></div>
      <p className="text-3xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function PendingPostCard({ post, onApprove, onReject, approving, rejecting }: {
  post: AdminPost;
  onApprove: (type: "normal" | "sponsored") => void;
  onReject: () => void;
  approving: boolean;
  rejecting: boolean;
}) {
  const [selectedType, setSelectedType] = useState<"normal" | "sponsored">(
    (post.type as "normal" | "sponsored") ?? "normal"
  );
  const isJazzEasy = post.paymentMethod === "jazzcash" || post.paymentMethod === "easypaisa";

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif font-semibold text-lg text-foreground truncate">{post.title}</h3>
            <Badge variant={post.type === 'sponsored' ? 'secondary' : 'outline'} className={post.type === 'sponsored' ? 'bg-yellow-100 text-yellow-700' : ''}>
              {post.type}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{format(new Date(post.createdAt), "MMM d, yyyy 'at' h:mm a")}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-sm">
        <InfoRow label="Author" value={post.authorName} />
        <InfoRow label="Email" value={post.email} />
        {post.paymentMethod && <InfoRow label="Payment Method" value={post.paymentMethod.toUpperCase()} />}
        <InfoRow label="Payment Status" value={post.paymentStatus} />
        {post.orderId && <InfoRow label="Order ID" value={post.orderId.substring(0, 12) + "..."} mono />}
        {isJazzEasy && post.accountTitle && <InfoRow label="Account Title" value={post.accountTitle} />}
        {isJazzEasy && post.phoneNo && <InfoRow label="Phone No" value={post.phoneNo} mono />}
        {post.transactionId && <InfoRow label="Transaction ID" value={post.transactionId} mono />}
      </div>

      {post.receiptUrl && (
        <div className="flex items-center gap-3 pt-2 border-t border-border/40">
          <span className="text-sm text-muted-foreground">Receipt:</span>
          <a href={post.receiptUrl} target="_blank" rel="noreferrer"
            className="text-sm text-primary hover:underline flex items-center gap-1">
            View Receipt <ExternalLink className="w-3 h-3" />
          </a>
          <img src={post.receiptUrl} alt="Receipt preview"
            className="h-20 w-auto rounded border border-border object-contain"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        </div>
      )}

      {/* Type selector + action buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3 border-t border-border/40">
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-muted-foreground mr-2">Approve as:</span>
          <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors text-sm font-medium ${selectedType === "normal" ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-border/80"}`}>
            <input
              type="radio"
              name={`type-${post.id}`}
              value="normal"
              checked={selectedType === "normal"}
              onChange={() => setSelectedType("normal")}
              className="w-3.5 h-3.5 accent-primary"
            />
            Normal
          </label>
          <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors text-sm font-medium ${selectedType === "sponsored" ? "border-yellow-400 bg-yellow-50 text-yellow-700" : "border-border text-muted-foreground hover:border-border/80"}`}>
            <input
              type="radio"
              name={`type-${post.id}`}
              value="sponsored"
              checked={selectedType === "sponsored"}
              onChange={() => setSelectedType("sponsored")}
              className="w-3.5 h-3.5 accent-yellow-500"
            />
            <Crown className="w-3.5 h-3.5" /> Sponsored
          </label>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button variant="outline" size="sm" onClick={() => onApprove(selectedType)} disabled={approving}
            className="border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300 gap-1">
            <CheckCircle2 className="w-4 h-4" /> Approve
          </Button>
          <Button variant="outline" size="sm" onClick={onReject} disabled={rejecting}
            className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 gap-1">
            <XCircle className="w-4 h-4" /> Reject
          </Button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-muted/30 rounded-lg p-3">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <p className={`text-sm font-medium text-foreground truncate ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
    </div>
  );
}

function PostsTable({ posts, onApprove, onReject }: { posts: AdminPost[], onApprove: (id: number) => void, onReject: (id: number) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
          <tr>
            <th className="px-6 py-4 font-medium">Title</th>
            <th className="px-6 py-4 font-medium">Author</th>
            <th className="px-6 py-4 font-medium">Type</th>
            <th className="px-6 py-4 font-medium">Payment Details</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {posts.length === 0 ? (
            <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No posts found.</td></tr>
          ) : (
            posts.map((post) => (
              <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-foreground max-w-[200px] truncate">{post.title}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(post.createdAt), "MMM d, yyyy")}</div>
                </td>
                <td className="px-6 py-4">
                  <div>{post.authorName}</div>
                  <div className="text-xs text-muted-foreground">{post.email}</div>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={post.type === 'sponsored' ? 'secondary' : 'outline'} className={post.type === 'sponsored' ? 'bg-yellow-100 text-yellow-700' : ''}>
                    {post.type}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {post.type === 'sponsored' ? (
                    <div className="flex flex-col gap-1 text-xs">
                      <Badge variant={post.paymentStatus === 'verified' ? 'default' : 'outline'} className="w-fit">{post.paymentStatus}</Badge>
                      {post.paymentMethod && <span className="text-muted-foreground uppercase">{post.paymentMethod}</span>}
                      {post.accountTitle && <span>Title: {post.accountTitle}</span>}
                      {post.phoneNo && <span className="font-mono">📞 {post.phoneNo}</span>}
                      {post.transactionId && <span className="font-mono text-muted-foreground">TID: {post.transactionId.substring(0, 10)}</span>}
                      {post.receiptUrl && (
                        <a href={post.receiptUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1">
                          Receipt <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : <span className="text-muted-foreground text-xs">—</span>}
                </td>
                <td className="px-6 py-4">
                  <Badge variant={post.approvalStatus === 'approved' ? 'default' : post.approvalStatus === 'rejected' ? 'destructive' : 'secondary'}>
                    {post.approvalStatus}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => onApprove(post.id)} disabled={post.approvalStatus === 'approved'}
                    className="border-green-200 text-green-700 hover:bg-green-50">Approve</Button>
                  <Button variant="outline" size="sm" onClick={() => onReject(post.id)} disabled={post.approvalStatus === 'rejected'}
                    className="border-red-200 text-red-700 hover:bg-red-50">Reject</Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
