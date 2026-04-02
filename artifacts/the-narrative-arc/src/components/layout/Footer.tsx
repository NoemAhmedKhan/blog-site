import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer id="contact" className="bg-accent text-accent-foreground pt-16 pb-8 mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-white text-accent rounded-sm flex items-center justify-center font-serif font-bold text-xl leading-none">
                N
              </div>
              <span className="font-serif font-bold text-xl text-white">The Narrative Arc</span>
            </Link>
            <p className="text-accent-foreground/80 text-sm leading-relaxed mb-6">
              A personal publishing platform where writers can share their thoughts and explore the changing world.
            </p>
          </div>

          <div className="md:col-span-1">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Explore</h4>
            <ul className="space-y-3">
              <li><Link href="/" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/write" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Write Blog</Link></li>
              <li><Link href="/sponsored" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Sponsored Posts</Link></li>
            </ul>
          </div>

          <div className="md:col-span-1">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Legal</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-sm text-accent-foreground/80 hover:text-white transition-colors">Cookie Policy</a></li>
              <li className="text-sm text-accent-foreground/80 pt-2">hello@thenarrativearc.com</li>
            </ul>
          </div>

          <div className="md:col-span-1">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Newsletter</h4>
            <p className="text-sm text-accent-foreground/80 mb-4">
              Get the latest stories delivered to your inbox every week.
            </p>
            <form className="space-y-2" onSubmit={(e) => e.preventDefault()}>
              <Input 
                type="email" 
                placeholder="Your email address" 
                className="bg-accent-foreground/10 border-accent-foreground/20 text-white placeholder:text-accent-foreground/50 focus-visible:ring-white"
              />
              <Button className="w-full bg-white text-accent hover:bg-white/90 font-medium">
                Subscribe
              </Button>
            </form>
          </div>

        </div>

        <div className="border-t border-accent-foreground/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-accent-foreground/60">
            &copy; {new Date().getFullYear()} The Narrative Arc. All rights reserved.
          </p>
          <p className="text-sm text-accent-foreground/60 font-serif italic">
            Express Your Findings In The Changing World.
          </p>
        </div>
      </div>
    </footer>
  );
}
