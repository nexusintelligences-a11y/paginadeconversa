export type FieldType = 
  | 'text' 
  | 'email' 
  | 'phone' 
  | 'number' 
  | 'textarea' 
  | 'select' 
  | 'radio' 
  | 'checkbox' 
  | 'date'
  | 'image'
  | 'video'
  | 'file';

export type ContentBlockType = 'text' | 'image' | 'video';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  content: string; // text content or base64 URL for media
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: string;
  order: number;
  contentBlocks?: ContentBlock[]; // Multiple content blocks (text, images, videos)
  // Legacy - kept for backwards compatibility
  imageUrl?: string;
  videoUrl?: string;
}

export interface FormTheme {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
  messageStyle: 'bubble' | 'flat';
  logoUrl?: string;
  headerSubtitle?: string;
}

export interface FormMessages {
  welcome: string;
  thankYou: string;
  error: string;
}

export interface FormSettings {
  showProgressBar: boolean;
  allowBack: boolean;
  submitButtonText: string;
  redirectAfterSubmit: string;
  customCSS: string;
}

export interface FormIntegrations {
  webhook: {
    enabled: boolean;
    url: string;
    method: 'POST' | 'GET' | 'PUT';
    headers: Record<string, string>;
  };
  email: {
    enabled: boolean;
    to: string;
    subject: string;
  };
}

export interface Form {
  id: string;
  userId: string;
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  theme: FormTheme;
  messages: FormMessages;
  fields: FormField[];
  settings: FormSettings;
  integrations: FormIntegrations;
  viewsCount: number;
  submissionsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FormResponse {
  id: string;
  formId: string;
  data: Record<string, string | string[]>;
  metadata: {
    ip: string;
    userAgent: string;
    referrer: string;
    country: string;
    device: 'desktop' | 'mobile' | 'tablet';
  };
  status: 'new' | 'read' | 'processed';
  createdAt: string;
}

export const defaultTheme: FormTheme = {
  primaryColor: '#22c55e',
  backgroundColor: '#ffffff',
  textColor: '#ffffff',
  fontFamily: 'Inter',
  borderRadius: '12px',
  messageStyle: 'bubble',
  logoUrl: '',
  headerSubtitle: 'Online agora',
};

export const defaultMessages: FormMessages = {
  welcome: 'Oi! 👋 Vamos começar?',
  thankYou: 'Obrigado! ✅ Suas informações foram enviadas com sucesso.',
  error: 'Ops! Algo deu errado 😔 Tente novamente.',
};

export const defaultSettings: FormSettings = {
  showProgressBar: true,
  allowBack: false,
  submitButtonText: 'Enviar',
  redirectAfterSubmit: '',
  customCSS: '',
};

export const defaultIntegrations: FormIntegrations = {
  webhook: {
    enabled: false,
    url: '',
    method: 'POST',
    headers: {},
  },
  email: {
    enabled: false,
    to: '',
    subject: 'Nova resposta',
  },
};

export const fieldTypeLabels: Record<FieldType, string> = {
  text: 'Texto Curto',
  email: 'Email',
  phone: 'Telefone/WhatsApp',
  number: 'Número',
  textarea: 'Texto Longo',
  select: 'Seleção (Dropdown)',
  radio: 'Escolha Única',
  checkbox: 'Múltipla Escolha',
  date: 'Data',
  image: 'Enviar Imagem',
  video: 'Enviar Vídeo',
  file: 'Enviar Arquivo',
};

export const fieldTypeIcons: Record<FieldType, string> = {
  text: '📝',
  email: '📧',
  phone: '📱',
  number: '🔢',
  textarea: '📄',
  select: '▼',
  radio: '⚪',
  checkbox: '☑️',
  date: '📅',
  image: '🖼️',
  video: '🎬',
  file: '📎',
};
