import { useId, useRef } from 'react';
import type { MouseEvent } from 'react';
import { ChevronDown, Ellipsis, Plus } from 'lucide-react';

interface MenuAcoesProps {
  rotulo: string;
  adicionar?: boolean;
  itens: Array<{ texto: string; executar: () => void; perigo?: boolean }>;
}

export function MenuAcoes({ rotulo, adicionar = false, itens }: MenuAcoesProps) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);

  const posicionar = (evento: MouseEvent<HTMLButtonElement>) => {
    const borda = evento.currentTarget.getBoundingClientRect();
    if (!menu.current) return;
    const largura = Math.min(208, window.innerWidth - 16);
    const esquerda = Math.max(8, Math.min(window.innerWidth - largura - 8, borda.right - largura));
    menu.current.style.width = largura + 'px';
    menu.current.style.left = esquerda + 'px';
    if (window.innerHeight - borda.bottom < itens.length * 44 + 16) {
      menu.current.style.top = 'auto';
      menu.current.style.bottom = (window.innerHeight - borda.top + 5) + 'px';
    } else {
      menu.current.style.top = (borda.bottom + 5) + 'px';
      menu.current.style.bottom = 'auto';
    }
  };

  return (
    <div className="shrink-0">
      <button type="button" aria-label={rotulo} popoverTarget={id} onClick={posicionar}
        className={adicionar
          ? 'flex min-h-10 items-center gap-1.5 rounded-xl bg-[#c4003d] px-3 text-sm font-semibold text-white hover:bg-[#a00032] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[#c4003d]'
          : 'grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 focus-visible:outline-[#c4003d]'}>
        {adicionar ? <><Plus size={15} aria-hidden="true" /> Adicionar <ChevronDown size={14} aria-hidden="true" /></> : <Ellipsis size={20} aria-hidden="true" />}
      </button>
      <div id={id} ref={menu} popover="auto" aria-label={rotulo}
        className="fixed right-auto m-0 rounded-xl border border-slate-200 bg-white p-1 text-left text-sm shadow-xl">
        {itens.map(item => (
          <button key={item.texto} type="button"
            onClick={() => { menu.current?.hidePopover(); item.executar(); }}
            className={`block min-h-10 w-full rounded-lg px-3 py-2 text-left hover:bg-rose-50 focus-visible:outline-[#c4003d] ${item.perigo ? 'text-red-700' : 'text-slate-800'}`}>
            {item.texto}
          </button>
        ))}
      </div>
    </div>
  );
}
