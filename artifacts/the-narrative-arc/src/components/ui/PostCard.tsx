import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { PostSummary } from "@workspace/api-client-react";

interface PostCardProps {
  post: PostSummary;
  index?: number;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/post/${post.id}`}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-border group cursor-pointer flex flex-col bg-card">
        <div className="relative aspect-video overflow-hidden bg-muted">
          {post.imageUrl ? (
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-secondary/10">
              <span className="font-serif text-4xl text-primary/20 font-bold">N</span>
            </div>
          )}
          {post.type === "sponsored" && (
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-sm font-medium shadow-sm">
                Sponsored
              </Badge>
            </div>
          )}
        </div>
        <CardContent className="flex-1 p-5">
          <p className="text-xs text-muted-foreground mb-3">
            {format(new Date(post.createdAt), "MMMM d, yyyy")}
          </p>
          <h3 className="font-serif text-xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
            {post.snippet}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
