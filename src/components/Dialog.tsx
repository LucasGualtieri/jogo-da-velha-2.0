import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  className?: string;
  label: string;
  onClose: () => void;
  children: ReactNode;
}

/** Montado = aberto. O <dialog> nativo cuida do foco e da tecla Esc. */
export function Dialog({ className = '', label, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
