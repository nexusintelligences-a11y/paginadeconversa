import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Eye, 
  Smartphone, 
  Monitor, 
  Copy, 
  ExternalLink,
  Palette,
  Layers,
  ChevronDown,
  FileText,
  Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FieldCard } from '@/components/editor/FieldCard';
import { AddFieldPanel } from '@/components/editor/AddFieldPanel';
import { FieldConfigModal } from '@/components/editor/FieldConfigModal';
import { WelcomeMessageModal } from '@/components/editor/WelcomeMessageModal';
import { ThemePanel } from '@/components/editor/ThemePanel';
import { TemplatePanel } from '@/components/editor/TemplatePanel';
import { FormPreview } from '@/components/preview/FormPreview';
import { useFormContext } from '@/context/FormContext';
import { FormField, FieldType, fieldTypeLabels } from '@/types/form';
import { toast } from '@/hooks/use-toast';

export default function FormEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    forms, 
    currentForm, 
    setCurrentForm, 
    updateForm,
    addField,
    updateField,
    removeField,
    updateTheme,
    updateMessages,
  } = useFormContext();

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [activeTab, setActiveTab] = useState('fields');

  useEffect(() => {
    const form = forms.find(f => f.id === id);
    if (form) {
      setCurrentForm(form);
    } else {
      navigate('/dashboard');
    }
  }, [id, forms, setCurrentForm, navigate]);

  if (!currentForm) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Carregando...</p>
      </div>
    );
  }

  const handleAddField = (type: FieldType) => {
    const newField = {
      type,
      label: fieldTypeLabels[type],
      placeholder: '',
      required: true,
      options: ['select', 'radio', 'checkbox'].includes(type) ? ['Opção 1', 'Opção 2', 'Opção 3'] : undefined,
    };
    addField(newField);
    toast({
      title: 'Campo adicionado!',
      description: `Clique nele para editar.`,
    });
  };

  const handleEditField = (field: FormField) => {
    setEditingField(field);
    setSelectedFieldId(field.id);
    setIsConfigModalOpen(true);
  };

  const handleSaveField = (updates: Partial<FormField>) => {
    if (editingField) {
      updateField(editingField.id, updates);
      toast({
        title: 'Salvo!',
      });
    }
  };

  const handleDeleteField = (fieldId: string) => {
    removeField(fieldId);
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
    }
    toast({
      title: 'Campo removido',
    });
  };

  const handlePublish = () => {
    updateForm(currentForm.id, { status: 'published' });
    toast({
      title: 'Publicado! 🎉',
      description: 'Seu formulário está pronto para receber respostas.',
    });
  };

  const handleApplyTemplate = (templateFields: Omit<FormField, 'id'>[]) => {
    // Create fields with proper IDs and orders
    const newFields: FormField[] = templateFields.map((field, index) => ({
      ...field,
      id: `template-${Date.now()}-${index}`,
      order: index + 1,
    }));
    
    // Replace all fields at once
    updateForm(currentForm.id, { fields: newFields });
    
    toast({
      title: 'Template aplicado!',
      description: 'Os campos foram adicionados ao formulário.',
    });
    setActiveTab('fields');
  };

  const handleClearFields = () => {
    // This is now handled inside handleApplyTemplate
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/f/${currentForm.slug}`);
    toast({
      title: 'Link copiado!',
    });
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <Input
              value={currentForm.title}
              onChange={(e) => updateForm(currentForm.id, { title: e.target.value })}
              className="font-display font-semibold border-0 bg-transparent p-0 h-auto focus-visible:ring-0 text-base"
            />
            <p className="text-xs text-muted-foreground">/f/{currentForm.slug}</p>
          </div>
          <Badge 
            variant={currentForm.status === 'published' ? 'default' : 'outline'}
            className={currentForm.status === 'published' ? 'bg-success text-success-foreground' : ''}
          >
            {currentForm.status === 'published' ? 'Publicado' : 'Rascunho'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(`/forms/${currentForm.id}/responses`)}>
            <Inbox className="w-4 h-4 mr-1" />
            Respostas
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyLink}>
            <Copy className="w-4 h-4 mr-1" />
            Copiar Link
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.open(`/f/${currentForm.slug}`, '_blank')}>
            <ExternalLink className="w-4 h-4 mr-1" />
            Visualizar
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="gap-1">
                Publicar
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handlePublish}>
                <Eye className="w-4 h-4 mr-2" />
                {currentForm.status === 'published' ? 'Republicar' : 'Publicar agora'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Editor */}
        <div className="w-[380px] border-r border-border bg-card flex flex-col overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
            <TabsList className="grid w-full grid-cols-3 m-3 mb-0 shrink-0">
              <TabsTrigger value="fields" className="gap-1 text-xs">
                <Layers className="w-4 h-4" />
                Campos
              </TabsTrigger>
              <TabsTrigger value="theme" className="gap-1 text-xs">
                <Palette className="w-4 h-4" />
                Estilo
              </TabsTrigger>
              <TabsTrigger value="template" className="gap-1 text-xs">
                <FileText className="w-4 h-4" />
                Template
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <div className="p-3">
                <TabsContent value="fields" className="mt-0 space-y-4">
                  {/* Add Field Panel */}
                  <AddFieldPanel onAddField={handleAddField} />

                  {/* Fields List */}
                  {currentForm.fields.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        Campos ({currentForm.fields.length})
                      </h3>
                      <p className="text-xs text-muted-foreground mb-2">
                        Clique para editar
                      </p>
                      <AnimatePresence mode="popLayout">
                        {currentForm.fields.map((field, index) => (
                          <FieldCard
                            key={field.id}
                            field={field}
                            index={index}
                            isSelected={selectedFieldId === field.id}
                            onClick={() => handleEditField(field)}
                            onDelete={() => handleDeleteField(field.id)}
                            onUpdate={(updates) => updateField(field.id, updates)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {currentForm.fields.length === 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-6 bg-secondary/30 rounded-lg"
                    >
                      <p className="text-sm text-muted-foreground">
                        Clique em um tipo de campo acima para adicionar
                      </p>
                    </motion.div>
                  )}
                </TabsContent>

                <TabsContent value="theme" className="mt-0">
                  <ThemePanel
                    theme={currentForm.theme}
                    messages={currentForm.messages}
                    formTitle={currentForm.title}
                    onUpdateTheme={updateTheme}
                    onUpdateMessages={updateMessages}
                    onUpdateTitle={(title) => updateForm(currentForm.id, { title })}
                  />
                </TabsContent>

                <TabsContent value="template" className="mt-0">
                  <TemplatePanel onApplyTemplate={handleApplyTemplate} onClearFields={handleClearFields} />
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </div>

        {/* Right Panel - Preview */}
        <div className="flex-1 bg-background flex flex-col">
          {/* Preview Controls */}
          <div className="h-12 border-b border-border flex items-center justify-center gap-2 bg-card shrink-0">
            <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg">
              <Button
                variant={deviceMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                className="gap-1 h-7"
                onClick={() => setDeviceMode('mobile')}
              >
                <Smartphone className="w-4 h-4" />
                Mobile
              </Button>
              <Button
                variant={deviceMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                className="gap-1 h-7"
                onClick={() => setDeviceMode('desktop')}
              >
                <Monitor className="w-4 h-4" />
                Desktop
              </Button>
            </div>
          </div>

          {/* Preview Area */}
          <div className="flex-1 flex items-center justify-center p-6 overflow-auto">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-4">
                👆 Clique nas mensagens para editar
              </p>
              <motion.div
                key={deviceMode}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <FormPreview 
                  form={currentForm} 
                  deviceMode={deviceMode}
                  onEditField={handleEditField}
                  onEditWelcome={() => setIsWelcomeModalOpen(true)}
                  selectedFieldId={selectedFieldId}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Field Config Modal */}
      <FieldConfigModal
        field={editingField}
        isOpen={isConfigModalOpen}
        onClose={() => {
          setIsConfigModalOpen(false);
          setEditingField(null);
          setSelectedFieldId(null);
        }}
        onSave={handleSaveField}
      />

      {/* Welcome Message Modal */}
      <WelcomeMessageModal
        message={currentForm.messages.welcome}
        isOpen={isWelcomeModalOpen}
        onClose={() => setIsWelcomeModalOpen(false)}
        onSave={(message) => {
          updateMessages({ welcome: message });
          toast({ title: 'Salvo!' });
        }}
      />
    </div>
  );
}
