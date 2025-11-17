import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProjectSchema } from "@shared/schema";
import type { Project, Talent } from "@shared/schema";
import { z } from "zod";
import { Plus, ExternalLink, Loader2, Briefcase, User, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const projectFormSchema = insertProjectSchema.extend({
  tags: z.string().optional(),
  images: z.string().optional(),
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

interface ProjectWithTalent extends Project {
  talent?: Talent;
}

export default function ProjectsSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects", searchQuery, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (selectedCategory && selectedCategory !== "all") params.append("category", selectedCategory);
      const response = await fetch(`/api/projects?${params}`);
      if (!response.ok) throw new Error("Error obteniendo proyectos");
      return response.json();
    },
  });

  const { data: talents } = useQuery<Talent[]>({
    queryKey: ["/api/talents"],
  });

  const projectsWithTalents: ProjectWithTalent[] = (projects || []).map(project => {
    const talent = talents?.find(t => t.id === project.talentId);
    return { ...project, talent };
  });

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

  // Limpiar customCategory cuando se cambia a una categoría diferente de "Otros"
  useEffect(() => {
    if (selectedCategoryValue !== "Otros") {
      form.setValue("customCategory", "");
    }
  }, [selectedCategoryValue, form]);

  const createProjectMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      const projectData = {
        ...data,
        category: data.category === "Otros" && data.customCategory ? data.customCategory : data.category,
        tags: data.tags ? data.tags.split(",").map(t => t.trim()) : [],
        images: data.images ? data.images.split(",").map(i => i.trim()) : [],
      };
      // Remove customCategory from the final data
      const { customCategory, ...finalData } = projectData;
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

  return (
    <div className="mt-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2" data-testid="text-projects-title">
            <Briefcase className="w-7 h-7" />
            Proyectos de la Comunidad
          </h2>
          <p className="text-muted-foreground" data-testid="text-projects-description">
            Conoce trabajos y emprendimientos de profesionales en oficios técnicos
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar proyectos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-projects"
            />
          </div>
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[200px]" data-testid="select-filter-category">
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-40 bg-muted rounded mb-4"></div>
                <div className="h-3 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : projectsWithTalents && projectsWithTalents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsWithTalents.map((project) => (
            <Card key={project.id} className="flex flex-col hover:shadow-lg transition-shadow" data-testid={`card-project-${project.id}`}>
              <CardHeader>
                <CardTitle className="line-clamp-1" data-testid={`text-project-title-${project.id}`}>
                  {project.title}
                </CardTitle>
                <CardDescription data-testid={`text-project-category-${project.id}`}>
                  {project.category}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                {project.images && project.images.length > 0 && (
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    className="w-full h-40 object-cover rounded-md mb-4"
                    data-testid={`img-project-${project.id}`}
                  />
                )}
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4" data-testid={`text-project-description-${project.id}`}>
                  {project.description}
                </p>
                {project.talent && (
                  <div className="flex items-center gap-2 mb-4 p-2 bg-muted/50 rounded-md" data-testid={`talent-info-${project.id}`}>
                    <User className="w-4 h-4 text-muted-foreground" />
                    <div className="text-xs">
                      <p className="font-medium text-foreground">{project.talent.nombre}</p>
                      <p className="text-muted-foreground">{project.talent.oficio}</p>
                    </div>
                  </div>
                )}
                {project.tags && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {project.tags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary" data-testid={`badge-project-tag-${project.id}-${idx}`}>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                {project.link && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    asChild
                    data-testid={`button-view-project-${project.id}`}
                  >
                    <a href={project.link} target="_blank" rel="noopener noreferrer">
                      Ver Proyecto
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground" data-testid="text-no-projects">
              No se encontraron proyectos
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
