import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeftRight, ChartNoAxesColumn, CircleUserRound, CreditCard, Eye, EyeOff, LayoutDashboard, LogOut, Menu, Moon, Settings, Sun, Target, Wallet, X } from 'lucide-react';
import { hrefByteBank } from '../Services/navegacao';
import type { Destino, PaginaInterna, SecaoPainel } from '../Services/navegacao';

const secoesPainel = [
  { id: 'visao-geral', titulo: 'Visão geral', Icone: LayoutDashboard },
  { id: 'transacoes', titulo: 'Transações', Icone: ArrowLeftRight },
  { id: 'orcamentos', titulo: 'Orçamentos', Icone: Wallet },
  { id: 'metas', titulo: 'Metas', Icone: Target },
  { id: 'relatorios', titulo: 'Relatórios', Icone: ChartNoAxesColumn },
] as const;

const secoes = [
  ...secoesPainel,
  { id: 'cartoes', titulo: 'Cartões', Icone: CreditCard },
  { id: 'perfil', titulo: 'Meu perfil', Icone: CircleUserRound },
  { id: 'configuracoes', titulo: 'Configurações', Icone: Settings },
] as const;

interface PainelProps {
  nome: string;
  pagina: PaginaInterna | 'painel';
  onLogout: () => void;
  temaEscuro: boolean;
  onAlternarTema: () => void;
  children: ReactNode;
}

