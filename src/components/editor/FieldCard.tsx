import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Trash2, ChevronDown, ChevronUp, Plus, X, Type, Image, Video, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FormField, fieldTypeLabels, fieldTypeIcons, ContentBlock } from '@/types/form';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface FieldCardProps {
  field: FormField;
  index: number;
  isSelected?: boolean;
  onClick: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<FormField>) => void;
}

export function FieldCard({
  field,
  index,
  isSelected,
  onClick,
  onDelete,
  onUpdate,
}: FieldCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>(() => {
    if (field.contentBlocks && field.contentBlocks.length > 0) {
      return field.contentBlocks;
    }
    // Migrate from label if no content blocks
    return [{ id: uuidv4(), type: 'text', content: field.label }];
  });
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const addContentBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: uuidv4(),
      type,
      content: '',
    };
    
    if (type === 'image' || type === 'video') {
      setUploadingBlockId(newBlock.id);
      const newBlocks = [...contentBlocks, newBlock];
      setContentBlocks(newBlocks);
      
      setTimeout(() => {
        if (type === 'image') {
          imageInputRef.current?.click();
        } else {
          videoInputRef.current?.click();
        }
      }, 100);
    } else {
      const newBlocks = [...contentBlocks, newBlock];
      setContentBlocks(newBlocks);
      saveBlocks(newBlocks);
    }
  };

  const updateContentBlock = (id: string, content: string) => {
    const newBlocks = contentBlocks.map(b => b.id === id ? { ...b, content } : b);
    setContentBlocks(newBlocks);
  };

  const saveBlocks = (blocks: ContentBlock[]) => {
    const firstTextBlock = blocks.find(b => b.type === 'text');
    const label = firstTextBlock?.content || 'Sem título';
    onUpdate({ 
      contentBlocks: blocks.filter(b => b.content.trim() !== ''),
      label 
    });
  };

  const handleBlur = () => {
    saveBlocks(contentBlocks);
  };

  const removeContentBlock = (id: string) => {
    const newBlocks = contentBlocks.filter(b => b.id !== id);
    setContentBlocks(newBlocks);
    saveBlocks(newBlocks);
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = event.target.files?.[0];
    const validType = type === 'image' ? 'image/' : 'video/';
    
    if (file && file.type.startsWith(validType)) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (uploadingBlockId) {
          const newBlocks = contentBlocks.map(b => 
            b.id === uploadingBlockId ? { ...b, content: reader.result as string } : b
          );
          setContentBlocks(newBlocks);
          saveBlocks(newBlocks);
          setUploadingBlockId(null);
        }
      };
      reader.readAsDataURL(file);
    } else {
      // Remove empty block if upload cancelled
      if (uploadingBlockId) {
        const block = contentBlocks.find(b => b.id === uploadingBlockId);
        if (block && !block.content) {
          const newBlocks = contentBlocks.filter(b => b.id !== uploadingBlockId);
          setContentBlocks(newBlocks);
        }
        setUploadingBlockId(null);
      }
    }
    event.target.value = '';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group rounded-lg border transition-all",
        isExpanded 
          ? "border-primary bg-primary/5 shadow-sm" 
          : "border-border bg-card hover:border-primary hover:bg-primary/5 hover:shadow-sm",
        isSelected && "border-primary bg-primary/10 shadow-sm"
      )}
    >
      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleMediaUpload(e, 'image')}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        onChange={(e) => handleMediaUpload(e, 'video')}
        className="hidden"
      />

      {/* Header - Always visible */}
      <div 
        className="flex items-center gap-3 p-3 cursor-pointer"
        onClick={onClick}
      >
        {/* Drag handle */}
        <div className="cursor-grab opacity-30 group-hover:opacity-60 transition-opacity">
          <GripVertical className="w-4 h-4" />
        </div>

        {/* Order number */}
        <div className={cn(
          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0",
          isSelected || isExpanded
            ? "bg-primary text-primary-foreground" 
            : "bg-secondary text-secondary-foreground"
        )}>
          {index + 1}
        </div>

        {/* Field info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm">{fieldTypeIcons[field.type]}</span>
            <span className="font-medium text-sm truncate">{field.label}</span>
            {field.required && (
              <span className="text-destructive text-xs">*</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {fieldTypeLabels[field.type]}
          </p>
        </div>

        {/* Expand button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={handleToggleExpand}
        >
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </Button>

        {/* Delete button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Expanded Content - Content Blocks Editor */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-3 border-t border-border/50 pt-3">
              <p className="text-xs font-medium text-muted-foreground">
                Blocos de Conteúdo
              </p>
              
              {/* Content Blocks */}
              <div className="space-y-2">
                {contentBlocks.map((block, blockIndex) => (
                  <div 
                    key={block.id} 
                    className="relative bg-background rounded-lg border border-border p-2"
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex items-center gap-1 text-muted-foreground shrink-0 pt-1">
                        {block.type === 'text' && <Type className="w-3 h-3" />}
                        {block.type === 'image' && <Image className="w-3 h-3" />}
                        {block.type === 'video' && <Video className="w-3 h-3" />}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        {block.type === 'text' && (
                          <Textarea
                            value={block.content}
                            onChange={(e) => updateContentBlock(block.id, e.target.value)}
                            onBlur={handleBlur}
                            placeholder={blockIndex === 0 ? "Ex: Qual é o seu nome?" : "Texto adicional..."}
                            className="min-h-[50px] resize-none text-sm"
                          />
                        )}
                        
                        {block.type === 'image' && (
                          block.content ? (
                            <img 
                              src={block.content} 
                              alt="Preview" 
                              className="w-full max-h-24 object-contain rounded"
                            />
                          ) : (
                            <div className="w-full h-16 flex items-center justify-center bg-muted/50 rounded text-muted-foreground text-xs">
                              <Upload className="w-4 h-4 mr-1" />
                              Carregando...
                            </div>
                          )
                        )}
                        
                        {block.type === 'video' && (
                          block.content ? (
                            <video 
                              src={block.content} 
                              controls
                              className="w-full max-h-24 object-contain rounded"
                            />
                          ) : (
                            <div className="w-full h-16 flex items-center justify-center bg-muted/50 rounded text-muted-foreground text-xs">
                              <Upload className="w-4 h-4 mr-1" />
                              Carregando...
                            </div>
                          )
                        )}
                      </div>
                      
                      {contentBlocks.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeContentBlock(block.id)}
                          className="h-5 w-5 text-muted-foreground hover:text-destructive shrink-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Content Block Buttons */}
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addContentBlock('text')}
                  className="flex-1 h-8 text-xs"
                >
                  <Type className="w-3 h-3 mr-1" />
                  Texto
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addContentBlock('image')}
                  className="flex-1 h-8 text-xs"
                >
                  <Image className="w-3 h-3 mr-1" />
                  Imagem
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addContentBlock('video')}
                  className="flex-1 h-8 text-xs"
                >
                  <Video className="w-3 h-3 mr-1" />
                  Vídeo
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
