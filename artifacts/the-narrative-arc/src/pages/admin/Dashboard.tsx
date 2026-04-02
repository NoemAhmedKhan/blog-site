import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LogOut, ExternalLink, Mail } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { AdminPost, PaymentRequest } from "@workspace/api-client-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("admin_token");

  if (!token) {
    setLocation("/admin/login");
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/admin/login");
  };

  const fetchPosts = async (status: string) => {
    const res = await fetch(`/api/admin/posts?status=${status}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch posts");
    return res.json();
  };

  const { data: postsData, isLoading: loadingPosts } = useQuery({
    queryKey: ["admin_posts", "all"],
    queryFn: () => fetchPosts("all")
  });

  const { data: paymentRequestsData } = useQuery({
    queryKey: ["admin_payment_requests"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/payment-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch payment requests");
      return res.json();
    }
  });

  const approveMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/posts/${id}/approve`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Approval failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_posts"] });
      toast({ title: "Post approved" });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/posts/${id}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Rejection failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_posts"] });
      toast({ title: "Post rejected" });
    }
  });

  const notifyMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/payment-requests/${id}/notify`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Notification failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_payment_requests"] });
      toast({ title: "Notification sent" });
    }
  });

  const posts = postsData?.posts || [];
  const paymentRequests = paymentRequestsData?.requests || [];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-muted/20">
      <header className="bg-background border-b border-border py-4 px-6 flex justify-between items-center sticky top-0 z-10">
        <h1 className="font-serif text-2xl font-bold text-foreground">Admin Portal</h1>
        <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </header>

      <main className="flex-1 max-w-[1200px] mx-auto w-full p-6">
        <Tabs defaultValue="all-posts" className="space-y-6">
          <TabsList className="bg-card border border-border/50 h-auto p-1 shadow-sm">
            <TabsTrigger value="all-posts" className="py-2 px-4">All Posts</TabsTrigger>
            <TabsTrigger value="pending" className="py-2 px-4">Pending Approval</TabsTrigger>
            <TabsTrigger value="payment-requests" className="py-2 px-4">Payment Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="all-posts" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-xl">All Posts</CardTitle>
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

          <TabsContent value="pending" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-xl">Pending Posts</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <PostsTable 
                  posts={posts.filter((p: AdminPost) => p.approvalStatus === "pending")} 
                  onApprove={(id) => approveMutation.mutate(id)} 
                  onReject={(id) => rejectMutation.mutate(id)} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment-requests" className="m-0">
            <Card className="shadow-sm border-border/50">
              <CardHeader>
                <CardTitle className="text-xl">Payment Requests</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                      <tr>
                        <th className="px-6 py-4 font-medium">Order ID</th>
                        <th className="px-6 py-4 font-medium">Author</th>
                        <th className="px-6 py-4 font-medium">Method</th>
                        <th className="px-6 py-4 font-medium">Amount</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {paymentRequests.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                            No payment requests found.
                          </td>
                        </tr>
                      ) : (
                        paymentRequests.map((req: PaymentRequest) => (
                          <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-4 font-mono text-xs">{req.orderId.substring(0, 8)}...</td>
                            <td className="px-6 py-4">
                              <div className="font-medium">{req.authorName}</div>
                              <div className="text-muted-foreground">{req.email}</div>
                            </td>
                            <td className="px-6 py-4 uppercase">{req.paymentMethod}</td>
                            <td className="px-6 py-4 font-medium">{req.amount}</td>
                            <td className="px-6 py-4">
                              <Badge variant={req.status === 'confirmed' ? 'default' : 'secondary'}>
                                {req.status}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => notifyMutation.mutate(req.id)}
                                disabled={req.status === 'confirmed'}
                              >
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

function PostsTable({ posts, onApprove, onReject }: { posts: AdminPost[], onApprove: (id: number) => void, onReject: (id: number) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
          <tr>
            <th className="px-6 py-4 font-medium">Title</th>
            <th className="px-6 py-4 font-medium">Author</th>
            <th className="px-6 py-4 font-medium">Type</th>
            <th className="px-6 py-4 font-medium">Payment</th>
            <th className="px-6 py-4 font-medium">Approval</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {posts.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                No posts found.
              </td>
            </tr>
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
                  <Badge variant={post.type === 'sponsored' ? 'secondary' : 'outline'} className={post.type === 'sponsored' ? 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20' : ''}>
                    {post.type}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {post.type === 'sponsored' ? (
                    <div className="flex flex-col gap-1">
                      <Badge variant={post.paymentStatus === 'paid' ? 'default' : 'outline'} className="w-fit">
                        {post.paymentStatus}
                      </Badge>
                      {post.receiptUrl && (
                        <a href={post.receiptUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                          Receipt <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <Badge variant={
                    post.approvalStatus === 'approved' ? 'default' : 
                    post.approvalStatus === 'rejected' ? 'destructive' : 'outline'
                  }>
                    {post.approvalStatus}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onApprove(post.id)}
                    disabled={post.approvalStatus === 'approved'}
                    className="border-green-200 text-green-700 hover:bg-green-50"
                  >
                    Approve
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onReject(post.id)}
                    disabled={post.approvalStatus === 'rejected'}
                    className="border-red-200 text-red-700 hover:bg-red-50"
                  >
                    Reject
                  </Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
