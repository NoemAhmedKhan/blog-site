import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListPosts } from "@workspace/api-client-react";
import { PostCard } from "@/components/ui/PostCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Sparkles, Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Sponsored() {
  const { data: postsData, isLoading } = useListPosts({ limit: 100 });

  const allPosts = postsData?.posts || [];

  const sponsored = allPosts
    .filter(p => p.type === "sponsored")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const normal = allPosts
    .filter(p => p.type !== "sponsored")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const sortedPosts = [...sponsored, ...normal];

  const newestSponsoredId = sponsored[0]?.id;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />

      <div className="bg-accent text-accent-foreground py-3 px-4 relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400">
              <Crown className="w-4 h-4" />
            </div>
            <p className="font-medium text-sm md:text-base">
              Get more reach with <span className="font-bold text-yellow-400">Narrative Premium</span>
            </p>
          </div>
          <Link href="/write">
            <Button variant="secondary" size="sm" className="bg-white text-accent hover:bg-white/90 whitespace-nowrap">
              Submit Sponsored Post
            </Button>
          </Link>
        </div>
      </div>

      <main className="flex-1 py-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
              <Sparkles className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-4">All Stories</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Sponsored stories appear first, followed by all published posts — newest first within each group.
            </p>
          </motion.div>

          <div className="mb-8 border-b border-border pb-4 flex items-center justify-between">
            <h2 className="text-2xl font-serif font-bold text-foreground">
              Posted Stories
            </h2>
            {sponsored.length > 0 && (
              <div className="flex items-center gap-1.5 text-sm text-yellow-600 font-medium">
                <Crown className="w-4 h-4" />
                {sponsored.length} sponsored
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-[350px] rounded-xl" />)}
            </div>
          ) : sortedPosts.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-lg border border-border/50">
              <p className="text-muted-foreground text-lg">No stories published yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sortedPosts.map((post) => {
                const isNewestSponsored = post.id === newestSponsoredId;
                const isSponsored = post.type === "sponsored";
                return (
                  <div key={post.id} className="relative group h-full">
                    {isSponsored && (
                      <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/20 via-primary/20 to-yellow-400/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
                    )}
                    <div className="relative h-full bg-card rounded-xl">
                      {isNewestSponsored && (
                        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow-md">
                          <Crown className="w-3 h-3" /> Featured
                        </div>
                      )}
                      <PostCard post={post} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
