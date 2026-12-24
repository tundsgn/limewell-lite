import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { IconButton } from './ui';

/* ==========================================================================
   Dialog — native <dialog> with showModal(): centred, focus-trapped, Esc closes
   ========================================================================== */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={`${id}-t`}
      aria-describedby={description ? `${id}-d` : undefined}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      style={width ? { width: `min(${width}px, calc(100vw - 32px))` } : undefined}
    >
      {open && (
        <div className="dialog__inner">
          <div className="dialog__head">
            <div>
              <h2 id={`${id}-t`} className="dialog__title">
                {title}
              </h2>
              {description && (
                <p id={`${id}-d`} className="dialog__desc">
                  {description}
                </p>
              )}
            </div>
            <IconButton label="Close dialog" icon={<X />} variant="ghost" size={32} onClick={onClose} />
          </div>
          {children}
          {footer && <div className="dialog__foot">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/* ==========================================================================
   Toasts
   ========================================================================== */
interface Toast {
  id: number;
  title: string;
  description?: string;
}

const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = ++seq.current;
      setToasts((ts) => [...ts.slice(-2), { ...t, id }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-region" role="status" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span className="toast__icon" aria-hidden="true">
              <Check />
            </span>
            <div className="toast__body">
              <p className="toast__title">{t.title}</p>
              {t.description && <p className="toast__desc">{t.description}</p>}
            </div>
            <IconButton label="Dismiss notification" icon={<X />} variant="ghost" size={32} onClick={() => dismiss(t.id)} />
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
