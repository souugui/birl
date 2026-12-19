import { useEffect, useState } from 'react';
import { Delete } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface NumericKeypadModalProps {
  open: boolean;
  title: string;
  unit: string;
  initialValue: number;
  allowDecimal?: boolean;
  onConfirm: (value: number) => void;
  onClose: () => void;
}

export function NumericKeypadModal({
  open,
  title,
  unit,
  initialValue,
  allowDecimal = false,
  onConfirm,
  onClose,
}: NumericKeypadModalProps) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (open) {
      setText(
        initialValue > 0 ? String(initialValue).replace('.', ',') : '',
      );
    }
  }, [open, initialValue]);

  const appendDigit = (digit: string) => {
    setText((prev) => {
      if (digit === ',') {
        if (!allowDecimal || prev.includes(',')) return prev;
        return prev === '' ? '0,' : `${prev},`;
      }
      if (prev.length >= 6) return prev;
      if (prev === '0') return digit;
      return `${prev}${digit}`;
    });
  };

  const handleBackspace = () => {
    setText((prev) => prev.slice(0, -1));
  };

  const handleConfirm = () => {
    const parsed = Number(text.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed >= 0) {
      onConfirm(parsed);
    } else {
      onConfirm(0);
    }
    onClose();
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <ModalDialog open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div
          aria-live="polite"
          className="flex min-h-[72px] items-center justify-center rounded-2xl border-2 border-[#B6D4EE] bg-[#DDF0FF] px-4 py-3 text-center"
        >
          <span className="text-4xl font-extrabold tabular-nums text-[#0F172A]">
            {text || '0'}
          </span>
          <span className="ml-2 text-xl font-bold text-[#334155]">{unit}</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => appendDigit(key)}
              className="min-h-[60px] rounded-2xl border-2 border-[#B6D4EE] bg-white text-2xl font-bold tabular-nums text-[#0F172A] hover:bg-[#DDF0FF] active:bg-[#DDF0FF]"
            >
              {key}
            </button>
          ))}

          {allowDecimal ? (
            <button
              type="button"
              onClick={() => appendDigit(',')}
              className="min-h-[60px] rounded-2xl border-2 border-[#B6D4EE] bg-white text-2xl font-bold text-[#0F172A] hover:bg-[#DDF0FF]"
            >
              ,
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setText('')}
              className="min-h-[60px] rounded-2xl border-2 border-[#B6D4EE] bg-[#F8FAFC] text-lg font-bold text-[#334155] hover:bg-[#DDF0FF]"
            >
              Limpar
            </button>
          )}

          <button
            type="button"
            onClick={() => appendDigit('0')}
            className="min-h-[60px] rounded-2xl border-2 border-[#B6D4EE] bg-white text-2xl font-bold tabular-nums text-[#0F172A] hover:bg-[#DDF0FF]"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Apagar último número"
            className="flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-[#B6D4EE] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#FCE7EE] hover:text-[#9C0D38]"
          >
            <Delete className="h-7 w-7" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[56px] rounded-2xl border-2 border-[#B6D4EE] bg-white text-lg font-bold text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[56px] rounded-2xl bg-[#2C633F] text-lg font-bold text-white hover:bg-[#214D30]"
          >
            Confirmar
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
