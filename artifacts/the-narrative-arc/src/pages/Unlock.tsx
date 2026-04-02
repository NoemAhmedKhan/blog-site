import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, CreditCard, Bitcoin, Wallet } from "lucide-react";

export default function Unlock() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      toast({
        title: "Missing information",
        description: "Please provide your name and email.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      toast({
        title: "Premium Unlocked!",
        description: "Welcome to Narrative Premium. Enjoy your new features.",
      });
    }, 1500);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full"
          >
            <Card className="text-center border-primary/20 shadow-lg">
              <CardHeader className="pt-8">
                <div className="mx-auto w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-6">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <CardTitle className="text-3xl font-serif text-foreground mb-2">Welcome to Premium</CardTitle>
                <CardDescription className="text-base">
                  Your payment was successful. You now have access to sponsored posts, advanced analytics, and priority support.
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-8">
                <Link href="/sponsored">
                  <Button size="lg" className="w-full font-serif">
                    Go to Sponsored Feed
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 py-12 px-4">
        <div className="max-w-[1000px] mx-auto">
          
          <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
            
            {/* Left side info */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="md:col-span-2 space-y-8"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Unlock Premium</h1>
                <p className="text-muted-foreground leading-relaxed">
                  Join a community of dedicated writers and thinkers. Elevate your presence on The Narrative Arc.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  "Featured placement in Sponsored Feed",
                  "Detailed audience analytics",
                  "Custom newsletter dispatch",
                  "Priority editorial support"
                ].map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-foreground/90">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-accent rounded-xl text-white">
                <div className="text-sm font-medium opacity-80 mb-1">Billed Annually</div>
                <div className="text-4xl font-serif font-bold mb-2">$99<span className="text-lg font-sans font-normal opacity-80">/yr</span></div>
                <p className="text-sm opacity-80">Cancel anytime. 14-day money-back guarantee.</p>
              </div>
            </motion.div>

            {/* Right side form */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="md:col-span-3"
            >
              <Card className="border-border/60 shadow-md">
                <CardHeader>
                  <CardTitle className="font-serif text-2xl flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    Secure Checkout
                  </CardTitle>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                  <CardContent className="space-y-6">
                    
                    <div className="space-y-4">
                      <h3 className="font-medium text-sm text-foreground/70 uppercase tracking-wider">Account Details</h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input 
                            id="name" 
                            placeholder="Jane Doe" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input 
                            id="email" 
                            type="email"
                            placeholder="jane@example.com" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border/50">
                      <h3 className="font-medium text-sm text-foreground/70 uppercase tracking-wider">Payment Method</h3>
                      
                      <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                        <div className={`flex items-center space-x-3 space-y-0 rounded-lg border p-4 cursor-pointer transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'}`}>
                          <RadioGroupItem value="card" id="card" />
                          <Label htmlFor="card" className="flex-1 flex items-center justify-between cursor-pointer">
                            <span className="font-medium">Credit Card</span>
                            <CreditCard className="w-5 h-5 text-muted-foreground" />
                          </Label>
                        </div>
                        
                        <div className={`flex items-center space-x-3 space-y-0 rounded-lg border p-4 cursor-pointer transition-colors ${paymentMethod === 'paypal' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'}`}>
                          <RadioGroupItem value="paypal" id="paypal" />
                          <Label htmlFor="paypal" className="flex-1 flex items-center justify-between cursor-pointer">
                            <span className="font-medium">PayPal</span>
                            <Wallet className="w-5 h-5 text-muted-foreground" />
                          </Label>
                        </div>

                        <div className={`flex items-center space-x-3 space-y-0 rounded-lg border p-4 cursor-pointer transition-colors ${paymentMethod === 'crypto' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'}`}>
                          <RadioGroupItem value="crypto" id="crypto" />
                          <Label htmlFor="crypto" className="flex-1 flex items-center justify-between cursor-pointer">
                            <span className="font-medium">Crypto</span>
                            <Bitcoin className="w-5 h-5 text-muted-foreground" />
                          </Label>
                        </div>
                      </RadioGroup>

                      {/* Fake Card Input - Only show if card is selected */}
                      {paymentMethod === 'card' && (
                        <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-2">
                          <div className="space-y-2">
                            <Label>Card Number</Label>
                            <Input placeholder="0000 0000 0000 0000" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Expiry Date</Label>
                              <Input placeholder="MM/YY" />
                            </div>
                            <div className="space-y-2">
                              <Label>CVC</Label>
                              <Input placeholder="123" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                  </CardContent>
                  <CardFooter className="bg-muted/10 border-t border-border/50 pt-6">
                    <Button 
                      type="submit" 
                      className="w-full h-12 text-base font-serif" 
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Processing..." : "Pay $99.00"}
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </motion.div>

          </div>
        </div>
      </main>
    </div>
  );
}
