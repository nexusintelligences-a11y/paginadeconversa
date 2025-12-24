import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormCard } from '@/components/dashboard/FormCard';
import { useFormContext } from '@/context/FormContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { forms, deleteForm } = useFormContext();

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold"
          >
            Meus Formulários
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground mt-1"
          >
            {forms.length} formulário{forms.length !== 1 ? 's' : ''} criado{forms.length !== 1 ? 's' : ''}
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button 
            size="lg"
            onClick={() => navigate('/forms/new')}
            className="gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Formulário
          </Button>
        </motion.div>
      </div>

      {/* Forms Grid */}
      {forms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {forms.map((form, index) => (
            <FormCard
              key={form.id}
              form={form}
              index={index}
              onDelete={deleteForm}
            />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-card rounded-xl border border-border"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
            <FileText className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-display font-semibold mb-2">Nenhum formulário ainda</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Crie seu primeiro formulário conversacional e comece a capturar leads!
          </p>
          <Button onClick={() => navigate('/forms/new')} size="lg" className="gap-2">
            <Plus className="w-5 h-5" />
            Criar Primeiro Formulário
          </Button>
        </motion.div>
      )}
    </div>
  );
}
