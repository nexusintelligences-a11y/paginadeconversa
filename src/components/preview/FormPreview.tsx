import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormField, ContentBlock } from '@/types/form';
import { cn } from '@/lib/utils';

interface FormPreviewProps {
  form: Form;
  deviceMode?: 'desktop' | 'mobile';
  onEditField?: (field: FormField) => void;
  onEditWelcome?: () => void;
  selectedFieldId?: string | null;
}

// Helper to render content blocks
function renderContentBlocks(blocks: ContentBlock[] | undefined, fallbackLabel?: string) {
  if (!blocks || blocks.length === 0) {
    return fallbackLabel ? <p className="text-sm">{fallbackLabel}</p> : null;
  }

  return (
    <div className="space-y-2">
      {blocks.map((block) => {
        switch (block.type) {
          case 'text':
            return block.content ? (
              <p key={block.id} className="text-sm whitespace-pre-wrap">{block.content}</p>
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
                className="max-w-full rounded-lg"
                muted
              />
            ) : null;
          default:
            return null;
        }
      })}
    </div>
  );
}

export function FormPreview({ 
  form, 
  deviceMode = 'mobile',
  onEditField,
  onEditWelcome,
  selectedFieldId 
}: FormPreviewProps) {
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);

  useEffect(() => {
    setCurrentFieldIndex(0);
  }, [form.id, form.fields.length]);

  return (
    <div
      className={cn(
        "flex flex-col bg-card rounded-2xl border border-border shadow-xl overflow-hidden",
        deviceMode === 'mobile' ? 'w-[375px] h-[600px]' : 'w-full max-w-lg h-[550px]'
      )}
      style={{ backgroundColor: form.theme.backgroundColor }}
    >
      {/* Header */}
      <div 
        className="flex items-center gap-3 p-4 shrink-0"
        style={{ backgroundColor: form.theme.primaryColor }}
      >
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
          {form.theme.logoUrl ? (
            <img 
              src={form.theme.logoUrl} 
              alt="Logo" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-lg">💬</span>';
              }}
            />
          ) : (
            <span className="text-lg">💬</span>
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-white">{form.title}</h3>
          <p className="text-xs text-white/70">{form.theme.headerSubtitle || 'Online agora'}</p>
        </div>
      </div>

      {/* Progress bar */}
      {form.settings.showProgressBar && form.fields.length > 0 && (
        <div className="h-1 bg-secondary shrink-0">
          <div
            className="h-full transition-all duration-300"
            style={{ 
              backgroundColor: form.theme.primaryColor,
              width: `${((currentFieldIndex + 1) / form.fields.length) * 100}%`
            }}
          />
        </div>
      )}

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-3"
        style={{ color: form.theme.textColor }}
      >
        {/* Welcome Message - Clickable */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onEditWelcome}
          className={cn(
            "flex justify-start cursor-pointer group"
          )}
        >
          <div
            className={cn(
              "max-w-[80%] px-4 py-3 rounded-2xl rounded-tl-md transition-all",
              "hover:ring-2 hover:ring-offset-2 hover:scale-[1.02]",
              "group-hover:shadow-lg"
            )}
            style={{ 
              backgroundColor: form.theme.primaryColor,
              color: form.theme.textColor 
            }}
          >
            <p className="text-sm">{form.messages.welcome}</p>
            <p className="text-xs mt-1 opacity-70">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </motion.div>

        {/* Fields as Messages - Clickable with Demo Responses */}
        {form.fields.map((field, index) => (
          <div key={field.id} className="space-y-3">
            {/* Bot message */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 1) }}
              onClick={() => onEditField?.(field)}
              className="flex justify-start cursor-pointer group"
            >
              <div
                className={cn(
                  "max-w-[80%] px-4 py-3 rounded-2xl rounded-tl-md transition-all",
                  "hover:ring-2 hover:ring-offset-2 hover:scale-[1.02]",
                  "group-hover:shadow-lg",
                  selectedFieldId === field.id && "ring-2 ring-offset-2 scale-[1.02] shadow-lg"
                )}
                style={{ 
                  backgroundColor: form.theme.primaryColor,
                  color: form.theme.textColor 
                }}
              >
                {/* Render content blocks or fallback to legacy format */}
                {field.contentBlocks && field.contentBlocks.length > 0 ? (
                  renderContentBlocks(field.contentBlocks)
                ) : (
                  <>
                    {/* Legacy: Show attached image */}
                    {field.imageUrl && (
                      <img 
                        src={field.imageUrl} 
                        alt="" 
                        className="max-w-full rounded-lg mb-2"
                      />
                    )}
                    {/* Legacy: Show attached video */}
                    {field.videoUrl && (
                      <video 
                        src={field.videoUrl} 
                        className="max-w-full rounded-lg mb-2"
                        muted
                      />
                    )}
                    <p className="text-sm">{field.label}</p>
                  </>
                )}
                <p className="text-xs mt-1 opacity-70">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>

            {/* Demo user response */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 1) + 0.05 }}
              className="flex justify-end"
            >
              <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-tr-md bg-secondary text-foreground">
                <p className="text-sm italic text-muted-foreground">
                  [Resposta do usuário]
                </p>
                <p className="text-xs mt-1 text-muted-foreground/70">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          </div>
        ))}

        {/* Empty state */}
        {form.fields.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              Adicione campos no painel esquerdo
            </p>
          </div>
        )}
      </div>

      {/* Input preview */}
      <div className="p-4 border-t border-border shrink-0" style={{ backgroundColor: form.theme.backgroundColor }}>
        <div className="flex gap-2">
          <Input
            placeholder="Digite sua resposta..."
            disabled
            className="flex-1"
            style={{ borderRadius: form.theme.borderRadius }}
          />
          <Button
            disabled
            style={{ backgroundColor: form.theme.primaryColor }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
