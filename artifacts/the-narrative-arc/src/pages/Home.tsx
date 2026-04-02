import { useLocation } from "wouter";
import { useListPosts, getListPostsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, PenLine, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { PostCard } from "@/components/ui/PostCard";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";

function Carousel() {
  const { data: listPostsRes, isLoading } = useListPosts({ limit: 10 });
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", loop: true });

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[400px] rounded-xl" />
        ))}
      </div>
    );
  }

  const posts = listPostsRes?.posts || [];

  if (posts.length === 0) {
    return <p className="text-center text-muted-foreground">No featured stories yet.</p>;
  }

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-6">
          {posts.map((post) => (
            <div key={post.id} className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] md:flex-[0_0_33.333%] pl-6 first:pl-0">
              <PostCard post={post} />
            </div>
          ))}
        </div>
      </div>
      <Button 
        variant="outline" 
        size="icon" 
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full shadow-md bg-background/80 backdrop-blur-sm z-10"
        onClick={scrollPrev}
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <Button 
        variant="outline" 
        size="icon" 
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full shadow-md bg-background/80 backdrop-blur-sm z-10"
        onClick={scrollNext}
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}

export default function Home() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get("q") || "";

  const { data: searchRes, isLoading: searchLoading } = useListPosts({ q }, { query: { enabled: !!q, queryKey: getListPostsQueryKey({ q }) } });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {q ? (
          <section className="py-12 max-w-[1200px] mx-auto px-4 md:px-6">
            <h2 className="text-3xl font-serif font-bold mb-8 text-foreground">
              Search Results for "{q}"
            </h2>
            {searchLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-[350px] rounded-xl" />)}
              </div>
            ) : searchRes?.posts.length === 0 ? (
              <p className="text-muted-foreground text-lg text-center py-12">No stories found matching your search.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {searchRes?.posts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Hero Section */}
            <section className="relative py-20 md:py-32 overflow-hidden bg-background">
              <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative z-10 flex flex-col md:flex-row items-center gap-12">
                <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="flex-1 text-center md:text-left"
                >
                  <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 tracking-wide">
                    A Personal Publishing Platform
                  </span>
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-foreground leading-[1.1] mb-6">
                    Express Your Findings In The <span className="text-primary italic">Changing World.</span>
                  </h1>
                  <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed">
                    The Narrative Arc is a thoughtfully designed space for writers to share deep thoughts, long-form essays, and personal journals without distraction.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                    <Link href="/write">
                      <Button size="lg" className="w-full sm:w-auto text-base h-12 px-8 font-serif">
                        Start Writing
                      </Button>
                    </Link>
                    <Link href="/sponsored">
                      <Button variant="outline" size="lg" className="w-full sm:w-auto text-base h-12 px-8">
                        Explore Premium
                      </Button>
                    </Link>
                  </div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                  className="flex-1 w-full max-w-md md:max-w-none"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-2xl border-4 border-white">
                    <img 
                      src="/hero.png" 
                      alt="A writing desk with a classic typewriter" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Featured Carousel */}
            <section className="py-20 bg-muted/30 border-y border-border/50">
              <div className="max-w-[1200px] mx-auto px-4 md:px-6">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-3xl font-serif font-bold text-foreground">Featured Stories</h2>
                </div>
                <Carousel />
              </div>
            </section>

            {/* About Section */}
            <section id="about" className="py-24 bg-card">
              <div className="max-w-[1200px] mx-auto px-4 md:px-6">
                <div className="flex flex-col md:flex-row-reverse items-center gap-16">
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.7 }}
                    className="flex-1"
                  >
                    <h2 className="text-3xl md:text-5xl font-serif font-bold text-foreground mb-6">
                      Where thoughts find their <span className="text-secondary italic">form.</span>
                    </h2>
                    <div className="space-y-6 text-muted-foreground text-lg leading-relaxed">
                      <p>
                        In an age of fleeting content and endless scrolling, we built The Narrative Arc as a sanctuary for deliberate thought. 
                      </p>
                      <p>
                        We believe that the act of writing is not just about communication, but about discovery. Our platform strips away the noise, leaving you with a clean, elegant environment to explore your ideas and share them with an audience that values depth over brevity.
                      </p>
                      <p className="font-serif text-foreground/90 italic text-xl border-l-4 border-primary pl-6 py-2 my-8">
                        "Every great journey begins with a single word. We provide the canvas; you provide the soul."
                      </p>
                    </div>
                    <Link href="/write" className="inline-flex items-center gap-2 text-primary font-medium hover:text-primary/80 mt-4 group">
                      Begin your narrative <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.7 }}
                    className="flex-1 w-full"
                  >
                    <div className="relative aspect-[3/4] md:aspect-[4/5] rounded-lg overflow-hidden shadow-xl bg-muted">
                      <img 
                        src="/about.png" 
                        alt="Journal and pen" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
