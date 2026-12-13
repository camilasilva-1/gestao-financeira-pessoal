import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CircleUserRound, Copy, Mail, Settings } from 'lucide-react';
import type { Preferencias } from '../Services/acessibilidade';
import { hrefByteBank } from '../Services/navegacao';
import type { DadosPerfil } from '../types';

interface MeuPerfilProps {
  perfil: DadosPerfil | null;
  preferencias: Preferencias;
  temaEscuro: boolean;
  onSave: (nome: string, salarioLiquido: number | null) => Promise<void>;
}

const campo = 'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 focus-visible:outline-[#c4003d]';

function iniciaisDoNome(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  return [partes[0], partes.length > 1 ? partes.at(-1) : '']
    .map(parte => Array.from(parte ?? '')[0] ?? '').join('').toLocaleUpperCase('pt-BR');
}

export function MeuPerfil({ perfil, preferencias, temaEscuro, onSave }: MeuPerfilProps) {
  const [nome, setNome] = useState<string | null>(null);
  const [salario, setSalario] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [avisoCopia, setAvisoCopia] = useState('');
  const nomeExibido = nome ?? perfil?.nome ?? '';
  const salarioExibido = salario ?? (perfil?.salarioLiquido == null ? '' : String(perfil.salarioLiquido));
  const salarioInformado = salarioExibido === '' ? null : Number(salarioExibido);
  const alterado = nomeExibido.trim() !== (perfil?.nome ?? '') || salarioInformado !== (perfil?.salarioLiquido ?? null);
  const { ocultarSaldo, ...acessibilidade } = preferencias;
  const ajustesAtivos = Object.values(acessibilidade).filter(Boolean).length;
  const iniciais = iniciaisDoNome(perfil?.nome ?? '');

  const descartar = () => {
    setNome(null);
    setSalario(null);
    setErro('');
    setMensagem('');
  };

  const salvar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!alterado || salvando) return;
    setErro('');
    setMensagem('');

    if (!nomeExibido.trim()) {
      setErro('Informe seu nome.');
      return;
    }

    setSalvando(true);
    try {
      await onSave(nomeExibido.trim(), salarioInformado);
      setNome(null);
      setSalario(null);
      setMensagem('Perfil atualizado.');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível atualizar seu perfil.');
    } finally {
      setSalvando(false);
    }
  };

  const copiarEmail = async () => {
    if (!perfil?.email) return;
    setAvisoCopia('');
    try {
      await navigator.clipboard.writeText(perfil.email);
      setAvisoCopia('E-mail copiado.');
    } catch {
      setAvisoCopia('Não foi possível copiar. Selecione o e-mail para copiar manualmente.');
    }
  };

  return (
    <section aria-labelledby="titulo-perfil" className="mx-auto max-w-5xl space-y-4">
      <h1 id="titulo-perfil" className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Meu perfil</h1>

      <div className="rounded-2xl bg-gradient-to-r from-[#a8093a] via-[#c4003d] to-[#cc092f] p-4 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl border border-white/40 bg-white font-extrabold text-xl text-[#a8093a] sm:size-[4.5rem] sm:text-2xl">
            {iniciais || <CircleUserRound size={30} />}
          </span>
          <div className="min-w-0 flex-1">
            {perfil ? (
              <>
                <p className="break-words text-lg font-bold sm:text-2xl">{perfil.nome}</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm">
                  <Mail size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span className="break-all">{perfil.email}</span>
                </p>
              </>
            ) : (
              <p className="text-sm">Perfil indisponível. Entre novamente para carregar seus dados.</p>
            )}
          </div>
          {perfil?.email && (
            <button type="button" onClick={() => { void copiarEmail(); }}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-white/40 bg-white/10 px-3 text-sm font-semibold hover:bg-white/20 focus-visible:outline-white sm:w-auto">
              <Copy size={16} aria-hidden="true" /> Copiar e-mail
            </button>
          )}
        </div>
        {avisoCopia && <p className="mt-2 text-sm font-medium" role="status">{avisoCopia}</p>}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {perfil && (
          <section aria-labelledby="titulo-dados-perfil" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 id="titulo-dados-perfil" className="text-lg font-bold text-slate-900">Dados do perfil</h2>
            <form onSubmit={salvar} className="mt-3 space-y-3">
              <div>
                <label htmlFor="perfil-nome" className="mb-1 block text-sm font-medium text-slate-700">Nome</label>
                <input id="perfil-nome" name="nome" autoComplete="name" required maxLength={255} disabled={salvando}
                  className={campo} value={nomeExibido} onChange={evento => setNome(evento.target.value)} />
              </div>
              <div>
                <label htmlFor="perfil-salario" className="mb-1 block text-sm font-medium text-slate-700">Salário líquido (R$) · opcional</label>
                <input id="perfil-salario" type="number" inputMode="decimal" min="0" step="0.01" disabled={salvando}
                  aria-describedby="perfil-salario-ajuda" className={campo}
                  value={salarioExibido} onChange={evento => setSalario(evento.target.value)} />
                <p id="perfil-salario-ajuda" className="mt-1 text-xs text-slate-600">Valor de referência usado no planejamento financeiro.</p>
              </div>
              {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
              {mensagem && <p role="status" className="text-sm text-emerald-700">{mensagem}</p>}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button type="submit" disabled={salvando || !alterado}
                  className="min-h-11 rounded-xl bg-[#c4003d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#a00032] disabled:opacity-60">
                  {salvando ? 'Salvando…' : 'Salvar alterações'}
                </button>
                {alterado && (
                  <button type="button" disabled={salvando} onClick={descartar}
                    className="min-h-11 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Descartar edição</button>
                )}
              </div>
            </form>
          </section>
        )}

        <section aria-labelledby="titulo-preferencias-perfil" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <Settings size={19} aria-hidden="true" className="shrink-0 text-[#a8093a]" />
            <h2 id="titulo-preferencias-perfil" className="text-lg font-bold text-slate-900">Preferências neste navegador</h2>
          </div>
          <dl className="mt-3 divide-y divide-slate-100 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
              <dt className="text-slate-600">Tema</dt>
              <dd className="font-semibold text-slate-900">{temaEscuro ? 'Escuro' : 'Claro'}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
              <dt className="text-slate-600">Saldo ao abrir o painel</dt>
              <dd className="font-semibold text-slate-900">{ocultarSaldo ? 'Oculto' : 'Visível'}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
              <dt className="text-slate-600">Acessibilidade</dt>
              <dd className="font-semibold text-slate-900">{ajustesAtivos === 0 ? 'Padrão' : (ajustesAtivos === 1 ? '1 ajuste ativo' : ajustesAtivos + ' ajustes ativos')}</dd>
            </div>
          </dl>
          <a href={hrefByteBank('configuracoes')}
            className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-50 px-3 text-sm font-semibold text-[#a8093a] hover:bg-rose-100">
            Abrir configurações <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </section>
      </div>
    </section>
  );
}
