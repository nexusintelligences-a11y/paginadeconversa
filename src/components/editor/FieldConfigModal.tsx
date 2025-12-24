import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Upload, X, Image, Video, Type, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormField, FieldType, fieldTypeLabels, ContentBlock } from '@/types/form';
import { v4 as uuidv4 } from 'uuid';

interface FieldConfigModalProps {
  field: FormField | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (field: Partial<FormField>) => void;
}

export function FieldConfigModal({ field, isOpen, onClose, onSave }: FieldConfigModalProps) {
  const [localField, setLocalField] = useState<Partial<FormField>>({});
  const [options, setOptions] = useState<string[]>([]);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

  useEffect(() => {
    if (field) {
      setLocalField(field);
      setOptions(field.options || []);
      
      // Initialize content blocks from field or create default
      if (field.contentBlocks && field.contentBlocks.length > 0) {
        setContentBlocks(field.contentBlocks);
      } else {
        // Migrate from legacy format or start fresh
        const blocks: ContentBlock[] = [];
        if (field.label) {
          blocks.push({ id: uuidv4(), type: 'text', content: field.label });
        }
        if (field.imageUrl) {
          blocks.push({ id: uuidv4(), type: 'image', content: field.imageUrl });
        }
        if (field.videoUrl) {
          blocks.push({ id: uuidv4(), type: 'video', content: field.videoUrl });
        }
        if (blocks.length === 0) {
          blocks.push({ id: uuidv4(), type: 'text', content: '' });
        }
        setContentBlocks(blocks);
      }
    }
  }, [field]);

  const handleSave = () => {
    // Get label from first text block
    const firstTextBlock = contentBlocks.find(b => b.type === 'text');
    const label = firstTextBlock?.content || 'Sem título';

    const updatedField = {
      ...localField,
      label,
      contentBlocks: contentBlocks.filter(b => b.content.trim() !== ''),
      options: ['select', 'radio', 'checkbox'].includes(localField.type || '') 
        ? options.filter(opt => opt.trim() !== '') 
        : undefined,
    };
    onSave(updatedField);
    onClose();
  };

  const addOption = () => {
    setOptions([...options, '']);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  // Content Block functions
  const addContentBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: uuidv4(),
      type,
      content: '',
    };
    
    if (type === 'image' || type === 'video') {
      setUploadingBlockId(newBlock.id);
      setContentBlocks([...contentBlocks, newBlock]);
      
      // Trigger file input
      setTimeout(() => {
        if (type === 'image') {
          imageInputRef.current?.click();
        } else {
          videoInputRef.current?.click();
        }
      }, 100);
    } else {
      setContentBlocks([...contentBlocks, newBlock]);
    }
  };

  const updateContentBlock = (id: string, content: string) => {
    setContentBlocks(blocks => 
      blocks.map(b => b.id === id ? { ...b, content } : b)
    );
  };

  const removeContentBlock = (id: string) => {
    setContentBlocks(blocks => blocks.filter(b => b.id !== id));
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = event.target.files?.[0];
    const validType = type === 'image' ? 'image/' : 'video/';
    
    if (file && file.type.startsWith(validType)) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (uploadingBlockId) {
          updateContentBlock(uploadingBlockId, reader.result as string);
          setUploadingBlockId(null);
        }
      };
      reader.readAsDataURL(file);
    } else {
      // Remove empty block if upload cancelled
      if (uploadingBlockId) {
        const block = contentBlocks.find(b => b.id === uploadingBlockId);
        if (block && !block.content) {
          removeContentBlock(uploadingBlockId);
        }
        setUploadingBlockId(null);
      }
    }
    event.target.value = '';
  };

  const showOptionsEditor = ['select', 'radio', 'checkbox'].includes(localField.type || '');

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Configurar Campo</DialogTitle>
        </DialogHeader>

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

        {/* Content */}
        <div className="flex-1 space-y-4 overflow-y-auto py-4">
          {/* Field Type */}
          <div className="space-y-2">
            <Label>Tipo de Campo</Label>
            <Select
              value={localField.type}
              onValueChange={(value: FieldType) => setLocalField({ ...localField, type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(fieldTypeLabels).map(([type, label]) => (
                  <SelectItem key={type} value={type}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content Blocks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Conteúdo da Mensagem</Label>
              <span className="text-xs text-muted-foreground">Arraste para reordenar</span>
            </div>
            
            <div className="space-y-2">
              {contentBlocks.map((block, index) => (
                <div 
                  key={block.id} 
                  className="relative group bg-muted/30 rounded-lg border border-border p-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex items-center gap-1 text-muted-foreground shrink-0 pt-1">
                      <GripVertical className="w-4 h-4 cursor-grab" />
                      {block.type === 'text' && <Type className="w-4 h-4" />}
                      {block.type === 'image' && <Image className="w-4 h-4" />}
                      {block.type === 'video' && <Video className="w-4 h-4" />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      {block.type === 'text' && (
                        <Textarea
                          value={block.content}
                          onChange={(e) => updateContentBlock(block.id, e.target.value)}
                          placeholder={index === 0 ? "Ex: Qual é o seu nome?" : "Texto adicional..."}
                          className="min-h-[60px] resize-none"
                        />
                      )}
                      
                      {block.type === 'image' && (
                        block.content ? (
                          <img 
                            src={block.content} 
                            alt="Preview" 
                            className="w-full max-h-32 object-contain rounded bg-background"
                          />
                        ) : (
                          <div className="w-full h-20 flex items-center justify-center bg-muted/50 rounded text-muted-foreground text-sm">
                            Carregando imagem...
                          </div>
                        )
                      )}
                      
                      {block.type === 'video' && (
                        block.content ? (
                          <video 
                            src={block.content} 
                            controls
                            className="w-full max-h-32 object-contain rounded bg-background"
                          />
                        ) : (
                          <div className="w-full h-20 flex items-center justify-center bg-muted/50 rounded text-muted-foreground text-sm">
                            Carregando vídeo...
                          </div>
                        )
                      )}
                    </div>
                    
                    {contentBlocks.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeContentBlock(block.id)}
                        className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Add Content Block Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addContentBlock('text')}
                className="flex-1"
              >
                <Type className="w-4 h-4 mr-1" />
                Texto
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addContentBlock('image')}
                className="flex-1"
              >
                <Image className="w-4 h-4 mr-1" />
                Imagem
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addContentBlock('video')}
                className="flex-1"
              >
                <Video className="w-4 h-4 mr-1" />
                Vídeo
              </Button>
            </div>
          </div>

          {/* Placeholder */}
          <div className="space-y-2">
            <Label>Placeholder (opcional)</Label>
            <Input
              value={localField.placeholder || ''}
              onChange={(e) => setLocalField({ ...localField, placeholder: e.target.value })}
              placeholder="Ex: Digite seu nome"
            />
          </div>

          {/* Options for select/radio/checkbox */}
          {showOptionsEditor && (
            <div className="space-y-2">
              <Label>Opções</Label>
              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Opção ${index + 1}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                      className="text-destructive hover:text-destructive shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Adicionar Opção
                </Button>
              </div>
            </div>
          )}

          {/* Required Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="required">Campo obrigatório</Label>
            <Switch
              id="required"
              checked={localField.required || false}
              onCheckedChange={(checked) => setLocalField({ ...localField, required: checked })}
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
