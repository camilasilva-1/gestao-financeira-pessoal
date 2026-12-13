import { useEffect, useState } from 'react';
import { API_URL } from '../Services/api';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { Target, Wallet } from 'lucide-react';
import type { Orcamento, OrcamentoAPI, CategoriaAPI } from '../types';
import { DialogoFormulario } from './DialogoFormulario';
import { MenuAcoes } from './MenuAcoes';
import { situacaoOrcamento } from '../Services/orcamentos';

interface Meta {
  id: string;
  nome: string;
  valorAlvo: number;
  valorAtual: number;
  dataLimite: string;
  diasRestantes: number;
  valorMensalNecessario: number;
}

interface MetaAPI {
  idMeta: number;
  nome: string;
  valorObjetivo: number;
  valorAcumulado: number | null;
  dataDesejada: string;
  diasRestantes: number | null;
  valorMensalNecessario: number | null;
}

type Formulario =
  | { tipo: 'orcamento'; categoria: string; limite: string }
  | { tipo: 'meta'; id?: string; nome: string; objetivo: string; guardado: string; prazo: string }
  | { tipo: 'movimento'; meta: Meta; acao: 'guardar' | 'resgatar'; valor: string };

interface OrcamentosEMetasProps {
  orcamentos: Orcamento[];
  setOrcamentos: Dispatch<SetStateAction<Orcamento[]>>;
  categoriasAPI: CategoriaAPI[];
  carregandoOrcamentos: boolean;
  erroOrcamentos: boolean;
}

