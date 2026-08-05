import { toast, type ExternalToast } from 'sonner';

/**
 * Muestra un toast de éxito con estilo AstroLearn
 */
export const notifySuccess = (message: string, description?: string, options?: ExternalToast) => {
  toast.success(message, {
    description,
    style: {
      background: 'var(--hub-surface)',
      color: 'var(--hub-text)',
      border: '1px solid var(--hub-accent)',
    },
    ...options,
  });
};

/**
 * Muestra un toast de error
 */
export const notifyError = (message: string, description?: string, options?: ExternalToast) => {
  toast.error(message, {
    description,
    style: {
      background: '#1a0505',
      color: '#ff4b4b',
      border: '1px solid #ff4b4b',
    },
    ...options,
  });
};

/**
 * Notificación especial de XP
 */
export const notifyXP = (amount: number) => {
  toast('¡Ganaste Experiencia!', {
    description: `+${amount} XP por completar la lección`,
    icon: '✨',
    style: {
      background: 'linear-gradient(135deg, #111 0%, #1e1b4b 100%)',
      color: '#fff',
      border: '1px solid #6366f1',
    },
  });
};
