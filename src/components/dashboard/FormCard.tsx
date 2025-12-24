import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, BarChart3, MoreVertical, ExternalLink, Copy, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Form } from '@/types/form';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface FormCardProps {
  form: Form;
  index: number;
  onDelete?: (id: string) => void;
}

export function FormCard({ form, index, onDelete }: FormCardProps) {
  const navigate = useNavigate();

  const statusStyles = {
    draft: 'bg-muted text-muted-foreground',
    published: 'bg-success/10 text-success border-success/20',
    archived: 'bg-warning/10 text-warning border-warning/20',
  };

  const statusLabels = {
    draft: 'Rascunho',
    published: 'Publicado',
    archived: 'Arquivado',
  };

  const conversionRate = form.viewsCount > 0 
    ? ((form.submissionsCount / form.viewsCount) * 100).toFixed(1) 
    : 0;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`);
    toast({
      title: 'Link copiado!',
      description: 'O link do formulário foi copiado para a área de transferência.',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-card border border-border rounded-xl p-5 hover:shadow-lg hover:border-primary/30 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: `${form.theme.primaryColor}20`, color: form.theme.primaryColor }}
          >
            📝
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">
              {form.title}
            </h3>
            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
              /f/{form.slug}
            </p>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs", statusStyles[form.status])}>
          {statusLabels[form.status]}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-secondary/50 rounded-lg">
          <p className="text-lg font-semibold">{form.viewsCount.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Views</p>
        </div>
        <div className="text-center p-2 bg-secondary/50 rounded-lg">
          <p className="text-lg font-semibold">{form.submissionsCount.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Respostas</p>
        </div>
        <div className="text-center p-2 bg-success/10 rounded-lg">
          <p className="text-lg font-semibold text-success">{conversionRate}%</p>
          <p className="text-xs text-muted-foreground">Conversão</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/f/${form.slug}`)}
        >
          <Eye className="w-4 h-4 mr-1" />
          Ver
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/forms/${form.id}/edit`)}
        >
          <Edit className="w-4 h-4 mr-1" />
          Editar
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/forms/${form.id}/analytics`)}
        >
          <BarChart3 className="w-4 h-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleCopyLink}>
              <Copy className="w-4 h-4 mr-2" />
              Copiar link
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(`/f/${form.slug}`, '_blank')}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir em nova aba
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive focus:text-destructive"
              onClick={() => onDelete?.(form.id)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}
