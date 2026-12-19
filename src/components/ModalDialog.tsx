import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  lightDismiss?: boolean;
  hideCloseButton?: boolean;
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  lightDismiss = true,
  hideCloseButton = false,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = lightDismiss && isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (lightDismiss && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [lightDismiss, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: lightDismiss ? 'any' : 'closerequest' } as Record<string, string>)}
    >
      <div className="rounded-2xl border border-[#D7E3EC] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h1 id={titleId} className="text-2xl font-semibold leading-snug text-[#0F172A]">
            {title}
          </h1>
          {!hideCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
