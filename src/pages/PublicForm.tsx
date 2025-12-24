import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Check, Upload, Image, Video, File, ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useFormContext } from '@/context/FormContext';
import { Form, FormField, ContentBlock } from '@/types/form';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  type: 'bot' | 'user';
  content: string;
  timestamp: string;
  fieldId?: string;
  filePreview?: string;
  fileName?: string;
  contentBlocks?: ContentBlock[];
  // Legacy support
  attachedImageUrl?: string;
  attachedVideoUrl?: string;
}

export default function PublicForm() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getFormBySlug, forms } = useFormContext();
  const [form, setForm] = useState<Form | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(-1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadForm = async () => {
      if (slug) {
        const foundForm = await getFormBySlug(slug);
        setForm(foundForm || null);
        setIsLoading(false);
      }
    };
    loadForm();
  }, [slug, getFormBySlug]);

  useEffect(() => {
    if (!form) return;

    // Reset state for new form
    setMessages([]);
    setCurrentFieldIndex(-1);
    setIsCompleted(false);
    setResponses({});

    // Start with welcome message
    const timer = setTimeout(() => {
      addBotMessage(form.messages.welcome);
      
      // Then show first field question
      if (form.fields.length > 0) {
        setTimeout(() => {
          setCurrentFieldIndex(0);
          const firstField = form.fields[0];
          addBotMessageWithBlocks(firstField);
        }, 1000);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [form?.id]);

  const currentField = form?.fields[currentFieldIndex];

  const addBotMessage = (content: string, imageUrl?: string, videoUrl?: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'bot',
        content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachedImageUrl: imageUrl,
        attachedVideoUrl: videoUrl,
      }]);
    }, 800);
  };

  const addBotMessageWithBlocks = (field: FormField) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'bot',
        content: field.label,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        contentBlocks: field.contentBlocks,
        // Legacy fallback
        attachedImageUrl: field.imageUrl,
        attachedVideoUrl: field.videoUrl,
      }]);
    }, 800);
  };

  const handleSubmit = () => {
    if ((!inputValue.trim() && !selectedFile) || !currentField || !form) return;

    const content = selectedFile ? selectedFile.name : inputValue;

    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fieldId: currentField.id,
      filePreview: filePreview || undefined,
      fileName: selectedFile?.name,
    }]);

    setResponses(prev => ({ ...prev, [currentField.id]: selectedFile ? filePreview : inputValue }));
    setInputValue('');
    setSelectedFile(null);
    setFilePreview('');

    // Move to next field or complete
    if (currentFieldIndex < form.fields.length - 1) {
      setTimeout(() => {
        const nextIndex = currentFieldIndex + 1;
        const nextField = form.fields[nextIndex];
        setCurrentFieldIndex(nextIndex);
        addBotMessageWithBlocks(nextField);
      }, 500);
    } else {
      setTimeout(() => {
        setIsCompleted(true);
        addBotMessage(form.messages.thankYou);
      }, 500);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);

    // Create preview for images and videos
    if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview('');
    }
  };

  const handleOptionSelect = (option: string) => {
    setInputValue(option);
    setTimeout(() => {
      handleSubmit();
    }, 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando formulário...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md px-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">😕</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">Formulário não encontrado</h1>
          <p className="text-muted-foreground">
            O formulário que você está procurando não existe ou foi removido.
          </p>
        </div>
      </div>
    );
  }

  const progress = form.fields.length > 0 
    ? ((currentFieldIndex + 1) / form.fields.length) * 100 
    : 0;

  const renderInput = () => {
    if (!currentField || isCompleted) return null;

    switch (currentField.type) {
      case 'radio':
        return (
          <div className="space-y-2 p-4">
            {currentField.options?.map((option, index) => (
              <motion.button
                key={option}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleOptionSelect(option)}
                className="w-full p-4 text-left rounded-2xl border-2 border-border bg-card hover:border-success hover:bg-success/5 transition-all text-foreground"
              >
                <span className="font-medium">{option}</span>
              </motion.button>
            ))}
          </div>
        );
      case 'checkbox':
        return (
          <div className="space-y-2 p-4">
            {currentField.options?.map((option, index) => (
              <motion.button
                key={option}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleOptionSelect(option)}
                className="w-full p-4 text-left rounded-2xl border-2 border-border bg-card hover:border-success hover:bg-success/5 transition-all text-foreground"
              >
                <span className="font-medium">{option}</span>
              </motion.button>
            ))}
          </div>
        );
      case 'textarea':
        return (
          <div className="p-4 border-t border-border bg-card">
            <div className="flex flex-col gap-3">
              <Textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={currentField.placeholder || 'Digite sua mensagem...'}
                className="min-h-[100px] resize-none text-base rounded-2xl"
              />
              <Button
                onClick={handleSubmit}
                disabled={!inputValue.trim()}
                className="self-end rounded-xl"
                style={{ backgroundColor: form.theme.primaryColor }}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        );
      case 'image':
      case 'video':
      case 'file':
        const acceptType = currentField.type === 'image' 
          ? 'image/*' 
          : currentField.type === 'video' 
            ? 'video/*' 
            : '*/*';
        const IconComponent = currentField.type === 'image' 
          ? Image 
          : currentField.type === 'video' 
            ? Video 
            : File;
        
        return (
          <div className="p-4 border-t border-border bg-card">
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptType}
              onChange={handleFileSelect}
              className="hidden"
            />
            
            {selectedFile ? (
              <div className="space-y-3">
                {filePreview && currentField.type === 'image' && (
                  <div className="relative rounded-xl overflow-hidden max-w-[200px]">
                    <img src={filePreview} alt="Preview" className="w-full h-auto" />
                  </div>
                )}
                {filePreview && currentField.type === 'video' && (
                  <div className="relative rounded-xl overflow-hidden max-w-[250px]">
                    <video src={filePreview} controls className="w-full h-auto" />
                  </div>
                )}
                {currentField.type === 'file' && (
                  <div className="flex items-center gap-2 p-3 bg-secondary rounded-xl">
                    <File className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm truncate">{selectedFile.name}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedFile(null);
                      setFilePreview('');
                    }}
                    className="flex-1 rounded-xl"
                  >
                    Trocar
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    className="flex-1 rounded-xl"
                    style={{ backgroundColor: form.theme.primaryColor }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Enviar
                  </Button>
                </div>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-6 border-2 border-dashed border-border rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center gap-2"
              >
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${form.theme.primaryColor}20` }}
                >
                  <IconComponent className="w-6 h-6" style={{ color: form.theme.primaryColor }} />
                </div>
                <span className="text-sm font-medium">
                  Clique para enviar {currentField.type === 'image' ? 'uma imagem' : currentField.type === 'video' ? 'um vídeo' : 'um arquivo'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentField.type === 'image' ? 'PNG, JPG, GIF' : currentField.type === 'video' ? 'MP4, MOV, WebM' : 'Qualquer arquivo'}
                </span>
              </motion.button>
            )}
          </div>
        );
      default:
        return (
          <div className="p-4 border-t border-border bg-card">
            <div className="flex gap-3">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={currentField.placeholder || 'Digite sua resposta...'}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                type={currentField.type === 'email' ? 'email' : currentField.type === 'phone' ? 'tel' : currentField.type === 'number' ? 'number' : 'text'}
                className="flex-1 text-base h-12 rounded-xl"
                autoFocus
              />
              <Button
                onClick={handleSubmit}
                disabled={!inputValue.trim()}
                size="lg"
                className="rounded-xl h-12 px-4"
                style={{ backgroundColor: form.theme.primaryColor }}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: form.theme.backgroundColor }}
    >
      {/* Admin Bar - shows back button */}
      <div className="shrink-0 flex items-center justify-between p-2 bg-card border-b border-border">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/dashboard')}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            // Find form ID from slug
            const currentForm = forms.find(f => f.slug === slug);
            if (currentForm) {
              navigate(`/forms/${currentForm.id}/edit`);
            }
          }}
          className="gap-2"
        >
          <Edit className="w-4 h-4" />
          Editar
        </Button>
      </div>

      {/* Header */}
      <header 
        className="shrink-0 flex items-center gap-3 p-4 text-white"
        style={{ backgroundColor: form.theme.primaryColor }}
      >
        <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
          {form.theme.logoUrl ? (
            <img 
              src={form.theme.logoUrl} 
              alt="Logo" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-2xl">💬</span>';
              }}
            />
          ) : (
            <span className="text-2xl">💬</span>
          )}
        </div>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">{form.title}</h1>
          <p className="text-sm text-white/70">{form.theme.headerSubtitle || 'Online agora'}</p>
        </div>
      </header>

      {/* Progress bar */}
      {form.settings.showProgressBar && form.fields.length > 0 && !isCompleted && (
        <div className="h-1 bg-secondary shrink-0">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full transition-all duration-300"
            style={{ backgroundColor: form.theme.primaryColor }}
          />
        </div>
      )}

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-4"
        style={{ color: form.theme.textColor }}
      >
        <AnimatePresence mode="popLayout">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "flex",
                message.type === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] px-5 py-4 rounded-2xl shadow-sm",
                  message.type === 'user' 
                    ? 'bg-secondary rounded-tr-md' 
                    : 'rounded-tl-md text-white'
                )}
                style={{
                  backgroundColor: message.type === 'bot' ? form.theme.primaryColor : undefined,
                }}
              >
                {/* Render content blocks if available */}
                {message.contentBlocks && message.contentBlocks.length > 0 ? (
                  <div className="space-y-2">
                    {message.contentBlocks.map((block) => {
                      switch (block.type) {
                        case 'text':
                          return block.content ? (
                            <p key={block.id} className="text-base whitespace-pre-wrap">{block.content}</p>
                          ) : null;
                        case 'image':
                          return block.content ? (
                            <img 
                              key={block.id}
                              src={block.content} 
                              alt="" 
                              className="max-w-full rounded-lg"
                            />
                          ) : null;
                        case 'video':
                          return block.content ? (
                            <video 
                              key={block.id}
                              src={block.content} 
                              controls
                              className="max-w-full rounded-lg"
                            />
                          ) : null;
                        default:
                          return null;
                      }
                    })}
                  </div>
                ) : (
                  <>
                    {/* Legacy: Show attached image from field config */}
                    {message.attachedImageUrl && (
                      <img 
                        src={message.attachedImageUrl} 
                        alt="" 
                        className="max-w-full rounded-lg mb-2"
                      />
                    )}
                    {/* Legacy: Show attached video from field config */}
                    {message.attachedVideoUrl && (
                      <video 
                        src={message.attachedVideoUrl} 
                        controls
                        className="max-w-full rounded-lg mb-2"
                      />
                    )}
                    {/* Show file preview if user uploaded */}
                    {message.filePreview && message.filePreview.startsWith('data:image') && (
                      <img 
                        src={message.filePreview} 
                        alt="Imagem enviada" 
                        className="max-w-full rounded-lg mb-2"
                      />
                    )}
                    {message.filePreview && message.filePreview.startsWith('data:video') && (
                      <video 
                        src={message.filePreview} 
                        controls 
                        className="max-w-full rounded-lg mb-2"
                      />
                    )}
                    {message.fileName && !message.filePreview?.startsWith('data:image') && !message.filePreview?.startsWith('data:video') && (
                      <div className="flex items-center gap-2 mb-2">
                        <File className="w-4 h-4" />
                        <span className="text-sm">{message.fileName}</span>
                      </div>
                    )}
                    <p className="text-base">{message.content}</p>
                  </>
                )}
                <p className={cn(
                  "text-xs mt-2",
                  message.type === 'user' ? 'text-muted-foreground' : 'text-white/70'
                )}>
                  {message.timestamp}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div 
              className="px-5 py-4 rounded-2xl rounded-tl-md shadow-sm"
              style={{ backgroundColor: form.theme.primaryColor }}
            >
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '0s' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '0.2s' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Completion animation */}
        {isCompleted && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.8 }}
            className="flex justify-center py-6"
          >
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
              style={{ backgroundColor: form.theme.primaryColor }}
            >
              <Check className="w-10 h-10 text-white" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input area */}
      {renderInput()}

      {/* Footer */}
      <div className="p-3 text-center border-t border-border bg-card shrink-0">
        <p className="text-xs text-muted-foreground">
          Powered by <span className="font-semibold">ConversaForm</span>
        </p>
      </div>
    </div>
  );
}
