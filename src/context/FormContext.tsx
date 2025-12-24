import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/integrations/supabase/client';
import { 
  Form, 
  FormField, 
  FormTheme, 
  FormMessages, 
  FormSettings,
  FormIntegrations,
  ContentBlock,
  defaultTheme, 
  defaultMessages, 
  defaultSettings,
  defaultIntegrations 
} from '@/types/form';
import { User, Session } from '@supabase/supabase-js';

interface FormContextType {
  forms: Form[];
  currentForm: Form | null;
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  setCurrentForm: (form: Form | null) => void;
  createForm: (title: string) => Promise<Form | null>;
  updateForm: (id: string, updates: Partial<Form>) => Promise<void>;
  deleteForm: (id: string) => Promise<void>;
  addField: (field: Omit<FormField, 'id' | 'order'>) => Promise<void>;
  updateField: (fieldId: string, updates: Partial<FormField>) => Promise<void>;
  removeField: (fieldId: string) => Promise<void>;
  reorderFields: (fields: FormField[]) => void;
  updateTheme: (theme: Partial<FormTheme>) => void;
  updateMessages: (messages: Partial<FormMessages>) => void;
  updateSettings: (settings: Partial<FormSettings>) => void;
  getFormBySlug: (slug: string) => Promise<Form | undefined>;
  refreshForms: () => Promise<void>;
  signOut: () => Promise<void>;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

// Helper to safely cast JSON to typed objects
function parseJsonField<T>(json: unknown, defaultValue: T): T {
  if (json && typeof json === 'object' && !Array.isArray(json)) {
    return json as T;
  }
  return defaultValue;
}

function parseContentBlocks(json: unknown): ContentBlock[] | undefined {
  if (Array.isArray(json)) {
    return json as ContentBlock[];
  }
  return undefined;
}

export function FormProvider({ children }: { children: React.ReactNode }) {
  const [forms, setForms] = useState<Form[]>([]);
  const [currentForm, setCurrentForm] = useState<Form | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const generateSlug = (title: string): string => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const fetchForms = useCallback(async () => {
    try {
      const { data: formsData, error } = await supabase
        .from('forms')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching forms:', error);
        return;
      }

      if (formsData) {
        const formsWithFields: Form[] = await Promise.all(
          formsData.map(async (form) => {
            const { data: fieldsData } = await supabase
              .from('form_fields')
              .select('*')
              .eq('form_id', form.id)
              .order('field_order', { ascending: true });

            const fields: FormField[] = (fieldsData || []).map((field) => ({
              id: field.id,
              type: field.type as FormField['type'],
              label: field.label,
              placeholder: field.placeholder || '',
              required: field.required,
              options: field.options || undefined,
              contentBlocks: parseContentBlocks(field.content_blocks),
              order: field.field_order,
            }));

            return {
              id: form.id,
              userId: form.user_id,
              title: form.title,
              slug: form.slug,
              status: form.status as 'draft' | 'published' | 'archived',
              theme: parseJsonField<FormTheme>(form.theme, defaultTheme),
              messages: parseJsonField<FormMessages>(form.messages, defaultMessages),
              fields,
              settings: parseJsonField<FormSettings>(form.settings, defaultSettings),
              integrations: parseJsonField<FormIntegrations>(form.integrations, defaultIntegrations),
              viewsCount: form.views_count,
              submissionsCount: form.submissions_count,
              createdAt: form.created_at,
              updatedAt: form.updated_at,
            };
          })
        );

        setForms(formsWithFields);
      }
    } catch (err) {
      console.error('Error in fetchForms:', err);
    }
  }, []);

