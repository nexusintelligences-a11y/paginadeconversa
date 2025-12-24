import { motion } from 'framer-motion';
import { BarChart3, Eye, MousePointerClick, CheckCircle, TrendingUp } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { useFormContext } from '@/context/FormContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';

export default function Analytics() {
  const { forms } = useFormContext();
  const [selectedFormId, setSelectedFormId] = useState<string>('all');

  // Calculate stats
  const filteredForms = selectedFormId === 'all' 
    ? forms 
    : forms.filter(f => f.id === selectedFormId);

  const totalViews = filteredForms.reduce((acc, form) => acc + form.viewsCount, 0);
  const totalSubmissions = filteredForms.reduce((acc, form) => acc + form.submissionsCount, 0);
  const totalStarts = Math.round(totalViews * 0.72);
  const conversionRate = totalViews > 0 
    ? ((totalSubmissions / totalViews) * 100).toFixed(1) 
    : '0';

  const selectedForm = forms.find(f => f.id === selectedFormId);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold flex items-center gap-3"
          >
            <BarChart3 className="w-8 h-8 text-primary" />
            Analytics
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground mt-1"
          >
            Acompanhe o desempenho dos seus formulários
          </motion.p>
        </div>

        {/* Form Filter */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Select value={selectedFormId} onValueChange={setSelectedFormId}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Selecione um formulário" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os formulários</SelectItem>
              {forms.map(form => (
                <SelectItem key={form.id} value={form.id}>
                  {form.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Visualizações"
          value={totalViews.toLocaleString()}
          subtitle="Total de acessos"
          icon={Eye}
          trend={{ value: 12, isPositive: true }}
          delay={0}
        />
        <StatCard
          title="Iniciaram"
          value={totalStarts.toLocaleString()}
          subtitle="Começaram a preencher"
          icon={MousePointerClick}
          trend={{ value: 8, isPositive: true }}
          variant="primary"
          delay={0.1}
        />
        <StatCard
          title="Completaram"
          value={totalSubmissions.toLocaleString()}
          subtitle="Enviaram o formulário"
          icon={CheckCircle}
          trend={{ value: 15, isPositive: true }}
          variant="success"
          delay={0.2}
        />
        <StatCard
          title="Taxa de Conversão"
          value={`${conversionRate}%`}
          subtitle="Views → Respostas"
          icon={TrendingUp}
          variant="success"
          delay={0.3}
        />
      </div>

      {/* Conversion Funnel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <h2 className="text-lg font-display font-semibold mb-6">Funil de Conversão</h2>
        
        <div className="space-y-4">
          {/* Views */}
          <div className="flex items-center gap-4">
            <div className="w-32 text-sm font-medium">Visualizações</div>
            <div className="flex-1 bg-secondary rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="h-full bg-primary rounded-full flex items-center justify-end pr-3"
              >
                <span className="text-xs font-medium text-primary-foreground">
                  {totalViews.toLocaleString()} (100%)
                </span>
              </motion.div>
            </div>
          </div>

          {/* Starts */}
          <div className="flex items-center gap-4">
            <div className="w-32 text-sm font-medium">Iniciaram</div>
            <div className="flex-1 bg-secondary rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '72%' }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="h-full bg-primary/80 rounded-full flex items-center justify-end pr-3"
              >
                <span className="text-xs font-medium text-primary-foreground">
                  {totalStarts.toLocaleString()} (72%)
                </span>
              </motion.div>
            </div>
          </div>

          {/* Completions */}
          <div className="flex items-center gap-4">
            <div className="w-32 text-sm font-medium">Completaram</div>
            <div className="flex-1 bg-secondary rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${conversionRate}%` }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="h-full bg-success rounded-full flex items-center justify-end pr-3"
              >
                <span className="text-xs font-medium text-success-foreground">
                  {totalSubmissions.toLocaleString()} ({conversionRate}%)
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Per Form Stats */}
      {forms.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-card border border-border rounded-xl p-6"
        >
          <h2 className="text-lg font-display font-semibold mb-4">Por Formulário</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Formulário</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Views</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Respostas</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Conversão</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {forms.map(form => {
                  const rate = form.viewsCount > 0 
                    ? ((form.submissionsCount / form.viewsCount) * 100).toFixed(1) 
                    : '0';
                  return (
                    <tr key={form.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-medium">{form.title}</div>
                        <div className="text-xs text-muted-foreground">/f/{form.slug}</div>
                      </td>
                      <td className="text-center py-3 px-4">{form.viewsCount.toLocaleString()}</td>
                      <td className="text-center py-3 px-4">{form.submissionsCount.toLocaleString()}</td>
                      <td className="text-center py-3 px-4">
                        <span className="text-success font-medium">{rate}%</span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          form.status === 'published' 
                            ? 'bg-success/10 text-success' 
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {form.status === 'published' ? 'Publicado' : 'Rascunho'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
