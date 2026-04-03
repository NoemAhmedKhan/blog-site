import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Lock, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const loginMutation = useAdminLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    loginMutation.mutate(
      { data: { password } },
      {
        onSuccess: (data) => {
          if (data.success) {
            localStorage.setItem("admin_token", data.token);
            setLocation("/admin/dashboard");
          } else {
            toast({ title: "Access Denied", description: "Incorrect password.", variant: "destructive" });
          }
        },
        onError: () => {
          toast({ title: "Access Denied", description: "Incorrect password. Please try again.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-sm shadow-xl border-border/50">
        <CardHeader className="text-center pb-6 pt-10">
          <div className="mx-auto w-14 h-14 bg-primary/10 flex items-center justify-center rounded-full mb-4">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="font-serif text-2xl font-bold text-foreground">
            Admin Portal
          </CardTitle>
          <CardDescription className="text-muted-foreground text-sm">
            Enter your 5-digit access code
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-10 px-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="• • • • •"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-center text-xl tracking-widest h-12 font-mono"
              maxLength={10}
              autoFocus
            />
            <Button 
              type="submit" 
              className="w-full h-11 gap-2" 
              disabled={loginMutation.isPending || !password}
            >
              <ShieldCheck className="w-4 h-4" />
              {loginMutation.isPending ? "Verifying..." : "Access Dashboard"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
