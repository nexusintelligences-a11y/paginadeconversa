import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Palette, Type, Square, MessageSquare, Building2, Upload, X, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FormTheme, FormMessages } from '@/types/form';
import { extractColorsFromImage, generatePalettes, ColorPalette } from '@/lib/colorExtractor';
import { ColorPaletteSuggestions } from './ColorPaletteSuggestions';

interface ThemePanelProps {
  theme: FormTheme;
  messages: FormMessages;
  formTitle: string;
  onUpdateTheme: (theme: Partial<FormTheme>) => void;
  onUpdateMessages: (messages: Partial<FormMessages>) => void;
  onUpdateTitle: (title: string) => void;
}

const fontOptions = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
];

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorInput({ label, value, onChange }: ColorInputProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-3 p-2 rounded-lg border border-border bg-background">
        <div className="relative">
          <Input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-10 h-10 p-0 border-0 cursor-pointer rounded-md overflow-hidden"
          />
          <div 
            className="absolute inset-0 rounded-md pointer-events-none border border-border/50"
            style={{ backgroundColor: value }}
          />
        </div>
        <Input
          value={value.toUpperCase()}
          onChange={(e) => {
            const val = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(val) || val === '') {
              onChange(val || '#');
            }
          }}
          className="flex-1 font-mono text-sm uppercase bg-transparent border-0 focus-visible:ring-0 p-0"
          placeholder="#000000"
        />
      </div>
    </div>
  );
}