  // Auth state listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        setTimeout(() => {
          fetchForms();
        }, 0);
      } else {
        setForms([]);
        setCurrentForm(null);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchForms();
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchForms]);

  const refreshForms = useCallback(async () => {
    await fetchForms();
  }, [fetchForms]);

  const getFormBySlug = useCallback(async (slug: string): Promise<Form | undefined> => {
    const localForm = forms.find(f => f.slug === slug);
    if (localForm) return localForm;

    try {
      const { data: form, error } = await supabase
        .from('forms')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (error || !form) return undefined;

      const { data: fieldsData } = await supabase
        .from('form_fields')
        .select('*')
        .eq('form_id', form.id)
        .order('field_order', { ascending: true });

      const fields: FormField[] = (fieldsData || []).map((field) => ({
        id: field.id,
        type: field.type as FormField['type'],
        label: field.label,
        placeholder: field.placeholder || '',
        required: field.required,
        options: field.options || undefined,
        contentBlocks: parseContentBlocks(field.content_blocks),
        order: field.field_order,
      }));

      return {
        id: form.id,
        userId: form.user_id,
        title: form.title,
        slug: form.slug,
        status: form.status as 'draft' | 'published' | 'archived',
        theme: parseJsonField<FormTheme>(form.theme, defaultTheme),
        messages: parseJsonField<FormMessages>(form.messages, defaultMessages),
        fields,
        settings: parseJsonField<FormSettings>(form.settings, defaultSettings),
        integrations: parseJsonField<FormIntegrations>(form.integrations, defaultIntegrations),
        viewsCount: form.views_count,
        submissionsCount: form.submissions_count,
        createdAt: form.created_at,
        updatedAt: form.updated_at,
      };
    } catch (err) {
      console.error('Error getting form by slug:', err);
      return undefined;
    }
  }, [forms]);

  const createForm = useCallback(async (title: string): Promise<Form | null> => {
    if (!user) return null;

    const slug = generateSlug(title) + '-' + Date.now().toString(36);

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase
        .from('forms')
        .insert({
          user_id: user.id,
          title,
          slug,
          status: 'draft',
          theme: defaultTheme,
          messages: defaultMessages,
          settings: defaultSettings,
          integrations: defaultIntegrations,
        } as any)
        .select()
        .single());

      if (error) {
        console.error('Error creating form:', error);
        return null;
      }

      const newForm: Form = {
        id: data.id,
        userId: data.user_id,
        title: data.title,
        slug: data.slug,
        status: data.status as 'draft' | 'published' | 'archived',
        theme: parseJsonField<FormTheme>(data.theme, defaultTheme),
        messages: parseJsonField<FormMessages>(data.messages, defaultMessages),
        fields: [],
        settings: parseJsonField<FormSettings>(data.settings, defaultSettings),
        integrations: parseJsonField<FormIntegrations>(data.integrations, defaultIntegrations),
        viewsCount: data.views_count,
        submissionsCount: data.submissions_count,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      setForms(prev => [newForm, ...prev]);
      setCurrentForm(newForm);
      return newForm;
    } catch (err) {
      console.error('Error in createForm:', err);
      return null;
    }
  }, [user]);

  const updateForm = useCallback(async (id: string, updates: Partial<Form>) => {
    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.theme !== undefined) dbUpdates.theme = updates.theme as unknown as Record<string, unknown>;
      if (updates.messages !== undefined) dbUpdates.messages = updates.messages as unknown as Record<string, unknown>;
      if (updates.settings !== undefined) dbUpdates.settings = updates.settings as unknown as Record<string, unknown>;
      if (updates.integrations !== undefined) dbUpdates.integrations = updates.integrations as unknown as Record<string, unknown>;

      if (Object.keys(dbUpdates).length > 0) {
        const { error } = await supabase
          .from('forms')
          .update(dbUpdates)
          .eq('id', id);

        if (error) {
          console.error('Error updating form:', error);
          return;
        }
      }

      if (updates.fields !== undefined) {
        await supabase
          .from('form_fields')
          .delete()
          .eq('form_id', id);

        if (updates.fields.length > 0) {
          const fieldsToInsert = updates.fields.map((field, index) => ({
            id: field.id,
            form_id: id,
            type: field.type,
            label: field.label,
            placeholder: field.placeholder || null,
            required: field.required,
            options: field.options || null,
            content_blocks: field.contentBlocks || null,
            field_order: index,
          }));

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await supabase.from('form_fields').insert(fieldsToInsert as any);
        }
      }

      setForms(prev => prev.map(form => 
        form.id === id 
          ? { ...form, ...updates, updatedAt: new Date().toISOString() } 
          : form
      ));
      setCurrentForm(prev => 
        prev?.id === id 
          ? { ...prev, ...updates, updatedAt: new Date().toISOString() } 
          : prev
      );
    } catch (err) {
      console.error('Error in updateForm:', err);
    }
  }, []);

  const deleteForm = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('forms')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting form:', error);
        return;
      }

      setForms(prev => prev.filter(form => form.id !== id));
      if (currentForm?.id === id) {
        setCurrentForm(null);
      }
    } catch (err) {
      console.error('Error in deleteForm:', err);
    }
  }, [currentForm]);

  const addField = useCallback(async (field: Omit<FormField, 'id' | 'order'>) => {
    if (!currentForm) return;

    const newField: FormField = {
      ...field,
      id: uuidv4(),
      order: currentForm.fields.length,
    };

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await supabase
        .from('form_fields')
        .insert({
          id: newField.id,
          form_id: currentForm.id,
          type: newField.type,
          label: newField.label,
          placeholder: newField.placeholder || null,
          required: newField.required,
          options: newField.options || null,
          content_blocks: newField.contentBlocks || null,
          field_order: newField.order,
        } as any);

      if (error) {
        console.error('Error adding field:', error);
        return;
      }

      const updatedFields = [...currentForm.fields, newField];
      setCurrentForm(prev => prev ? { ...prev, fields: updatedFields } : null);
      setForms(prev => prev.map(form => 
        form.id === currentForm.id ? { ...form, fields: updatedFields } : form
      ));
    } catch (err) {
      console.error('Error in addField:', err);
    }
  }, [currentForm]);

  const updateField = useCallback(async (fieldId: string, updates: Partial<FormField>) => {
    if (!currentForm) return;

    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.type !== undefined) dbUpdates.type = updates.type;
      if (updates.label !== undefined) dbUpdates.label = updates.label;
      if (updates.placeholder !== undefined) dbUpdates.placeholder = updates.placeholder;
      if (updates.required !== undefined) dbUpdates.required = updates.required;
      if (updates.options !== undefined) dbUpdates.options = updates.options;
      if (updates.contentBlocks !== undefined) dbUpdates.content_blocks = updates.contentBlocks as unknown as Record<string, unknown>[];

      if (Object.keys(dbUpdates).length > 0) {
        const { error } = await supabase
          .from('form_fields')
          .update(dbUpdates)
          .eq('id', fieldId);

        if (error) {
          console.error('Error updating field:', error);
        }
      }

      const updatedFields = currentForm.fields.map(field =>
        field.id === fieldId ? { ...field, ...updates } : field
      );
      
      setCurrentForm(prev => prev ? { ...prev, fields: updatedFields } : null);
      setForms(prev => prev.map(form => 
        form.id === currentForm.id ? { ...form, fields: updatedFields } : form
      ));
    } catch (err) {
      console.error('Error in updateField:', err);
    }
  }, [currentForm]);

  const removeField = useCallback(async (fieldId: string) => {
    if (!currentForm) return;

    try {
      const { error } = await supabase
        .from('form_fields')
        .delete()
        .eq('id', fieldId);

      if (error) {
        console.error('Error removing field:', error);
        return;
      }

      const updatedFields = currentForm.fields
        .filter(field => field.id !== fieldId)
        .map((field, index) => ({ ...field, order: index }));
      
      setCurrentForm(prev => prev ? { ...prev, fields: updatedFields } : null);
      setForms(prev => prev.map(form => 
        form.id === currentForm.id ? { ...form, fields: updatedFields } : form
      ));
    } catch (err) {
      console.error('Error in removeField:', err);
    }
  }, [currentForm]);

  const reorderFields = useCallback((fields: FormField[]) => {
    if (!currentForm) return;
    const updatedFields = fields.map((field, index) => ({ ...field, order: index }));
    updateForm(currentForm.id, { fields: updatedFields });
  }, [currentForm, updateForm]);

  const updateTheme = useCallback((theme: Partial<FormTheme>) => {
    if (!currentForm) return;
    updateForm(currentForm.id, { theme: { ...currentForm.theme, ...theme } });
  }, [currentForm, updateForm]);

  const updateMessages = useCallback((messages: Partial<FormMessages>) => {
    if (!currentForm) return;
    updateForm(currentForm.id, { messages: { ...currentForm.messages, ...messages } });
  }, [currentForm, updateForm]);

  const updateSettings = useCallback((settings: Partial<FormSettings>) => {
    if (!currentForm) return;
    updateForm(currentForm.id, { settings: { ...currentForm.settings, ...settings } });
  }, [currentForm, updateForm]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setForms([]);
    setCurrentForm(null);
  }, []);

  return (
    <FormContext.Provider value={{
      forms,
      currentForm,
      user,
      session,
      isLoading,
      setCurrentForm,
      createForm,
      updateForm,
      deleteForm,
      addField,
      updateField,
      removeField,
      reorderFields,
      updateTheme,
      updateMessages,
      updateSettings,
      getFormBySlug,
      refreshForms,
      signOut,
    }}>
      {children}
    </FormContext.Provider>
  );
}

export function useFormContext() {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
}