const dinheiro = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const porcentagem = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
const campo = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus-visible:outline-[#c4003d]';
const acaoPrimaria = 'rounded-xl bg-[#c4003d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a00032] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[#c4003d] disabled:opacity-60';

const adaptarMeta = (dados: MetaAPI): Meta => ({
  id: String(dados.idMeta),
  nome: dados.nome,
  valorAlvo: Number(dados.valorObjetivo),
  valorAtual: Number(dados.valorAcumulado ?? 0),
  dataLimite: dados.dataDesejada,
  diasRestantes: Number(dados.diasRestantes ?? 0),
  valorMensalNecessario: Number(dados.valorMensalNecessario ?? 0),
});

function enviar(path: string, metodo: 'POST' | 'PUT' | 'DELETE', dados?: object) {
  return fetch(API_URL + path, {
    method: metodo,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: dados ? JSON.stringify(dados) : undefined,
  });
}

export function OrcamentosEMetas({ orcamentos, setOrcamentos, categoriasAPI, carregandoOrcamentos, erroOrcamentos }: OrcamentosEMetasProps) {
  const usuarioId = localStorage.getItem('usuarioId');
  const [metas, setMetas] = useState<Meta[]>([]);
  const [carregandoMetas, setCarregandoMetas] = useState(Boolean(usuarioId));
  const [erroMetas, setErroMetas] = useState('');
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    const consulta = new AbortController();
    fetch(API_URL + '/metas/usuario/' + usuarioId, { credentials: 'include', signal: consulta.signal })
      .then(async resposta => {
        if (!resposta.ok) throw new Error('Metas indisponíveis');
        const dados: MetaAPI[] = await resposta.json();
        if (!consulta.signal.aborted) setMetas(dados.map(adaptarMeta));
      })
      .catch(() => {
        if (!consulta.signal.aborted) setErroMetas('Não foi possível carregar suas metas.');
      })
      .finally(() => { if (!consulta.signal.aborted) setCarregandoMetas(false); });
    return () => consulta.abort();
  }, [usuarioId]);

  const abrir = (novo: Formulario) => {
    setErro('');
    setFeedback('');
    setFormulario(novo);
  };

  const confirmar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (ocupado || !formulario) return;
    const janela = evento.currentTarget.closest('dialog');
    setErro('');
    if (!usuarioId) {
      setErro('Entre novamente para salvar.');
      return;
    }
    setOcupado(true);
    try {
      if (formulario.tipo === 'orcamento') {
        const categoria = categoriasAPI.find(item => item.nome === formulario.categoria);
        const limite = Number(formulario.limite);
        if (!categoria || !Number.isFinite(limite) || limite <= 0) {
          throw new Error('Selecione uma categoria e informe um limite maior que zero.');
        }
        const anterior = orcamentos.find(item => item.categoria === categoria.nome);
        const caminho = anterior ? '/orcamentos/' + anterior.id : '/orcamentos';
        const resposta = await enviar(caminho, anterior ? 'PUT' : 'POST', {
          limiteValor: limite,
          usuario: { idUsuario: Number(usuarioId) },
          categoria: { idCategoria: categoria.idCategoria },
        });
        if (!resposta.ok) throw new Error('Não foi possível salvar o orçamento.');
        const dados: OrcamentoAPI = await resposta.json();
        const salvo: Orcamento = {
          id: String(dados.idOrcamento), categoria: dados.categoria.nome,
          limite: Number(dados.limiteValor), gasto: anterior?.gasto ?? 0,
        };

        // O valor válido é o gasto do mês retornado pelo servidor.
        try {
          const gasto = await fetch(API_URL + '/orcamentos/' + salvo.id + '/gasto', { credentials: 'include' });
          if (gasto.ok) salvo.gasto = Number(await gasto.json());
        } catch {
          // A gravação já ocorreu. A próxima consulta do painel atualiza o gasto.
        }
        setOrcamentos(atuais => {
          const existe = atuais.some(item => item.id === salvo.id);
          return existe ? atuais.map(item => item.id === salvo.id ? salvo : item) : [...atuais, salvo];
        });
        setFeedback('Orçamento salvo.');
      } else {
        let resposta: Response;
        if (formulario.tipo === 'meta') {
          const objetivo = Number(formulario.objetivo);
          const acumulado = Number(formulario.guardado);
          if (!formulario.nome.trim() || !Number.isFinite(objetivo) || objetivo <= 0
              || !Number.isFinite(acumulado) || acumulado < 0 || !formulario.prazo) {
            throw new Error('Informe o nome, um valor-alvo positivo, um valor guardado válido e o prazo.');
          }
          const detalhes = { nome: formulario.nome.trim(), valorObjetivo: objetivo, dataDesejada: formulario.prazo };
          resposta = formulario.id
            ? await enviar('/metas/' + formulario.id + '/usuario/' + usuarioId + '/detalhes', 'PUT', detalhes)
            : await enviar('/metas/criar/' + usuarioId, 'POST', { ...detalhes, valorAcumulado: acumulado });
        } else {
          const valor = Number(formulario.valor);
          if (!Number.isFinite(valor) || valor <= 0) throw new Error('Informe um valor maior que zero.');
          const novoValor = formulario.meta.valorAtual + (formulario.acao === 'guardar' ? valor : -valor);
          if (novoValor < 0) throw new Error('O resgate não pode ultrapassar o valor guardado.');
          resposta = await enviar('/metas/' + formulario.meta.id + '/usuario/' + usuarioId, 'PUT', {
            valorAcumulado: Number(novoValor.toFixed(2)),
          });
        }
        if (!resposta.ok) throw new Error('Não foi possível salvar a meta.');
        const salva = adaptarMeta(await resposta.json());
        setMetas(atuais => atuais.some(item => item.id === salva.id)
          ? atuais.map(item => item.id === salva.id ? salva : item)
          : [...atuais, salva]);
        setFeedback('Meta salva.');
      }
      janela?.close();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar.');
    } finally {
      setOcupado(false);
    }
  };

  const remover = async (tipo: 'orcamento' | 'meta', id: string, nome: string) => {
    if (!usuarioId || !window.confirm('Excluir ' + nome + '?')) return;
    setErro('');
    setFeedback('');
    try {
      const rota = tipo === 'orcamento' ? '/orcamentos/' + id : '/metas/' + id + '/usuario/' + usuarioId;
      const resposta = await enviar(rota, 'DELETE');
      if (!resposta.ok) throw new Error();
      if (tipo === 'orcamento') setOrcamentos(atuais => atuais.filter(item => item.id !== id));
      else setMetas(atuais => atuais.filter(item => item.id !== id));
      setFeedback('Registro excluído.');
    } catch {
      setErro('Não foi possível excluir o registro.');
    }
  };

  const tituloFormulario = formulario?.tipo === 'orcamento'
    ? (orcamentos.some(item => item.categoria === formulario.categoria) ? 'Editar orçamento' : 'Novo orçamento')
    : formulario?.tipo === 'meta' ? (formulario.id ? 'Editar meta financeira' : 'Nova meta financeira')
      : formulario?.acao === 'guardar' ? 'Guardar valor' : 'Resgatar valor';

  return (
    <div>
      {(feedback || (erro && !formulario)) && <div className="mb-3">
        {feedback && <p role="status" className="mt-1 text-sm text-emerald-700">{feedback}</p>}
        {erro && !formulario && <p role="alert" className="mt-1 text-sm text-red-700">{erro}</p>}
      </div>}
      <div className="grid items-start gap-4 md:grid-cols-2">
        <section id="orcamentos" aria-labelledby="titulo-orcamentos" className="min-w-0 scroll-mt-24 space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="titulo-orcamentos" className="text-lg font-bold text-slate-800">Orçamentos por categoria</h2>
              <p className="text-sm text-slate-600">Acompanhe os limites do mês atual.</p>
            </div>
            <MenuAcoes rotulo="Adicionar orçamento" adicionar itens={[{
              texto: 'Novo orçamento', executar: () => abrir({ tipo: 'orcamento', categoria: '', limite: '' }),
            }]} />
          </div>
          {carregandoOrcamentos && <p role="status" className="text-sm text-slate-600">Carregando orçamentos…</p>}
          {erroOrcamentos && <p role="alert" className="text-sm text-red-700">Não foi possível consultar os orçamentos.</p>}
          {!carregandoOrcamentos && !erroOrcamentos && !orcamentos.length && <p className="text-sm text-slate-600">Nenhum orçamento cadastrado.</p>}
          {orcamentos.map(orc => {
            const faixa = situacaoOrcamento(orc);
            const { percentual } = faixa;
            const saldo = orc.limite - orc.gasto;
            return (
              <article key={orc.id} className="space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:px-4">
                <div className="flex items-center gap-2">
                  <Wallet size={18} className="shrink-0 text-[#c4003d]" aria-hidden="true" />
                  <h3 className="min-w-0 flex-1 break-words text-sm font-semibold text-slate-900">{orc.categoria}</h3>
                  <span className={'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ' + faixa.texto}>{faixa.titulo}</span>
                  <MenuAcoes rotulo={'Ações de orçamento de ' + orc.categoria} itens={[
                    { texto: 'Editar orçamento', executar: () => abrir({ tipo: 'orcamento', categoria: orc.categoria, limite: String(orc.limite) }) },
                    { texto: 'Excluir orçamento', perigo: true, executar: () => { void remover('orcamento', orc.id, orc.categoria); } },
                  ]} />
                </div>
                <div>
                  <p className="mb-1 flex justify-between gap-2 text-xs text-slate-700"><span>Utilizado</span><strong>{porcentagem(percentual)}</strong></p>
                  <div role="progressbar" aria-label={'Utilização do orçamento de ' + orc.categoria}
                    aria-valuenow={Math.min(100, percentual)} aria-valuetext={porcentagem(percentual)}
                    className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={'h-full rounded-full ' + faixa.barra} style={{ width: Math.min(100, percentual) + '%' }} />
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div><dt className="text-slate-600">Gasto</dt><dd className="break-words font-semibold">{dinheiro(orc.gasto)}</dd></div>
                  <div><dt className="text-slate-600">Limite</dt><dd className="break-words font-semibold">{dinheiro(orc.limite)}</dd></div>
                  <div><dt className="text-slate-600">{saldo < 0 ? 'Excedeu' : 'Restante'}</dt><dd className={'break-words font-semibold ' + (saldo < 0 ? 'text-red-700' : 'text-emerald-700')}>{dinheiro(Math.abs(saldo))}</dd></div>
                </dl>
              </article>
            );
          })}
        </section>
        <section id="metas" aria-labelledby="titulo-metas" className="min-w-0 scroll-mt-24 space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="titulo-metas" className="text-lg font-bold text-slate-800">Metas financeiras</h2>
              <p className="text-sm text-slate-600">Acompanhe o que falta para cada objetivo.</p>
            </div>
            <MenuAcoes rotulo="Adicionar meta financeira" adicionar itens={[{
              texto: 'Nova meta financeira', executar: () => abrir({ tipo: 'meta', nome: '', objetivo: '', guardado: '', prazo: '' }),
            }]} />
          </div>
          {carregandoMetas && <p role="status" className="text-sm text-slate-600">Carregando suas metas…</p>}
          {erroMetas && <p role="alert" className="text-sm text-red-700">{erroMetas}</p>}
          {!carregandoMetas && !erroMetas && !metas.length && <p className="text-sm text-slate-600">Nenhuma meta cadastrada.</p>}
          {metas.map(meta => {
            const percentual = meta.valorAlvo > 0 ? Math.max(0, meta.valorAtual / meta.valorAlvo * 100) : 0;
            return (
              <article key={meta.id} className="space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:px-4">
                <div className="flex items-center gap-2">
                  <Target size={18} className="shrink-0 text-emerald-700" aria-hidden="true" />
                  <h3 className="min-w-0 flex-1 break-words text-sm font-semibold text-slate-900">{meta.nome}</h3>
                  <MenuAcoes rotulo={'Ações da meta ' + meta.nome} itens={[
                    { texto: 'Editar meta', executar: () => abrir({ tipo: 'meta', id: meta.id, nome: meta.nome, objetivo: String(meta.valorAlvo), guardado: String(meta.valorAtual), prazo: meta.dataLimite }) },
                    { texto: 'Excluir meta', perigo: true, executar: () => { void remover('meta', meta.id, meta.nome); } },
                  ]} />
                </div>
                <div>
                  <p className="mb-1 flex justify-between gap-2 text-xs text-slate-700"><span>Atingido</span><strong className="text-emerald-700">{porcentagem(percentual)}</strong></p>
                  <div role="progressbar" aria-label={'Progresso de ' + meta.nome} aria-valuenow={Math.min(100, percentual)}
                    aria-valuetext={porcentagem(percentual)}
                    className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: Math.min(100, percentual) + '%' }} />
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div><dt className="text-slate-600">Guardado</dt><dd className="break-words font-semibold">{dinheiro(meta.valorAtual)}</dd></div>
                  <div><dt className="text-slate-600">Valor-alvo</dt><dd className="break-words font-semibold">{dinheiro(meta.valorAlvo)}</dd></div>
                  <div><dt className="text-slate-600">Prazo</dt><dd className="font-semibold">{meta.dataLimite.split('-').reverse().join('/')} · {meta.diasRestantes} dias</dd></div>
                  <div><dt className="text-slate-600">Necessário por mês</dt><dd className="break-words font-semibold">{dinheiro(meta.valorMensalNecessario)}</dd></div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => abrir({ tipo: 'movimento', acao: 'guardar', meta, valor: '' })}
                    className="min-h-10 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800">Guardar</button>
                  <button type="button" onClick={() => abrir({ tipo: 'movimento', acao: 'resgatar', meta, valor: '' })}
                    className="min-h-10 rounded-lg bg-slate-100 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-200">Resgatar</button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
      {formulario && (
        <DialogoFormulario titulo={tituloFormulario} onClose={() => setFormulario(null)} ocupado={ocupado}>
          <form onSubmit={confirmar} className="space-y-4">
            {formulario.tipo === 'orcamento' && (
              <>
                <label className="block text-sm font-medium">Categoria
                  <select required className={campo} value={formulario.categoria}
                    onChange={e => {
                      const categoria = e.target.value;
                      const anterior = orcamentos.find(item => item.categoria === categoria);
                      setFormulario({ tipo: 'orcamento', categoria, limite: anterior ? String(anterior.limite) : '' });
                    }}>
                    <option value="">Selecione uma categoria</option>
                    {categoriasAPI.map(cat => <option key={cat.idCategoria} value={cat.nome}>{cat.nome}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-medium">Limite mensal (R$)
                  <input type="number" inputMode="decimal" min="0.01" step="0.01" className={campo} required
                    value={formulario.limite} onChange={e => setFormulario({ ...formulario, limite: e.target.value })} />
                </label>
              </>
            )}
            {formulario.tipo === 'meta' && (
              <>
                <label className="block text-sm font-medium">Nome da meta
                  <input required maxLength={255} className={campo} value={formulario.nome}
                    onChange={e => setFormulario({ ...formulario, nome: e.target.value })} />
                </label>
                <label className="block text-sm font-medium">Valor-alvo (R$)
                  <input required type="number" inputMode="decimal" min="0.01" step="0.01" className={campo}
                    value={formulario.objetivo} onChange={e => setFormulario({ ...formulario, objetivo: e.target.value })} />
                </label>
                {!formulario.id && (
                  <label className="block text-sm font-medium">Valor guardado inicial (R$) · opcional
                    <input type="number" inputMode="decimal" min="0" step="0.01" className={campo}
                      value={formulario.guardado} onChange={e => setFormulario({ ...formulario, guardado: e.target.value })} />
                  </label>
                )}
                <label className="block text-sm font-medium">Data-limite
                  <input type="date" required className={campo} value={formulario.prazo}
                    onChange={e => setFormulario({ ...formulario, prazo: e.target.value })} />
                </label>
              </>
            )}
            {formulario.tipo === 'movimento' && (
              <>
                <p className="text-sm text-slate-600">{formulario.meta.nome} · Guardado {dinheiro(formulario.meta.valorAtual)}</p>
                <label className="block text-sm font-medium">Valor (R$)
                  <input type="number" inputMode="decimal" min="0.01" step="0.01" className={campo} required
                    value={formulario.valor} onChange={e => setFormulario({ ...formulario, valor: e.target.value })} />
                </label>
              </>
            )}
            {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" disabled={ocupado} onClick={e => e.currentTarget.closest('dialog')?.close()}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60">Cancelar</button>
              <button type="submit" disabled={ocupado} className={acaoPrimaria}>{ocupado ? 'Salvando…' : 'Salvar'}</button>
            </div>
          </form>
        </DialogoFormulario>
      )}
    </div>
  );
}
