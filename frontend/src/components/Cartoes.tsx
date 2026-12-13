import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CreditCard, Plus, Wallet } from 'lucide-react';
import type { CategoriaAPI } from '../types';
import { dataLocal, dinheiroCartao, registrarDespesa, salvarCartao, tiposCartao, useCartoes } from '../Services/cartoes';
import type { Cartao, TipoCartao } from '../Services/cartoes';
import { situacaoOrcamento } from '../Services/orcamentos';
import { hrefByteBank } from '../Services/navegacao';
import { DialogoFormulario } from './DialogoFormulario';
import { MenuAcoes } from './MenuAcoes';

const campo = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus-visible:outline-[#c4003d]';
const primaria = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#c4003d] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#a00032] disabled:opacity-60';

type Formulario =
  | { acao: 'cartao'; id: number | null; tipo: TipoCartao; nome: string; limite: string }
  | { acao: 'despesa'; cartao: Cartao; descricao: string; valor: string; data: string; categoria: string };

const icones = { CREDITO: CreditCard, DEBITO: Wallet };
const cores = { CREDITO: 'bg-rose-100 text-rose-800', DEBITO: 'bg-emerald-100 text-emerald-800' };

export function ResumoCartoes() {
  const estado = useCartoes(dataLocal().slice(0, 7), 0);
  return (
    <section aria-labelledby="titulo-resumo-cartoes">
      <h2 id="titulo-resumo-cartoes" className="mb-2 text-lg font-bold text-slate-900">Cartões no mês</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {tiposCartao.map(({ tipo, nome }) => {
          const lista = estado?.cartoes.filter(cartao => cartao.tipo === tipo) ?? [];
          const gasto = lista.reduce((soma, cartao) => soma + cartao.gasto, 0);
          const Icone = icones[tipo];
          return (
            <a key={tipo} href={hrefByteBank('cartoes')} aria-label={'Ver cartões de ' + nome.toLowerCase()}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-rose-300">
              <span className={'grid size-10 shrink-0 place-items-center rounded-xl ' + cores[tipo]}><Icone size={19} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <strong className="block text-sm text-slate-900">{nome}</strong>
                <span className="block break-words text-xs text-slate-600">
                  {!estado ? 'Carregando…' : estado.erro ? 'Resumo indisponível'
                    : lista.length ? lista.length + (lista.length === 1 ? ' cartão cadastrado' : ' cartões cadastrados') : 'Nenhum cartão cadastrado'}
                </span>
              </span>
              {estado && !estado.erro && <span className="text-right text-sm font-bold tabular-nums text-slate-900">
                {dinheiroCartao(gasto)}<span className="block text-xs font-normal text-slate-600">Gastos no mês</span>
              </span>}
              <ArrowUpRight size={17} className="shrink-0 text-slate-500" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </section>
  );
}

function FichaCartao({ cartao, editar, adicionar }: { cartao: Cartao; editar: () => void; adicionar: () => void }) {
  const Icone = icones[cartao.tipo];
  const faixa = cartao.limite === null ? null : situacaoOrcamento({ limite: cartao.limite, gasto: cartao.gasto });
  const restante = cartao.limite === null ? 0 : Math.round((cartao.limite - cartao.gasto) * 100) / 100;
  const percentual = faixa ? faixa.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '';
  return (
    <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className={'grid size-9 shrink-0 place-items-center rounded-lg ' + cores[cartao.tipo]}><Icone size={18} aria-hidden="true" /></span>
        <h3 className="min-w-0 flex-1 break-words text-sm font-bold text-slate-900">{cartao.nome}</h3>
        {faixa && <span className={'rounded-full px-2 py-0.5 text-xs font-semibold ' + faixa.texto}>{faixa.titulo}</span>}
        <MenuAcoes rotulo={'Ações de ' + cartao.nome} itens={[{ texto: 'Editar cartão', executar: editar }]} />
      </div>
      {faixa && (
        <div>
          <p className="mb-1 flex justify-between text-xs text-slate-700"><span>Limite usado no mês</span><strong>{percentual}</strong></p>
          <div role="progressbar" aria-label={'Uso do limite de ' + cartao.nome} aria-valuenow={Math.min(100, faixa.percentual)}
            aria-valuetext={percentual} className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={'h-full rounded-full ' + faixa.barra} style={{ width: Math.min(100, faixa.percentual) + '%' }} />
          </div>
        </div>
      )}
      <dl className={'grid gap-2 text-xs ' + (faixa ? 'grid-cols-3' : 'grid-cols-2')}>
        <div><dt className="text-slate-600">Gasto no mês</dt><dd className="break-words font-bold text-slate-900">{dinheiroCartao(cartao.gasto)}</dd></div>
        {cartao.limite === null ? (
          <div><dt className="text-slate-600">Lançamentos</dt><dd className="font-bold text-slate-900">{cartao.despesas.length}</dd></div>
        ) : (
          <>
            <div><dt className="text-slate-600">Limite cadastrado</dt><dd className="break-words font-bold text-slate-900">{dinheiroCartao(cartao.limite)}</dd></div>
            <div><dt className="text-slate-600">{restante < 0 ? 'Excedeu' : 'Restante estimado'}</dt>
              <dd className={'break-words font-bold ' + (restante < 0 ? 'text-red-700' : 'text-emerald-700')}>{dinheiroCartao(Math.abs(restante))}</dd></div>
          </>
        )}
      </dl>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
        <button type="button" onClick={adicionar} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-[#a8093a] hover:bg-rose-100">
          <Plus size={15} aria-hidden="true" /> Adicionar despesa
        </button>
        {!cartao.despesas.length && <span className="text-xs text-slate-600">Sem despesas neste mês.</span>}
      </div>
      {cartao.despesas.length > 0 && (
        <details>
          <summary className="cursor-pointer rounded px-1 text-sm font-semibold text-slate-800">Despesas do mês ({cartao.despesas.length})</summary>
          <ul className="mt-2 divide-y divide-slate-100">
            {cartao.despesas.map(despesa => (
              <li key={despesa.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0"><p className="break-words font-medium text-slate-900">{despesa.descricao}</p>
                  <p className="text-xs text-slate-600">{despesa.data.split('-').reverse().join('/')} {despesa.categoria && ' · ' + despesa.categoria}</p></div>
                <span className="shrink-0 font-semibold tabular-nums text-slate-800">{dinheiroCartao(despesa.valor)}</span>
              </li>
            ))}
          </ul>
          <a href={hrefByteBank('transacoes')} className="inline-block rounded px-1 pt-1 text-xs font-semibold text-[#a8093a] underline">Gerenciar em Transações</a>
        </details>
      )}
    </article>
  );
}

export function Cartoes({ categorias, onDespesaSalva }: { categorias: CategoriaAPI[]; onDespesaSalva: () => void }) {
  const [mes, setMes] = useState(() => dataLocal().slice(0, 7));
  const [revisao, setRevisao] = useState(0);
  const estado = useCartoes(mes, revisao);
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  const abrir = (novo: Formulario) => {
    setErro('');
    setMensagem('');
    setFormulario(novo);
  };

  const novoCartao = (tipo: TipoCartao) => abrir({ acao: 'cartao', id: null, tipo, nome: '', limite: '' });

  const confirmar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!formulario || salvando) return;
    const janela = evento.currentTarget.closest('dialog');
    setSalvando(true);
    setErro('');
    try {
      if (formulario.acao === 'cartao') {
        await salvarCartao(formulario.id, {
          nome: formulario.nome.trim(), tipo: formulario.tipo,
          limite: formulario.tipo === 'CREDITO' ? Number(formulario.limite) : null,
        });
        setMensagem('Cartão salvo.');
      } else {
        await registrarDespesa(formulario.cartao.id, {
          descricao: formulario.descricao.trim(), valor: Number(formulario.valor),
          data: formulario.data, categoriaId: Number(formulario.categoria),
        });
        setMes(formulario.data.slice(0, 7));
        onDespesaSalva();
        setMensagem('Despesa registrada no cartão e em Transações.');
      }
      setRevisao(valor => valor + 1);
      janela?.close();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section aria-labelledby="titulo-cartoes" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="titulo-cartoes" className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Meus cartões</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">Acompanhe as despesas que você registrou em cada cartão no mês. O limite restante do crédito é uma estimativa.</p>
        </div>
        <label className="block text-sm font-medium text-slate-700">Mês dos lançamentos
          <input type="month" className={campo} value={mes} min="1000-01" max="9999-12"
            onChange={evento => { if (/^\d{4}-\d{2}$/.test(evento.target.value)) setMes(evento.target.value); }} />
        </label>
      </div>
      {mensagem && <p role="status" className="text-sm font-medium text-emerald-700">{mensagem}</p>}
      {!estado ? <p role="status" className="text-sm text-slate-600">Carregando cartões…</p>
        : estado.erro ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-red-700">
          Não foi possível consultar seus cartões.
          <button type="button" onClick={() => setRevisao(valor => valor + 1)} className="font-semibold underline">Tentar novamente</button>
        </div>
        : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {tiposCartao.map(({ tipo, nome }) => {
              const lista = estado.cartoes.filter(cartao => cartao.tipo === tipo);
              return (
                <section key={tipo} aria-label={'Cartões de ' + nome.toLowerCase()} className="min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">Cartões de {nome.toLowerCase()}</h2>
                    <button type="button" className={primaria + ' w-44 max-w-full whitespace-nowrap'} onClick={() => novoCartao(tipo)}>
                      <Plus size={16} aria-hidden="true" /> Adicionar {nome.toLowerCase()}
                    </button>
                  </div>
                  {lista.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">Nenhum cartão de {nome.toLowerCase()} cadastrado.</p>}
                  {lista.map(cartao => (
                    <FichaCartao key={cartao.id} cartao={cartao}
                      editar={() => abrir({ acao: 'cartao', id: cartao.id, tipo, nome: cartao.nome, limite: String(cartao.limite ?? '') })}
                      adicionar={() => abrir({ acao: 'despesa', cartao, descricao: '', valor: '', data: mes === dataLocal().slice(0, 7) ? dataLocal() : mes + '-01', categoria: '' })} />
                  ))}
                </section>
              );
            })}
          </div>
        )}
      {formulario && (
        <DialogoFormulario titulo={formulario.acao === 'cartao' ? (formulario.id === null ? 'Cadastrar cartão' : 'Editar cartão') : 'Adicionar despesa'}
          onClose={() => setFormulario(null)} ocupado={salvando}>
          <form onSubmit={confirmar} className="space-y-3">
            {formulario.acao === 'cartao' ? (
              <>
                <p className="text-sm text-slate-600">Tipo {formulario.tipo === 'CREDITO' ? 'crédito' : 'débito'}</p>
                <label className="block text-sm font-medium">Nome do cartão
                  <input required maxLength={80} className={campo} value={formulario.nome}
                    onChange={evento => setFormulario({ ...formulario, nome: evento.target.value })} />
                </label>
                {formulario.tipo === 'CREDITO' && <label className="block text-sm font-medium">Limite (R$)
                  <input required type="number" inputMode="decimal" min="0.01" max="999999999999.99" step="0.01"
                    className={campo} value={formulario.limite} onChange={evento => setFormulario({ ...formulario, limite: evento.target.value })} />
                </label>}
              </>
            ) : (
              <>
                <p className="text-sm text-slate-600">{formulario.cartao.nome} · O lançamento também aparece em Transações.</p>
                <label className="block text-sm font-medium">Descrição
                  <input required maxLength={255} className={campo} value={formulario.descricao}
                    onChange={evento => setFormulario({ ...formulario, descricao: evento.target.value })} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-medium">Valor (R$)
                    <input required type="number" inputMode="decimal" min="0.01" max="999999999999.99" step="0.01"
                      className={campo} value={formulario.valor} onChange={evento => setFormulario({ ...formulario, valor: evento.target.value })} />
                  </label>
                  <label className="block text-sm font-medium">Data
                    <input required type="date" min="1000-01-01" max="9999-12-31" className={campo} value={formulario.data}
                      onChange={evento => setFormulario({ ...formulario, data: evento.target.value })} />
                  </label>
                </div>
                <label className="block text-sm font-medium">Categoria
                  <select required className={campo} value={formulario.categoria}
                    onChange={evento => setFormulario({ ...formulario, categoria: evento.target.value })}>
                    <option value="">Selecione uma categoria</option>
                    {categorias.map(categoria => <option key={categoria.idCategoria} value={categoria.idCategoria}>{categoria.nome}</option>)}
                  </select>
                </label>
                {categorias.length === 0 && <p className="text-xs text-slate-600">Categorias indisponíveis. Reabra a página para tentar novamente.</p>}
              </>
            )}
            {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" disabled={salvando} onClick={evento => evento.currentTarget.closest('dialog')?.close()}
                className="min-h-10 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancelar</button>
              <button type="submit" disabled={salvando || (formulario.acao === 'despesa' && categorias.length === 0)} className={primaria}>
                {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </form>
        </DialogoFormulario>
      )}
    </section>
  );
}
