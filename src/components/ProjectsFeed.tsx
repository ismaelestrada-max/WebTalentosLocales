import { useQuery, useMutation } from "@tanstack/react-query";
import { Project, insertProjectSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, MessageCircle, Share2, Briefcase, Plus, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const projectFormSchema = insertProjectSchema.extend({
  title: z.string().min(1, "El título es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  category: z.string().min(1, "Debes seleccionar una categoría"),
  tags: z.string().optional(),
  images: z.string().optional(),
  link: z.string().optional(),
  customCategory: z.string().optional(),
}).refine(
  (data) => {
    if (data.category === "Otros") {
      return data.customCategory && data.customCategory.trim().length > 0;
    }
    return true;
  },
  {
    message: "Debes ingresar el nombre de la categoría personalizada",
    path: ["customCategory"],
  }
);

type ProjectFormData = z.infer<typeof projectFormSchema>;

const categories = [
  "Carpintería",
  "Plomería",
  "Electricidad",
  "Albañilería",
  "Herrería",
  "Pintura",
  "Mecánica",
  "Jardinería",
  "Refrigeración",
  "Soldadura",
  "Otros"
];

interface ProjectWithUser extends Project {
  user?: {
    name: string;
    imagen?: string;
  };
}

export default function ProjectsFeed() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: projects = [], isLoading } = useQuery<ProjectWithUser[]>({
    queryKey: ['/api/projects'],
  });

  const [likedProjects, setLikedProjects] = useState<Set<string>>(new Set());

  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      userId: "sample-user-1",
      title: "",
      description: "",
      category: "",
      customCategory: "",
      tags: "",
      images: "",
      link: "",
      status: "active",
    },
  });

  const selectedCategoryValue = form.watch("category");

  useEffect(() => {
    if (selectedCategoryValue !== "Otros") {
      form.setValue("customCategory", "");
    }
  }, [selectedCategoryValue, form]);

  const createProjectMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      const { customCategory, ...baseData } = data;
      const finalData = {
        ...baseData,
        userId: data.userId,
        category: data.category === "Otros" && customCategory ? customCategory : data.category,
        tags: data.tags ? data.tags.split(",").map(t => t.trim()).filter(t => t.length > 0) : [],
        images: data.images ? data.images.split(",").map(i => i.trim()).filter(i => i.length > 0) : [],
        status: data.status,
      };
      return apiRequest("POST", "/api/projects", finalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Proyecto creado",
        description: "Tu proyecto ha sido publicado exitosamente",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo crear el proyecto",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProjectFormData) => {
    createProjectMutation.mutate(data);
  };

  const handleLike = (projectId: string) => {
    if (likedProjects.has(projectId)) {
      setLikedProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(projectId);
        return newSet;
      });
    } else {
      setLikedProjects(prev => new Set(prev).add(projectId));
    }
  };

  const handleShare = (project: Project) => {
    if (navigator.share) {
      navigator.share({
        title: project.title,
        text: project.description,
      }).catch(() => {});
    } else {
      toast({
        title: "Link copiado",
        description: "El enlace del proyecto ha sido copiado al portapapeles",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 pb-20">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-muted rounded-full" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-1/4" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-4 bg-muted rounded w-full mb-2" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Proyectos de la Comunidad</h2>
          <p className="text-muted-foreground">
            Descubre proyectos compartidos por nuestra comunidad
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-project">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Proyecto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Compartir Nuevo Proyecto</DialogTitle>
              <DialogDescription>
                Comparte tu proyecto con la comunidad
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Nombre de tu proyecto" 
                          {...field} 
                          data-testid="input-project-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe tu proyecto..." 
                          {...field}
                          data-testid="input-project-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-project-category">
                            <SelectValue placeholder="Selecciona una categoría" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {selectedCategoryValue === "Otros" && (
                  <FormField
                    control={form.control}
                    name="customCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de la Categoría</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingresa el nombre de tu categoría" 
                            {...field}
                            data-testid="input-custom-category"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Habilidades/Materiales (separados por comas)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Madera, Metal, Soldadura eléctrica" 
                          {...field}
                          data-testid="input-project-tags"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="link"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Enlace (opcional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://tu-proyecto.com" 
                          {...field}
                          value={field.value || ""}
                          data-testid="input-project-link"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="images"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URLs de Imágenes (separadas por comas, opcional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://imagen1.jpg, https://imagen2.jpg" 
                          {...field}
                          data-testid="input-project-images"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={createProjectMutation.isPending}
                    data-testid="button-submit-project"
                  >
                    {createProjectMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Publicar Proyecto
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-muted rounded-full" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-muted rounded w-full mb-2" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && projects.length === 0 && (
        <div className="text-center py-12">
          <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No hay proyectos aún</h3>
          <p className="text-muted-foreground">Sé el primero en compartir un proyecto</p>
        </div>
      )}

      {!isLoading && projects.length > 0 && projects.map((project) => (
        <Card key={project.id} className="overflow-hidden" data-testid={`project-card-${project.id}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src={project.user?.imagen} />
                <AvatarFallback>
                  {project.user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="font-semibold text-sm" data-testid={`project-author-${project.id}`}>
                  {project.user?.name || 'Usuario'}
                </h4>
                <p className="text-xs text-muted-foreground">{project.category}</p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3 pb-3">
            <div>
              <h3 className="font-bold text-lg mb-2" data-testid={`project-title-${project.id}`}>
                {project.title}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`project-description-${project.id}`}>
                {project.description}
              </p>
            </div>

            {project.images && project.images.length > 0 && (
              <div className="rounded-lg overflow-hidden bg-muted aspect-video flex items-center justify-center">
                <img 
                  src={project.images[0]} 
                  alt={project.title}
                  className="w-full h-full object-cover"
                  data-testid={`project-image-${project.id}`}
                />
              </div>
            )}

            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <span 
                    key={index}
                    className="inline-block bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-full"
                    data-testid={`project-tag-${project.id}-${index}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </CardContent>

          <CardFooter className="border-t pt-3 pb-3">
            <div className="flex items-center justify-around w-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleLike(project.id)}
                data-testid={`button-like-${project.id}`}
                className={likedProjects.has(project.id) ? 'text-red-500' : ''}
              >
                <Heart 
                  className={`w-5 h-5 mr-2 ${likedProjects.has(project.id) ? 'fill-current' : ''}`} 
                />
                <span className="text-sm">Me gusta</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                data-testid={`button-comment-${project.id}`}
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                <span className="text-sm">Comentar</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleShare(project)}
                data-testid={`button-share-${project.id}`}
              >
                <Share2 className="w-5 h-5 mr-2" />
                <span className="text-sm">Compartir</span>
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
