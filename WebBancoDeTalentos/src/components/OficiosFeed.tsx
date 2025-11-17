import { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OficioPost {
  id: string;
  profession: string;
  author: string;
  authorImage: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  timestamp: string;
}

const samplePosts: OficioPost[] = [
  {
    id: "1",
    profession: "Carpintería",
    author: "Carlos Ruiz",
    authorImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos",
    content: "Hoy terminé un proyecto increíble: una mesa de comedor hecha 100% de madera reciclada. El cliente quedó encantado con el acabado natural. 🪵",
    image: "https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?w=500&h=300&fit=crop",
    likes: 45,
    comments: 12,
    timestamp: "Hace 2 horas"
  },
  {
    id: "2",
    profession: "Electricidad",
    author: "Ana Flores",
    authorImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ana",
    content: "Consejo del día: Siempre verifica que el circuito esté apagado antes de trabajar. La seguridad es lo primero en nuestro oficio ⚡",
    likes: 78,
    comments: 23,
    timestamp: "Hace 5 horas"
  },
  {
    id: "3",
    profession: "Plomería",
    author: "Miguel Torres",
    authorImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Miguel",
    content: "Instalación completa de sistema de agua caliente solar. Cada vez más familias apuestan por la energía renovable. Gran día de trabajo! 💧",
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&h=300&fit=crop",
    likes: 56,
    comments: 18,
    timestamp: "Hace 1 día"
  },
  {
    id: "4",
    profession: "Soldadura",
    author: "Roberto García",
    authorImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Roberto",
    content: "Nueva estructura metálica para escalera exterior. El trabajo de precisión siempre da los mejores resultados. 🔥",
    image: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=500&h=300&fit=crop",
    likes: 92,
    comments: 31,
    timestamp: "Hace 1 día"
  },
  {
    id: "5",
    profession: "Pintura",
    author: "Lucía Mendoza",
    authorImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lucia",
    content: "Transformación completa de este departamento con colores neutros y detalles modernos. Antes y después espectacular 🎨",
    likes: 64,
    comments: 15,
    timestamp: "Hace 2 días"
  }
];

export default function OficiosFeed() {
  const { toast } = useToast();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const handleLike = (postId: string) => {
    if (likedPosts.has(postId)) {
      setLikedPosts(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    } else {
      setLikedPosts(prev => new Set(prev).add(postId));
    }
  };

  const handleComment = (post: OficioPost) => {
    toast({
      title: "Comentarios",
      description: `Ver ${post.comments} comentarios sobre este post`,
    });
  };

  const handleShare = (post: OficioPost) => {
    if (navigator.share) {
      navigator.share({
        title: `${post.author} - ${post.profession}`,
        text: post.content,
      }).catch(() => {});
    } else {
      toast({
        title: "Link copiado",
        description: "El enlace del post ha sido copiado al portapapeles",
      });
    }
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Briefcase className="w-6 h-6" />
          Comunidad de Oficios
        </h2>
        <p className="text-muted-foreground">
          Descubre el día a día de profesionales en oficios técnicos
        </p>
      </div>

      {samplePosts.map((post) => (
        <Card key={post.id} className="overflow-hidden" data-testid={`oficio-post-${post.id}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src={post.authorImage} alt={post.author} />
                <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold text-sm" data-testid={`text-author-${post.id}`}>
                  {post.author}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span data-testid={`text-profession-${post.id}`}>{post.profession}</span>
                  <span>•</span>
                  <span data-testid={`text-timestamp-${post.id}`}>{post.timestamp}</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pb-3">
            <p className="text-sm mb-3" data-testid={`text-content-${post.id}`}>
              {post.content}
            </p>
            {post.image && (
              <img
                src={post.image}
                alt={post.profession}
                className="w-full rounded-lg object-cover max-h-80"
                data-testid={`img-post-${post.id}`}
              />
            )}
          </CardContent>

          <CardFooter className="pt-3 border-t">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike(post.id)}
                  className={likedPosts.has(post.id) ? "text-red-500" : ""}
                  data-testid={`button-like-${post.id}`}
                >
                  <Heart className={`w-4 h-4 mr-1 ${likedPosts.has(post.id) ? "fill-current" : ""}`} />
                  <span className="text-xs">
                    {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                  </span>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleComment(post)}
                  data-testid={`button-comment-${post.id}`}
                >
                  <MessageCircle className="w-4 h-4 mr-1" />
                  <span className="text-xs">{post.comments}</span>
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleShare(post)}
                data-testid={`button-share-${post.id}`}
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
