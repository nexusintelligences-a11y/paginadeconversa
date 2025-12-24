// Simple color extraction from image
export interface ExtractedColors {
  dominant: string;
  palette: string[];
}

export interface ColorPalette {
  name: string;
  primary: string;
  background: string;
  text: string;
}

// Convert RGB to HSL
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return [h * 360, s * 100, l * 100];
}

// Convert HSL to Hex
function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// Get contrasting text color
function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#1a1a1a' : '#ffffff';
}

// Extract colors from image
export async function extractColorsFromImage(imageUrl: string): Promise<ExtractedColors> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Scale down for performance
      const scale = Math.min(1, 100 / Math.max(img.width, img.height));
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      
      // Count colors (simplified)
      const colorCounts: Map<string, number> = new Map();
      
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];
        
        // Skip transparent pixels
        if (a < 128) continue;
        
        // Skip very light colors (likely background)
        const [, , l] = rgbToHsl(r, g, b);
        if (l > 95 || l < 5) continue;
        
        // Quantize colors to reduce palette
        const qr = Math.round(r / 32) * 32;
        const qg = Math.round(g / 32) * 32;
        const qb = Math.round(b / 32) * 32;
        
        const key = `${qr},${qg},${qb}`;
        colorCounts.set(key, (colorCounts.get(key) || 0) + 1);
      }
      
      // Sort by frequency
      const sortedColors = Array.from(colorCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([key]) => {
          const [r, g, b] = key.split(',').map(Number);
          return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        });

      resolve({
        dominant: sortedColors[0] || '#22c55e',
        palette: sortedColors,
      });
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageUrl;
  });
}

// Generate 6 color palette variations from extracted colors
export function generatePalettes(extractedColors: ExtractedColors): ColorPalette[] {
  const { dominant, palette } = extractedColors;
  
  // Parse dominant color to HSL
  const r = parseInt(dominant.slice(1, 3), 16);
  const g = parseInt(dominant.slice(3, 5), 16);
  const b = parseInt(dominant.slice(5, 7), 16);
  const [h, s, l] = rgbToHsl(r, g, b);

  const palettes: ColorPalette[] = [
    // 1. Original - usar cor dominante
    {
      name: 'Original',
      primary: dominant,
      background: hslToHex(h, Math.min(s, 30), 95),
      text: getContrastColor(dominant),
    },
    // 2. Vibrante - mais saturação
    {
      name: 'Vibrante',
      primary: hslToHex(h, Math.min(s + 30, 100), Math.min(l, 50)),
      background: hslToHex(h, 20, 97),
      text: '#ffffff',
    },
    // 3. Escuro - tema escuro
    {
      name: 'Escuro',
      primary: hslToHex(h, s, 45),
      background: hslToHex(h, 15, 12),
      text: '#ffffff',
    },
    // 4. Suave - pastel
    {
      name: 'Suave',
      primary: hslToHex(h, 40, 70),
      background: hslToHex(h, 20, 98),
      text: hslToHex(h, 40, 25),
    },
    // 5. Complementar - cor oposta
    {
      name: 'Complementar',
      primary: hslToHex((h + 180) % 360, s, l),
      background: hslToHex(h, 10, 97),
      text: getContrastColor(hslToHex((h + 180) % 360, s, l)),
    },
    // 6. Gradiente inspirado na segunda cor da paleta
    {
      name: 'Alternativo',
      primary: palette[1] || hslToHex((h + 30) % 360, s, l),
      background: hslToHex((h + 30) % 360, 15, 96),
      text: getContrastColor(palette[1] || dominant),
    },
  ];

  return palettes;
}