export function ThemePanel({ theme, messages, formTitle, onUpdateTheme, onUpdateMessages, onUpdateTitle }: ThemePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [suggestedPalettes, setSuggestedPalettes] = useState<ColorPalette[]>([]);
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette | null>(null);
  const [isExtractingColors, setIsExtractingColors] = useState(false);

  // Extract colors when logo changes
  useEffect(() => {
    if (theme.logoUrl && theme.logoUrl.length > 0) {
      setIsExtractingColors(true);
      extractColorsFromImage(theme.logoUrl)
        .then((extractedColors) => {
          const palettes = generatePalettes(extractedColors);
          setSuggestedPalettes(palettes);
        })
        .catch((err) => {
          console.error('Error extracting colors:', err);
          setSuggestedPalettes([]);
        })
        .finally(() => {
          setIsExtractingColors(false);
        });
    } else {
      setSuggestedPalettes([]);
      setSelectedPalette(null);
    }
  }, [theme.logoUrl]);

  const handleSelectPalette = (palette: ColorPalette) => {
    setSelectedPalette(palette);
    onUpdateTheme({
      primaryColor: palette.primary,
      backgroundColor: palette.background,
      textColor: palette.text,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return;
      }
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateTheme({ logoUrl: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    onUpdateTheme({ logoUrl: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <Accordion type="multiple" defaultValue={['branding', 'colors']} className="w-full">
        {/* Marca/Identidade */}
        <AccordionItem value="branding" className="border border-border rounded-lg mb-2 overflow-hidden">
          <AccordionTrigger className="px-4 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Marca</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 space-y-4">
            {/* Título do formulário */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Título do Formulário</Label>
              <Input
                value={formTitle}
                onChange={(e) => onUpdateTitle(e.target.value)}
                placeholder="Meu Formulário"
                className="text-sm font-medium"
              />
            </div>

            {/* Logo Upload */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Logo</Label>
              
              {theme.logoUrl ? (
                <div className="relative p-4 rounded-lg border border-border bg-muted/30">
                  <img 
                    src={theme.logoUrl} 
                    alt="Logo preview" 
                    className="max-h-16 max-w-full object-contain mx-auto"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={handleRemoveLogo}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div 
                  className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Clique para enviar uma imagem
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG até 2MB
                  </p>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* URL alternativa */}
              <div className="pt-2">
                <Label className="text-xs text-muted-foreground">Ou cole uma URL</Label>
                <Input
                  value={theme.logoUrl?.startsWith('data:') ? '' : (theme.logoUrl || '')}
                  onChange={(e) => onUpdateTheme({ logoUrl: e.target.value })}
                  placeholder="https://exemplo.com/logo.png"
                  className="text-sm mt-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Subtítulo do Header</Label>
              <Input
                value={theme.headerSubtitle || ''}
                onChange={(e) => onUpdateTheme({ headerSubtitle: e.target.value })}
                placeholder="Online agora"
                className="text-sm"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Cores */}
        <AccordionItem value="colors" className="border border-border rounded-lg mb-2 overflow-hidden">
          <AccordionTrigger className="px-4 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Cores</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 space-y-4">
            {/* Sugestões de paletas baseadas na logo */}
            {isExtractingColors && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                <Loader2 className="w-4 h-4 animate-spin" />
                Extraindo cores da logo...
              </div>
            )}
            
            {suggestedPalettes.length > 0 && !isExtractingColors && (
              <ColorPaletteSuggestions
                palettes={suggestedPalettes}
                onSelectPalette={handleSelectPalette}
                selectedPalette={selectedPalette}
              />
            )}

            {suggestedPalettes.length > 0 && (
              <div className="border-t border-border pt-4">
                <Label className="text-xs text-muted-foreground mb-3 block">Ou personalize manualmente:</Label>
              </div>
            )}

            <ColorInput
              label="Cor Principal"
              value={theme.primaryColor}
              onChange={(value) => onUpdateTheme({ primaryColor: value })}
            />
            <ColorInput
              label="Cor de Fundo"
              value={theme.backgroundColor}
              onChange={(value) => onUpdateTheme({ backgroundColor: value })}
            />
            <ColorInput
              label="Cor do Texto nas Bolhas"
              value={theme.textColor}
              onChange={(value) => onUpdateTheme({ textColor: value })}
            />
          </AccordionContent>
        </AccordionItem>

        {/* Tipografia */}
        <AccordionItem value="typography" className="border border-border rounded-lg mb-2 overflow-hidden">
          <AccordionTrigger className="px-4 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Type className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Tipografia</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Fonte</Label>
              <Select
                value={theme.fontFamily}
                onValueChange={(value) => onUpdateTheme({ fontFamily: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a fonte" />
                </SelectTrigger>
                <SelectContent>
                  {fontOptions.map((font) => (
                    <SelectItem 
                      key={font.value} 
                      value={font.value}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Preview da fonte */}
            <div 
              className="p-4 rounded-lg border border-border bg-muted/30"
              style={{ fontFamily: theme.fontFamily }}
            >
              <p className="text-sm text-muted-foreground mb-1">Preview:</p>
              <p className="text-lg">Olá! Como posso ajudar?</p>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Estilo */}
        <AccordionItem value="style" className="border border-border rounded-lg mb-2 overflow-hidden">
          <AccordionTrigger className="px-4 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Square className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Estilo</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-muted-foreground">Arredondamento</Label>
                <span className="text-sm font-mono text-muted-foreground">{theme.borderRadius}</span>
              </div>
              <Slider
                value={[parseInt(theme.borderRadius)]}
                onValueChange={([value]) => onUpdateTheme({ borderRadius: `${value}px` })}
                max={24}
                min={0}
                step={2}
                className="w-full"
              />
              {/* Preview do arredondamento */}
              <div className="flex gap-2 pt-2">
                <div 
                  className="flex-1 h-10 bg-muted border border-border transition-all"
                  style={{ borderRadius: theme.borderRadius }}
                />
                <div 
                  className="w-10 h-10 transition-all"
                  style={{ 
                    borderRadius: theme.borderRadius,
                    backgroundColor: theme.primaryColor 
                  }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Estilo das Mensagens</Label>
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onUpdateTheme({ messageStyle: 'bubble' })}
                  className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                    theme.messageStyle === 'bubble'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-muted-foreground/50'
                  }`}
                >
                  <div 
                    className="w-full h-6 rounded-xl"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <span className="text-xs font-medium">Bolhas</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onUpdateTheme({ messageStyle: 'flat' })}
                  className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                    theme.messageStyle === 'flat'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-muted-foreground/50'
                  }`}
                >
                  <div 
                    className="w-full h-6 rounded-md border-l-4"
                    style={{ 
                      borderColor: theme.primaryColor,
                      backgroundColor: `${theme.primaryColor}20`
                    }}
                  />
                  <span className="text-xs font-medium">Flat</span>
                </motion.button>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Mensagens */}
        <AccordionItem value="messages" className="border border-border rounded-lg overflow-hidden">
          <AccordionTrigger className="px-4 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Mensagens</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Mensagem de Boas-vindas</Label>
              <Textarea
                value={messages.welcome}
                onChange={(e) => onUpdateMessages({ welcome: e.target.value })}
                placeholder="Oi! 👋 Vamos começar?"
                rows={2}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Mensagem de Sucesso</Label>
              <Textarea
                value={messages.thankYou}
                onChange={(e) => onUpdateMessages({ thankYou: e.target.value })}
                placeholder="Obrigado! ✅ Suas informações foram enviadas."
                rows={2}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Mensagem de Erro</Label>
              <Textarea
                value={messages.error}
                onChange={(e) => onUpdateMessages({ error: e.target.value })}
                placeholder="Ops! Algo deu errado 😔"
                rows={2}
                className="resize-none"
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
