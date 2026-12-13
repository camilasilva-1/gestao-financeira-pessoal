import { Accessibility, Contrast, EyeOff, Focus, Link2, Text, Type, Wind } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { preferenciasIniciais } from '../Services/acessibilidade';
import type { Preferencias } from '../Services/acessibilidade';

const opcoes = [
  { id: 'textoMaior', titulo: 'Texto maior', descricao: 'Aumenta o tamanho do texto e dos controles.', Icone: Type },
  { id: 'contrasteReforcado', titulo: 'Contraste reforçado', descricao: 'Realça textos, bordas e campos nos modos claro e escuro.', Icone: Contrast },
  { id: 'espacamentoLeitura', titulo: 'Espaçamento de leitura', descricao: 'Aumenta a distância entre letras, palavras e linhas.', Icone: Text },
  { id: 'linksSublinhados', titulo: 'Sublinhar links', descricao: 'Deixa os links identificáveis também pela forma.', Icone: Link2 },
  { id: 'movimentoReduzido', titulo: 'Menos movimento', descricao: 'Reduz transições e rolagem animada.', Icone: Wind },
  { id: 'focoVisivel', titulo: 'Foco do teclado reforçado', descricao: 'Destaca o item selecionado ao navegar com Tab.', Icone: Focus },
] as const;

interface ConfiguracoesProps {
  preferencias: Preferencias;
  onAlterar: (preferencias: Preferencias) => void;
}

interface OpcaoProps {
  id: keyof Preferencias;
  titulo: string;
  descricao: string;
  Icone: LucideIcon;
  marcada: boolean;
  onMudar: (marcada: boolean) => void;
}

function Opcao({ id, titulo, descricao, Icone, marcada, onMudar }: OpcaoProps) {
  const rotulo = 'preferencia-' + id;
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3 py-3">
      <Icone aria-hidden="true" size={19} className="shrink-0 text-slate-600" />
      <span className="min-w-0 flex-1">
        <span id={rotulo} className="block text-sm font-semibold text-slate-900">{titulo}</span>
        <span id={rotulo + '-descricao'} className="block text-xs text-slate-600">{descricao}</span>
      </span>
      <input type="checkbox" checked={marcada} aria-labelledby={rotulo} aria-describedby={rotulo + '-descricao'}
        className="size-5 shrink-0 accent-[#a8093a]"
        onChange={evento => onMudar(evento.target.checked)} />
    </label>
  );
}

export function Configuracoes({ preferencias, onAlterar }: ConfiguracoesProps) {
  return (
    <section aria-labelledby="titulo-configuracoes" className="mx-auto max-w-3xl space-y-3">
      <div>
        <h1 id="titulo-configuracoes" className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Configurações</h1>
        <p className="mt-1 text-sm text-slate-600">As preferências são salvas neste navegador.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-1 flex items-center gap-2">
          <Accessibility aria-hidden="true" size={22} className="text-[#a8093a]" />
          <h2 className="text-lg font-bold text-slate-900">Acessibilidade</h2>
        </div>
        <ul className="mt-2 divide-y divide-slate-200">
          {opcoes.map(({ id, titulo, descricao, Icone }) => (
            <li key={id}>
              <Opcao id={id} titulo={titulo} descricao={descricao} Icone={Icone} marcada={preferencias[id]}
                onMudar={marcada => onAlterar({ ...preferencias, [id]: marcada })} />
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white px-4 pt-4 shadow-sm sm:px-5">
        <h2 className="text-lg font-bold text-slate-900">Privacidade</h2>
        <Opcao id="ocultarSaldo" titulo="Ocultar saldo ao abrir o painel"
          descricao="Começa com o saldo disponível oculto. Use o ícone de olho para mostrar." Icone={EyeOff}
          marcada={preferencias.ocultarSaldo} onMudar={marcada => onAlterar({ ...preferencias, ocultarSaldo: marcada })} />
      </div>
      <button type="button" onClick={() => onAlterar(preferenciasIniciais)}
        disabled={!Object.values(preferencias).some(Boolean)}
        className="min-h-11 rounded-lg px-2 text-sm font-semibold text-[#a8093a] underline disabled:text-slate-500">
        Restaurar estas preferências
      </button>
    </section>
  );
}
