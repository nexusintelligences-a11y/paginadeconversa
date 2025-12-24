import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFormContext } from '@/context/FormContext';
import { toast } from '@/hooks/use-toast';

export default function NewForm() {
  const navigate = useNavigate();
  const { createForm, user } = useFormContext();
  const [formName, setFormName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateForm = async () => {
    if (!formName.trim()) return;
    
    if (!user) {
      toast({
        title: 'Faça login',
        description: 'Você precisa estar logado para criar formulários.',
        variant: 'destructive',
      });
      navigate('/auth');
      return;
    }

    setIsCreating(true);
    try {
      const newForm = await createForm(formName);
      if (newForm) {
        navigate(`/forms/${newForm.id}/edit`);
      } else {
        toast({
          title: 'Erro',
          description: 'Não foi possível criar o formulário.',
          variant: 'destructive',
        });
      }
    } catch (err) {
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao criar o formulário.',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-8 max-w-lg mx-auto">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-8"
      >
        <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-display font-bold">Novo Formulário</h1>
          <p className="text-muted-foreground">Dê um nome ao seu formulário</p>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="formName">Nome do Formulário</Label>
            <Input
              id="formName"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Ex: Captura de Leads"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateForm()}
            />
          </div>
          
          <p className="text-sm text-muted-foreground">
            Você pode adicionar campos e personalizar o formulário depois no editor.
          </p>

          <Button 
            onClick={handleCreateForm} 
            disabled={!formName.trim() || isCreating} 
            className="w-full"
            size="lg"
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Criar Formulário
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
