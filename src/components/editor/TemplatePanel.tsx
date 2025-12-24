import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, ContentBlock } from '@/types/form';
import { v4 as uuidv4 } from 'uuid';

interface TemplatePanelProps {
  onApplyTemplate: (fields: Omit<FormField, 'id'>[]) => void;
  onClearFields: () => void;
}

const revendedoraTemplate: Omit<FormField, 'id'>[] = [
  {
    type: 'text',
    label: 'Qual é o seu nome?',
    placeholder: 'Digite seu nome completo',
    required: true,
    order: 0,
    contentBlocks: [
      { id: uuidv4(), type: 'text', content: 'Olá! 👋 Bem-vinda ao nosso cadastro de revendedoras!' },
      { id: uuidv4(), type: 'text', content: 'Qual é o seu nome?' },
    ],
  },
  {
    type: 'phone',
    label: 'Qual é o seu WhatsApp?',
    placeholder: '(00) 00000-0000',
    required: true,
    order: 1,
    contentBlocks: [
      { id: uuidv4(), type: 'text', content: 'Perfeito, {{nome}}! 😊' },
      { id: uuidv4(), type: 'text', content: 'Agora me passa seu WhatsApp para entrarmos em contato:' },
    ],
  },
];

export function TemplatePanel({ onApplyTemplate, onClearFields }: TemplatePanelProps) {
  const handleApply = (template: Omit<FormField, 'id'>[]) => {
    onClearFields();
    onApplyTemplate(template);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Templates
        </h3>
        <p className="text-xs text-muted-foreground">
          Selecione um template pronto para usar
        </p>
      </div>

      <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => handleApply(revendedoraTemplate)}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Cadastro de Revendedora</CardTitle>
          <CardDescription className="text-xs">
            Coleta nome e WhatsApp de forma conversacional
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• Mensagem de boas-vindas personalizada</p>
            <p>• Campo de nome</p>
            <p>• Campo de WhatsApp</p>
          </div>
          <Button size="sm" className="mt-3 w-full">
            Usar Template
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
