import { motion } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';
import { ColorPalette } from '@/lib/colorExtractor';

interface ColorPaletteSuggestionsProps {
  palettes: ColorPalette[];
  onSelectPalette: (palette: ColorPalette) => void;
  selectedPalette?: ColorPalette | null;
}

export function ColorPaletteSuggestions({ palettes, onSelectPalette, selectedPalette }: ColorPaletteSuggestionsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium">Sugestões de cores</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Baseadas nas cores da sua logo
      </p>
      
      <div className="grid grid-cols-2 gap-2">
        {palettes.map((palette, index) => {
          const isSelected = selectedPalette?.name === palette.name;
          
          return (
            <motion.button
              key={palette.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectPalette(palette)}
              className={`relative p-3 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:border-muted-foreground/50'
              }`}
            >
              {isSelected && (
                <div className="absolute top-1 right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
              
              {/* Preview */}
              <div 
                className="w-full h-12 rounded-md mb-2 relative overflow-hidden"
                style={{ backgroundColor: palette.background }}
              >
                {/* Mini chat preview */}
                <div 
                  className="absolute top-1 left-1 right-4 h-4 rounded-full"
                  style={{ backgroundColor: palette.primary }}
                />
                <div 
                  className="absolute bottom-1 right-1 left-4 h-3 rounded-full bg-white/80"
                />
              </div>
              
              {/* Color dots */}
              <div className="flex items-center gap-1 mb-1">
                <div 
                  className="w-4 h-4 rounded-full border border-border/50"
                  style={{ backgroundColor: palette.primary }}
                  title="Cor principal"
                />
                <div 
                  className="w-4 h-4 rounded-full border border-border/50"
                  style={{ backgroundColor: palette.background }}
                  title="Fundo"
                />
                <div 
                  className="w-4 h-4 rounded-full border border-border/50"
                  style={{ backgroundColor: palette.text }}
                  title="Texto"
                />
              </div>
              
              <span className="text-xs font-medium">{palette.name}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
