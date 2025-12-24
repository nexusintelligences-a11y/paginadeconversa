import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
  BarChart3, 
  MessageSquare,
  Plus,
  Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  { icon: FileText, label: 'Formulários', path: '/dashboard' },
  { icon: Inbox, label: 'Respostas', path: '/responses' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex flex-col z-50">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-success flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-success-foreground" />
          </div>
          <span className="font-display font-bold text-lg">ConversaForm</span>
        </div>
      </div>

      {/* New Form Button */}
      <div className="p-4">
        <Button 
          onClick={() => navigate('/forms/new')}
          className="w-full gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Formulário
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                "hover:bg-secondary",
                isActive && "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          © 2024 ConversaForm
        </p>
      </div>
    </aside>
  );
}
