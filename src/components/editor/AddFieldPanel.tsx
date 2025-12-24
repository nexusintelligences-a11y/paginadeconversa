import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FieldType, fieldTypeLabels, fieldTypeIcons } from '@/types/form';

interface AddFieldPanelProps {
  onAddField: (type: FieldType) => void;
}

const fieldTypes: FieldType[] = [
  'text',
  'email',
  'phone',
  'number',
  'textarea',
  'select',
  'radio',
  'checkbox',
  'date',
  'image',
  'video',
  'file',
];

export function AddFieldPanel({ onAddField }: AddFieldPanelProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Plus className="w-4 h-4" />
        Adicionar Campo
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {fieldTypes.map((type, index) => (
          <motion.div
            key={type}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03 }}
          >
            <Button
              variant="outline"
              className="w-full justify-start text-left h-auto py-3 px-3 hover:border-primary hover:bg-primary/5"
              onClick={() => onAddField(type)}
            >
              <span className="text-lg mr-2">{fieldTypeIcons[type]}</span>
              <span className="text-sm">{fieldTypeLabels[type]}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
