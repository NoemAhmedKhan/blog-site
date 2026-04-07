import { useState, useEffect, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PenTool, Upload, Link as LinkIcon, Info, CheckCircle2, Clock } from "lucide-react";
import { useCreatePost, useListPosts } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PostCard } from "@/components/ui/PostCard";

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  content: z.string().min(20, "Content must be at least 20 characters"),
  authorName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  type: z.enum(["normal", "sponsored"]),
  imageUrl: z.string().optional(),
  orderId: z.string().optional(),
  paymentMethod: z.string().optional(),
  transactionId: z.string().optional(),
  receiptUrl: z.string().optional(),
  accountTitle: z.string().optional(),
  phoneNo: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Write() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const createPostMutation = useCreatePost();
  const { data: postsData } = useListPosts({ limit: 6 });

  const [imageTab, setImageTab] = useState<"upload" | "url">("url");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedPaymentMethod, setSubmittedPaymentMethod] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<ReCAPTCHA>(null);
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      authorName: "",
      email: "",
      type: "normal",
      imageUrl: "",
      orderId: crypto.randomUUID(),
      paymentMethod: "payoneer",
      transactionId: "",
      receiptUrl: "",
      accountTitle: "",
      phoneNo: "",
    },
  });

  const postType = form.watch("type");
  const paymentMethod = form.watch("paymentMethod");

  useEffect(() => {
    if (postType === "sponsored" && !form.getValues("orderId")) {
      form.setValue("orderId", crypto.randomUUID());
    }
  }, [postType, form]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      form.setValue("imageUrl", data.url);
      toast({ title: "Image uploaded successfully" });
    } catch {
      toast({ title: "Image upload failed", variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      form.setValue("receiptUrl", data.url);
      toast({ title: "Receipt uploaded successfully" });
    } catch {
      toast({ title: "Receipt upload failed", variant: "destructive" });
    }
  };

  const onSubmit = (data: FormValues) => {
    if (data.type === "sponsored") {
      if (!data.authorName || !data.email) {
        toast({ title: "Full Name and Email are required", variant: "destructive" });
        return;
      }
      if (data.paymentMethod === "jazzcash" || data.paymentMethod === "easypaisa") {
        if (!data.accountTitle) {
          toast({ title: "Account Title is required", variant: "destructive" });
          return;
        }
        if (!data.phoneNo) {
          toast({ title: "Phone Number is required", variant: "destructive" });
          return;
        }
        if (!data.transactionId) {
          toast({ title: "Transaction ID is required", variant: "destructive" });
          return;
        }
        if (!data.receiptUrl) {
          toast({ title: "Receipt upload is required", variant: "destructive" });
          return;
        }
      }
    }

    const paymentMethodValue = data.paymentMethod || "";
    const emailValue = data.email;

    createPostMutation.mutate({ data }, {
      onSuccess: () => {
        setSubmittedPaymentMethod(paymentMethodValue);
        setSubmittedEmail(emailValue);
        setSubmitted(true);
      },
      onError: () => {
        toast({ title: "Failed to submit post", variant: "destructive" });
      }
    });
  };

  if (submitted) {
    const isPayoneer = submittedPaymentMethod === "payoneer";
    return (
      <div className="min-h-[100dvh] flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <Card className="w-full max-w-lg border-border/60 shadow-lg text-center">
            <CardContent className="p-10 space-y-6">
              {isPayoneer ? (
                <>
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                    <Clock className="w-8 h-8 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Payment Request Received</h2>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    We will send your payment request to <strong className="text-foreground">{submittedEmail}</strong> within 5–10 minutes.
                  </p>
                  <p className="text-sm text-muted-foreground">Your post will be published once payment is verified by admin.</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Submission Received</h2>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    Your post will be approved very soon.
                  </p>
                  <p className="text-sm text-muted-foreground">Our team is reviewing your payment and will publish your post shortly.</p>
                </>
              )}
              <Button onClick={() => setLocation("/")} className="w-full" variant="outline">
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 py-12 px-4 md:px-6">
        <div className="max-w-[800px] mx-auto mb-20">
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
              <PenTool className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Write a Story</h1>
            <p className="text-lg text-muted-foreground">Share your insights, essays, or narratives with our readers.</p>
            <p className="text-sm text-muted-foreground mt-2">All posts require admin approval before publishing.</p>
          </div>

          <Card className="border-border/60 shadow-lg">
            <CardContent className="p-6 md:p-10">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                  {/* Author info */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="authorName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name <span className="text-destructive">*</span></FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address <span className="text-destructive">*</span></FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="jane@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="An Intriguing Title..." className="text-lg font-serif" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Cover Image */}
                  <div className="space-y-3">
                    <Label>Cover Image</Label>
                    <Tabs value={imageTab} onValueChange={(v) => setImageTab(v as "upload" | "url")} className="w-full">
                      <TabsList className="grid w-full grid-cols-2 max-w-md">
                        <TabsTrigger value="url"><LinkIcon className="w-4 h-4 mr-2" /> URL</TabsTrigger>
                        <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2" /> Upload File</TabsTrigger>
                      </TabsList>
                      <TabsContent value="url" className="mt-4">
                        <FormField
                          control={form.control}
                          name="imageUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input placeholder="https://example.com/image.jpg" {...field} value={field.value || ""} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                      <TabsContent value="upload" className="mt-4">
                        <div className="flex items-center gap-4">
                          <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} />
                          {uploadingImage && <span className="text-sm text-muted-foreground animate-pulse">Uploading...</span>}
                        </div>
                        {form.watch("imageUrl") && imageTab === "upload" && (
                          <div className="mt-2 text-sm text-green-600">Image uploaded successfully!</div>
                        )}
                      </TabsContent>
                    </Tabs>
                  </div>

                  {/* Content */}
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Write your story here... (Markdown supported)"
                            className="min-h-[300px] font-serif text-base resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Post Type */}
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Post Type</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl><RadioGroupItem value="normal" /></FormControl>
                              <FormLabel className="font-normal cursor-pointer">Normal Post (Free)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl><RadioGroupItem value="sponsored" /></FormControl>
                              <FormLabel className="font-normal cursor-pointer text-primary font-medium">
                                Sponsored Post ($1 Premium Reach)
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Sponsored Payment Section */}
                  {postType === "sponsored" && (
                    <div className="bg-muted/30 p-6 rounded-lg border border-border/60 space-y-6">
                      <h3 className="font-serif text-xl font-bold">Payment Details</h3>

                      {/* Order ID */}
                      <FormField
                        control={form.control}
                        name="orderId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Order ID</FormLabel>
                            <FormControl>
                              <Input {...field} disabled className="bg-muted/50 font-mono text-sm" />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {/* Payment Method */}
                      <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payment Method <span className="text-destructive">*</span></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select payment method" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="payoneer">Payoneer</SelectItem>
                                <SelectItem value="jazzcash">JazzCash</SelectItem>
                                <SelectItem value="easypaisa">EasyPaisa</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* ── PAYONEER ── */}
                      {paymentMethod === "payoneer" && (
                        <div className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="authorName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Full Name <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input placeholder="Jane Doe" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input type="email" placeholder="jane@example.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-medium">Amount</Label>
                            <Input value="$1.00" disabled className="mt-2 bg-muted/50 font-mono font-bold text-primary w-32" />
                          </div>
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3 text-sm text-blue-800">
                            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <p>We will send your payment request to <strong>{form.watch("email") || "your email"}</strong> within 5–10 minutes.</p>
                          </div>
                        </div>
                      )}

                      {/* ── JAZZCASH / EASYPAISA ── */}
                      {(paymentMethod === "jazzcash" || paymentMethod === "easypaisa") && (
                        <div className="space-y-6">
                          {/* Receiver info */}
                          <Card className="bg-background border-primary/20">
                            <CardContent className="p-4 space-y-2 text-sm">
                              <p className="font-semibold mb-2">
                                Send $1 equivalent via {paymentMethod === "jazzcash" ? "JazzCash" : "EasyPaisa"}:
                              </p>
                              <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Receiver Name:</span>
                                <span className="font-medium">Noem Ahmed Khan</span>
                              </div>
                              <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Account Number:</span>
                                <span className="font-medium font-mono">03151144038</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Amount:</span>
                                <span className="font-bold text-primary">$1.00</span>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Sender's account details */}
                          <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="accountTitle"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Account Title <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input placeholder="Your account name" {...field} value={field.value || ""} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="phoneNo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Phone No <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input placeholder="03XXXXXXXXX" {...field} value={field.value || ""} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          {/* Transaction proof */}
                          <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="transactionId"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Transaction ID <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input placeholder="Enter Transaction ID" {...field} value={field.value || ""} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <div className="space-y-2">
                              <Label>
                                Upload Receipt <span className="text-destructive">*</span>
                              </Label>
                              <Input type="file" accept="image/*,application/pdf" onChange={handleReceiptUpload} />
                              {form.watch("receiptUrl") && (
                                <p className="text-xs text-green-600 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Receipt attached
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end pt-4 border-t border-border/40">
                    <Button
                      type="submit"
                      size="lg"
                      className="font-serif px-10 text-lg h-12"
                      disabled={createPostMutation.isPending}
                    >
                      {createPostMutation.isPending
                        ? "Submitting..."
                        : postType === "sponsored"
                          ? paymentMethod === "payoneer"
                            ? "Submit Post"
                            : "Submit with Payment"
                          : "Submit Post"
                      }
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {postsData && postsData.posts.length > 0 && (
          <div className="max-w-[1200px] mx-auto mt-24">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Recent Stories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {postsData.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
