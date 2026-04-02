import { useGetPost } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export default function PostDetail() {
  const { id } = useParams();
  const { data: post, isLoading, error } = useGetPost(Number(id), { query: { enabled: !!id, queryKey: [`/api/posts/${id}`] } });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 max-w-[800px] mx-auto w-full px-4 md:px-6 py-12">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-[400px] w-full rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        ) : error || !post ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-2">Story not found</h2>
            <p className="text-muted-foreground">The story you're looking for doesn't exist or has been removed.</p>
          </div>
        ) : (
          <article className="prose prose-lg dark:prose-invert max-w-none">
            <header className="mb-10 text-center not-prose">
              {post.type === "sponsored" && (
                <span className="inline-block py-1 px-3 mb-4 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-wider">
                  Sponsored
                </span>
              )}
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6 leading-tight">
                {post.title}
              </h1>
              <div className="flex items-center justify-center gap-4 text-muted-foreground">
                <span className="font-medium text-foreground">{post.authorName}</span>
                <span>•</span>
                <span>{format(new Date(post.createdAt), "MMMM d, yyyy")}</span>
              </div>
            </header>

            {post.imageUrl && (
              <figure className="mb-12 not-prose">
                <img 
                  src={post.imageUrl} 
                  alt={post.title}
                  className="w-full rounded-xl object-cover aspect-[2/1] shadow-md"
                />
              </figure>
            )}

            <div className="whitespace-pre-wrap leading-relaxed text-foreground/90 font-serif">
              {post.content}
            </div>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}
