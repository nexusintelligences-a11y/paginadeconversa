import { useNavigate } from 'react-router-dom';
import { Inbox, Eye, FileText, Calendar, User, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFormContext } from '@/context/FormContext';

// Mock responses data
const mockAllResponses = [
  { 
    id: '1', 
    formId: '1',
    formTitle: 'Captura Revendedoras',
    name: 'Maria Silva', 
    whatsapp: '(11) 99999-1234', 
    submittedAt: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
  },
  { 
    id: '2', 
    formId: '1',
    formTitle: 'Captura Revendedoras',
    name: 'Ana Santos', 
    whatsapp: '(21) 98888-5678', 
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  { 
    id: '3', 
    formId: '1',
    formTitle: 'Captura Revendedoras',
    name: 'Carla Oliveira', 
    whatsapp: '(31) 97777-9012', 
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
  { 
    id: '4', 
    formId: '1',
    formTitle: 'Captura Revendedoras',
    name: 'Patricia Lima', 
    whatsapp: '(41) 96666-3456', 
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
  },
];

export default function ResponsesList() {
  const navigate = useNavigate();
  const { forms } = useFormContext();

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'agora';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}min atrás`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h atrás`;
    const days = Math.floor(hours / 24);
    return `${days}d atrás`;
  };

  const totalResponses = mockAllResponses.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Inbox className="w-6 h-6" />
            Respostas
          </h1>
          <p className="text-muted-foreground mt-1">
            {totalResponses} {totalResponses === 1 ? 'resposta recebida' : 'respostas recebidas'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                <Inbox className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalResponses}</p>
                <p className="text-sm text-muted-foreground">Total de Respostas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">2</p>
                <p className="text-sm text-muted-foreground">Hoje</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{forms.length}</p>
                <p className="text-sm text-muted-foreground">Formulários</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Responses List */}
      {mockAllResponses.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Últimas Respostas</h2>
          {mockAllResponses.map((response) => (
            <Card key={response.id} className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">{response.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-3 h-3" />
                        {response.whatsapp}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-1">
                      {response.formTitle}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {formatTimeAgo(response.submittedAt)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">Nenhuma resposta ainda</p>
            <p className="text-muted-foreground mb-4">
              Publique seu formulário e compartilhe o link para começar a receber respostas.
            </p>
            <Button onClick={() => navigate('/dashboard')}>
              Ver Formulários
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
