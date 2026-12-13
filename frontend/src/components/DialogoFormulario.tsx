import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogoFormularioProps {
  titulo: string;
  onClose: () => void;
  ocupado?: boolean;
  children: ReactNode;
}

export function DialogoFormulario({ titulo, onClose, ocupado = false, children }: DialogoFormularioProps) {
  const id = useId();
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogo} aria-labelledby={id} onClose={onClose}
      onCancel={evento => { if (ocupado) evento.preventDefault(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] max-w-none overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-900/45 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h2 id={id} className="text-lg font-bold">{titulo}</h2>
        <button type="button" aria-label="Fechar formulário" disabled={ocupado} onClick={() => dialogo.current?.close()}
          className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 focus-visible:outline-[#c4003d] disabled:opacity-50">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
