import { useState, useEffect, useCallback } from "react";

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  likes: number;
  date: string;
  author: string;
}

const STORAGE_KEY = "narrativePosts";

const defaultPosts: BlogPost[] = [
  {
    id: "1",
    title: "The Art of Slow Living in a Fast World",
    content: "We live in an era where speed is prized above all else. But what happens when we intentionally slow down? I've been experimenting with taking more time for mundane tasks, and the results have been surprisingly profound...",
    imageUrl: "https://images.unsplash.com/photo-1505909182942-e2f09aee3e89?q=80&w=2072&auto=format&fit=crop",
    likes: 42,
    date: new Date().toISOString(),
    author: "Elena Rossi"
  },
  {
    id: "2",
    title: "Why We Write",
    content: "Writing isn't just about communicating ideas to others; it's about clarifying them for ourselves. Every time I sit down with a blank page, I discover thoughts I didn't know I had.",
    imageUrl: "https://images.unsplash.com/photo-1455390582262-044cdead2708?q=80&w=2073&auto=format&fit=crop",
    likes: 28,
    date: new Date(Date.now() - 86400000).toISOString(),
    author: "Marcus Chen"
  }
];

export function usePosts() {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPosts(JSON.parse(stored));
      } catch (e) {
        setPosts(defaultPosts);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPosts));
      }
    } else {
      setPosts(defaultPosts);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPosts));
    }
  }, []);

  const addPost = useCallback((post: Omit<BlogPost, "id" | "likes" | "date" | "author">) => {
    const newPost: BlogPost = {
      ...post,
      id: Math.random().toString(36).substring(2, 9),
      likes: 0,
      date: new Date().toISOString(),
      author: "Guest Writer" // Default since there's no real auth
    };
    
    setPosts(prev => {
      const updated = [newPost, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleLike = useCallback((id: string) => {
    setPosts(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          // Simple toggle logic: if it's already liked by this "user" we might decrement, 
          // but since we have no user state, we'll just increment it realistically or toggle between +1 and 0.
          // Let's implement a simple local 'likedPosts' tracking
          const likedPostsStr = localStorage.getItem("likedPosts") || "[]";
          const likedPosts: string[] = JSON.parse(likedPostsStr);
          const isLiked = likedPosts.includes(id);
          
          if (isLiked) {
            localStorage.setItem("likedPosts", JSON.stringify(likedPosts.filter(pid => pid !== id)));
            return { ...p, likes: p.likes > 0 ? p.likes - 1 : 0 };
          } else {
            localStorage.setItem("likedPosts", JSON.stringify([...likedPosts, id]));
            return { ...p, likes: p.likes + 1 };
          }
        }
        return p;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isLiked = useCallback((id: string) => {
    const likedPostsStr = localStorage.getItem("likedPosts") || "[]";
    const likedPosts: string[] = JSON.parse(likedPostsStr);
    return likedPosts.includes(id);
  }, []);

  return { posts, addPost, toggleLike, isLiked };
}