function Navegacao({ ativa, onNavigate }: { ativa: Destino; onNavigate: (id: Destino) => void }) {
  return (
    <nav aria-label="Navegação do ByteBank" className="space-y-1.5">
      {secoes.map(({ id, titulo, Icone }) => (
        <a key={id} href={hrefByteBank(id)} onClick={() => onNavigate(id)}
          aria-current={ativa === id ? (hrefByteBank(id).startsWith('#/') ? 'page' : 'location') : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4003d] ${
            ativa === id ? 'bg-rose-50 text-[#a8093a]' : 'text-slate-700 hover:bg-slate-100'
          }`}>
          <Icone size={18} aria-hidden="true" />
          {titulo}
          {ativa === id && <span aria-hidden="true" className="ml-auto size-1.5 shrink-0 rounded-full bg-[#c4003d]" />}
        </a>
      ))}
    </nav>
  );
}

function BotaoTema({ escuro, alternar }: { escuro: boolean; alternar: () => void }) {
  const Icone = escuro ? Sun : Moon;
  return (
    <div className="mt-auto border-t border-slate-200 pt-3">
      <button type="button" onClick={alternar}
        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100">
        <Icone size={18} aria-hidden="true" /> {escuro ? 'Modo claro' : 'Modo escuro'}
      </button>
    </div>
  );
}

export function PainelAutenticado({ nome, pagina, onLogout, temaEscuro, onAlternarTema, children }: PainelProps) {
  const [secaoVisivel, setSecaoVisivel] = useState<SecaoPainel>('visao-geral');
  const secaoAtiva = pagina === 'painel' ? secaoVisivel : pagina;
  const [menuAberto, setMenuAberto] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let quadro = 0;
    const atualizarSecao = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        if (pagina !== 'painel') return;
        const fim = document.documentElement.scrollHeight - window.innerHeight;
        const noFim = fim > 0 && window.scrollY >= fim - 2;
        const referencia = 6.5 * parseFloat(getComputedStyle(document.documentElement).fontSize);
        const visiveis = secoesPainel.flatMap(({ id }) => {
          const topo = document.getElementById(id)?.getBoundingClientRect().top;
          return topo !== undefined && (topo <= referencia || (noFim && topo < window.innerHeight))
            ? [{ id, topo }] : [];
        });
        const maisBaixo = Math.max(...visiveis.map(secao => secao.topo));
        const noMesmoNivel = visiveis.filter(secao => Math.abs(secao.topo - maisBaixo) < 2);
        // Orçamentos e metas podem compartilhar a linha. O clique define qual fica em destaque.
        const escolhida = noMesmoNivel.find(secao => hrefByteBank(secao.id) === window.location.hash);
        setSecaoVisivel(escolhida?.id ?? noMesmoNivel[0]?.id ?? 'visao-geral');
      });
    };

    atualizarSecao();
    window.addEventListener('scroll', atualizarSecao, { passive: true });
    window.addEventListener('resize', atualizarSecao);
    const telaLarga = window.matchMedia('(min-width: 1024px)');
    const fecharEmTelaLarga = () => { if (telaLarga.matches) menu.current?.close(); };
    telaLarga.addEventListener('change', fecharEmTelaLarga);

    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('scroll', atualizarSecao);
      window.removeEventListener('resize', atualizarSecao);
      telaLarga.removeEventListener('change', fecharEmTelaLarga);
    };
  }, [pagina]);

  const irPara = (id: Destino) => {
    const secao = secoesPainel.find(item => item.id === id);
    if (secao) setSecaoVisivel(secao.id);
    if (menu.current?.open) menu.current.close();
  };

  return (
    <div className="bytebank-autenticado min-h-screen bg-slate-50 text-slate-900">
      <a href="#conteudo-principal" onClick={evento => {
        evento.preventDefault();
        document.getElementById('conteudo-principal')?.focus();
      }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:p-2">Ir para o conteúdo</a>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 bg-gradient-to-r from-[#f0005c] via-[#e6004c] to-[#cc092f] px-3 text-white shadow-sm sm:gap-6 sm:px-6">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Abrir menu de navegação" aria-expanded={menuAberto}
            aria-controls="navegacao-movel"
            onClick={() => { menu.current?.showModal(); setMenuAberto(true); }}
            className="grid size-10 place-items-center rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 focus-visible:outline-white lg:hidden">
            <Menu size={19} aria-hidden="true" />
          </button>
          <a href="#visao-geral" onClick={() => irPara('visao-geral')} className="whitespace-nowrap text-base font-extrabold tracking-tight focus-visible:outline-white sm:text-xl">
            ByteBank <span className="hidden text-xs font-light min-[375px]:inline sm:text-sm">Finance</span>
          </a>
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <a href={hrefByteBank('perfil')} onClick={() => irPara('perfil')} aria-label={`Meu perfil: ${nome}`}
            className="flex min-w-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-2 py-2 hover:bg-white/20 focus-visible:outline-white sm:px-3">
            <CircleUserRound size={17} className="shrink-0" aria-hidden="true" />
            <span title={nome} className="truncate text-xs font-semibold sm:text-sm">{nome}</span>
          </a>
          <button type="button" onClick={onLogout} className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 text-xs font-semibold hover:bg-white/20 focus-visible:outline-white sm:px-3">
            <LogOut size={15} aria-hidden="true" /> Sair
          </button>
        </div>
      </header>

      <dialog id="navegacao-movel" ref={menu} aria-labelledby="titulo-menu-movel"
        onClose={() => setMenuAberto(false)}
        onClick={evento => { if (evento.target === evento.currentTarget) menu.current?.close(); }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-full max-h-none w-[min(18rem,85vw)] max-w-none overflow-y-auto bg-white p-0 text-slate-700 backdrop:bg-slate-900/40">
        <div className="flex min-h-full flex-col gap-4 p-4">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <p id="titulo-menu-movel" className="font-bold text-[#a8093a]">ByteBank Finance</p>
            <button type="button" onClick={() => menu.current?.close()} aria-label="Fechar menu de navegação"
              className="grid size-10 place-items-center rounded-lg hover:bg-slate-100 focus-visible:outline-[#c4003d]">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <Navegacao ativa={secaoAtiva} onNavigate={irPara} />
          <BotaoTema escuro={temaEscuro} alternar={onAlternarTema} />
        </div>
      </dialog>

      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] flex-col gap-5 self-start overflow-y-auto border-r border-slate-200 bg-white px-4 py-6 lg:flex">
          <Navegacao ativa={secaoAtiva} onNavigate={irPara} />
          <BotaoTema escuro={temaEscuro} alternar={onAlternarTema} />
        </aside>
        <main id="conteudo-principal" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[90rem] space-y-6 px-3 pb-10 pt-4 sm:px-6 xl:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function SaldoDisponivel({ valor, ocultarAoAbrir }: { valor: number; ocultarAoAbrir: boolean }) {
  const [oculto, setOculto] = useState(ocultarAoAbrir);

  return (
    <section aria-label="Saldo disponível" className="flex items-center justify-between gap-3 rounded-b-[2rem] rounded-t-2xl bg-gradient-to-r from-[#f0005c] via-[#e6004c] to-[#cc092f] px-5 py-7 text-white shadow-md sm:px-8 sm:py-9">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/95 sm:text-sm">
          <Wallet size={18} aria-hidden="true" /> Meu saldo disponível
        </p>
        <p className="mt-2 break-words text-2xl font-extrabold tabular-nums sm:text-4xl">
          {oculto ? <span aria-label="Saldo oculto">••••••</span> : valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
      <button type="button" aria-label={oculto ? 'Mostrar saldo' : 'Ocultar saldo'}
        onClick={() => setOculto(valorAtual => !valorAtual)}
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 focus-visible:outline-white">
        {oculto ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
      </button>
    </section>
  );
}
