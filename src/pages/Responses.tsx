import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFormContext } from '@/context/FormContext';

export default function Responses() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { forms } = useFormContext();
  
  const form = forms.find(f => f.id === id);

  if (!form) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Formulário não encontrado</p>
      </div>
    );
  }

  // Mock responses for demonstration
  const mockResponses = [
    { id: '1', name: 'Maria Silva', whatsapp: '(11) 99999-1234', submittedAt: new Date() },
    { id: '2', name: 'Ana Santos', whatsapp: '(21) 98888-5678', submittedAt: new Date() },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="h-14 border-b border-border bg-card flex items-center px-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/forms/${id}/edit`)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display font-semibold text-base">{form.title}</h1>
            <p className="text-xs text-muted-foreground">Respostas</p>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Inbox className="w-5 h-5" />
            Respostas ({mockResponses.length})
          </h2>
        </div>

        {mockResponses.length > 0 ? (
          <div className="space-y-4">
            {mockResponses.map((response) => (
              <Card key={response.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{response.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Nome</p>
                      <p>{response.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">WhatsApp</p>
                      <p>{response.whatsapp}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    Enviado em {response.submittedAt.toLocaleDateString('pt-BR')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Nenhuma resposta ainda</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
