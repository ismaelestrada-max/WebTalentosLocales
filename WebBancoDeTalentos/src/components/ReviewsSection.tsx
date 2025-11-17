import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Review {
  id: string;
  talentId: string;
  employerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  employer?: {
    name: string;
    imagen?: string;
  };
}

interface ReviewsSectionProps {
  talentId: string;
  currentUserId: string;
  userType: string;
}

export default function ReviewsSection({ talentId, currentUserId, userType }: ReviewsSectionProps) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: [`/api/reviews/talent/${talentId}`],
  });

  const createReviewMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reviews", {
        talentId,
        employerId: currentUserId,
        rating,
        comment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/talent/${talentId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/talents"] });
      toast({
        title: "Reseña publicada",
        description: "Tu reseña ha sido publicada exitosamente",
      });
      setShowForm(false);
      setComment("");
      setRating(5);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo publicar la reseña",
        variant: "destructive",
      });
    },
  });

  const renderStars = (count: number, interactive: boolean = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= count
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300 dark:text-gray-600"
            } ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
            onClick={() => interactive && setRating(star)}
            data-testid={interactive ? `star-input-${star}` : `star-display-${star}`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Cargando reseñas...</div>;
  }

  const avgRating = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span data-testid="text-reviews-title">
              Reseñas ({reviews.length})
            </span>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold" data-testid="text-avg-rating">
                  {avgRating.toFixed(1)}
                </span>
                {renderStars(Math.round(avgRating))}
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {userType === "employer" && !showForm && (
            <Button
              onClick={() => setShowForm(true)}
              className="w-full"
              data-testid="button-write-review"
            >
              Escribir una reseña
            </Button>
          )}

          {showForm && (
            <Card className="bg-secondary/30">
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Calificación
                  </label>
                  {renderStars(rating, true)}
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Comentario
                  </label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Comparte tu experiencia..."
                    rows={4}
                    data-testid="input-review-comment"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => createReviewMutation.mutate()}
                    disabled={!comment.trim() || createReviewMutation.isPending}
                    data-testid="button-submit-review"
                  >
                    {createReviewMutation.isPending ? "Publicando..." : "Publicar"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setComment("");
                      setRating(5);
                    }}
                    data-testid="button-cancel-review"
                  >
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {reviews.length === 0 ? (
            <p className="text-muted-foreground text-center py-8" data-testid="text-no-reviews">
              No hay reseñas aún. ¡Sé el primero en dejar una!
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review.id} data-testid={`card-review-${review.id}`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <img
                        src={review.employer?.imagen || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.employer?.name || "User")}`}
                        alt={review.employer?.name}
                        className="w-12 h-12 rounded-full"
                        data-testid={`img-reviewer-${review.id}`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold" data-testid={`text-reviewer-name-${review.id}`}>
                            {review.employer?.name}
                          </h4>
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-muted-foreground" data-testid={`text-review-comment-${review.id}`}>
                          {review.comment}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2" data-testid={`text-review-date-${review.id}`}>
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
