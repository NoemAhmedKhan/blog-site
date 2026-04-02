import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Search, User, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about", isAnchor: true },
    { label: "Write", href: "/write", icon: <PenSquare className="w-4 h-4 mr-2" /> },
    { label: "Sponsored", href: "/sponsored" },
    { label: "Contact", href: "/#contact", isAnchor: true },
  ];

  const handleNavClick = (isAnchor?: boolean, href?: string) => {
    setIsMobileMenuOpen(false);
    if (isAnchor && href) {
      setTimeout(() => {
        const id = href.split("#")[1];
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  };

  useEffect(() => {
    if (debouncedSearch && location !== "/search") {
      setLocation(`/?q=${encodeURIComponent(debouncedSearch)}`);
    } else if (!debouncedSearch && location.startsWith("/?q=")) {
      setLocation("/");
    }
  }, [debouncedSearch, location, setLocation]);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border shadow-sm">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        
        <Link href="/" className="flex items-center gap-2" onClick={() => handleNavClick()}>
          <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center text-primary-foreground font-serif font-bold text-xl leading-none">
            N
          </div>
          <span className="font-serif font-bold text-xl text-foreground hidden sm:block">The Narrative Arc</span>
        </Link>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-6 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search stories..." 
            className="pl-9 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link 
              key={link.label} 
              href={link.href}
              className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors flex items-center"
              onClick={() => handleNavClick(link.isAnchor, link.href)}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4 ml-4">
          <Link href="/admin/login">
            <Button variant="outline" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <User className="w-4 h-4" />
              Login
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-border py-4 px-4 shadow-lg flex flex-col gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search stories..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {navLinks.map((link) => (
            <Link 
              key={link.label} 
              href={link.href}
              className="flex items-center text-base font-medium text-foreground py-2 border-b border-border/50"
              onClick={() => handleNavClick(link.isAnchor, link.href)}
            >
              {link.icon}
              <span className={link.icon ? "ml-2" : ""}>{link.label}</span>
            </Link>
          ))}
          <div className="flex items-center gap-4 mt-2">
            <Link href="/admin/login" className="w-full">
              <Button variant="outline" className="w-full gap-2 justify-center">
                <User className="w-4 h-4" />
                Login
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
