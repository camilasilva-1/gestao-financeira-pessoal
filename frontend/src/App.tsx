import { useEffect, useState } from 'react';
import { Login } from './components/Login';
import { Cadastro } from './components/Cadastro';
import { EsqueciSenha } from './components/EsqueciSenha';
import { Dashboard } from './components/Dashboard';
import { Transacoes } from './components/Transacoes';
import { OrcamentosEMetas } from './components/OrcamentosEMetas';
import { PainelAutenticado, SaldoDisponivel } from './components/Header';
import { MeuPerfil } from './components/MeuPerfil';
import { Cartoes, ResumoCartoes } from './components/Cartoes';
import { Configuracoes } from './components/Configuracoes';
import type { Transacao, Orcamento, OrcamentoAPI, CategoriaAPI, DadosPerfil } from './types';
import { CATEGORIAS_PADRAO } from './types';
import { Relatorios } from './components/Relatorios';
import { ScoreCard } from './components/ScoreCard';
import { AlertasFinanceiros } from './components/AlertasFinanceiros';
import { EvolucaoPatrimonio } from './components/EvolucaoPatrimonio';
import { API_URL, atualizarPerfil, consultarPerfil, listarTransacoes } from './Services/api';
import { useLocalizacao } from './Services/navegacao';
import { aplicarPreferencias, aplicarTema, carregarPreferencias, carregarTemaEscuro } from './Services/acessibilidade';


// Formata os valores presentes nas mensagens do backend sem mudar os cálculos.
const moedaNaMensagem = (texto: string) => texto.replace(/R\$\s*(\d+(?:\.\d{1,2})?)/g, (_trecho, valor: string) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
);

interface RecomendacaoFinanceira {
  tipo: string;
  mensagem: string;
}

// Usa somente as recomendações calculadas pelo backend.
function RecomendacoesFinanceiras({ transacoes }: { transacoes: Transacao[] }) {
  const [recomendacao, setRecomendacao] = useState<RecomendacaoFinanceira | null>(null);
  const [metas, setMetas] = useState<RecomendacaoFinanceira[]>([]);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) return;
    let ativo = true;

    Promise.all([
      fetch(`${API_URL}/insights/${usuarioId}/recomendacao-investimento`, { credentials: 'include' }),
      fetch(`${API_URL}/insights/${usuarioId}/metas-sugeridas`, { credentials: 'include' })
    ])
      .then(async ([resposta, respostaMetas]) => {
        if (!resposta.ok || !respostaMetas.ok) throw new Error('Falha ao consultar recomendações');
        return Promise.all([
          resposta.json() as Promise<RecomendacaoFinanceira>,
          respostaMetas.json() as Promise<RecomendacaoFinanceira[]>
        ]);
      })
      .then(([dados, lista]) => {
        if (!ativo) return;
        setRecomendacao(dados);
        setMetas(lista);
        setErro(false);
      })
      .catch(() => { if (ativo) setErro(true); });

    return () => { ativo = false; };
  }, [transacoes]);

  const [investimento, reserva] = recomendacao?.mensagem.match(/R\$\s*\d+(?:\.\d{1,2})?/g) ?? [];

  return (
    <section id="recomendacoes" className="scroll-mt-6 rounded-2xl border border-rose-200 bg-rose-50/70 p-6 shadow-sm space-y-3">
      <h2 className="text-lg font-bold text-[#c4003d]">Recomendações Financeiras</h2>
      {erro ? (
        <p className="text-sm text-slate-500">Não foi possível carregar as recomendações.</p>
      ) : !recomendacao ? (
        <p className="text-sm text-slate-500">Carregando recomendações...</p>
      ) : (
        <>
          {investimento && reserva ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-100 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Investimento mensal sugerido</p>
                <p className="mt-2 text-2xl font-bold text-[#b20b42]">{moedaNaMensagem(investimento)}</p>
                <p className="mt-1 text-xs text-slate-500">20% das receitas do mês</p>
              </div>
              <div className="rounded-xl border border-rose-100 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Reserva de emergência ideal</p>
                <p className="mt-2 text-2xl font-bold text-[#b20b42]">{moedaNaMensagem(reserva)}</p>
                <p className="mt-1 text-xs text-slate-500">Equivalente a seis meses de despesas</p>
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-white p-4 text-sm text-slate-700">{moedaNaMensagem(recomendacao.mensagem)}</p>
          )}
          <div className="space-y-3 border-t border-rose-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-800">Próximos passos</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-rose-100 bg-white p-4">
                <p className="text-sm font-semibold text-slate-800">Defina uma meta de longo prazo</p>
                <p className="mt-2 text-sm text-slate-600">
                  {metas.find(meta => meta.mensagem.toLowerCase().includes('12 meses'))?.mensagem
                    ?? 'Organize suas metas financeiras de acordo com sua renda.'}
                </p>
                <a href="#metas" className="mt-3 inline-block text-sm font-semibold text-[#b20b42] hover:underline">
                  Ir para metas financeiras
                </a>
              </div>
              <div className="rounded-xl border border-rose-100 bg-white p-4">
                <p className="text-sm font-semibold text-slate-800">Acompanhe seu orçamento</p>
                <p className="mt-2 text-sm text-slate-600">
                  Confira os gastos por categoria e ajuste seus limites quando necessário.
                </p>
                <a href="#orcamentos" className="mt-3 inline-block text-sm font-semibold text-[#b20b42] hover:underline">
                  Ver orçamentos por categoria
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}


function App() {
  const { hash, pagina } = useLocalizacao();
  const [preferencias, setPreferencias] = useState(carregarPreferencias);
  const [temaEscuro, setTemaEscuro] = useState(carregarTemaEscuro);
  const [revisaoTransacoes, setRevisaoTransacoes] = useState(0);
  // Inicialização inteligente: se houver 'usuarioId' no localStorage, inicia direto em 'app'
  const [telaAtual, setTelaAtual] = useState<'login' | 'cadastro' | 'esqueci-senha' | 'app'>(() => {
    const usuarioSalvo = localStorage.getItem('usuarioId');
    return usuarioSalvo ? 'app' : 'login';
  });

  const [verificandoSessao, setVerificandoSessao] = useState(
    Boolean(localStorage.getItem('usuarioId'))
  );
  const [perfil, setPerfil] = useState<DadosPerfil | null>(null);

  useEffect(() => aplicarPreferencias(preferencias), [preferencias]);
  useEffect(() => aplicarTema(temaEscuro), [temaEscuro]);

  useEffect(() => {
    if (telaAtual !== 'app' || verificandoSessao) return;
    if (pagina !== 'painel') {
      window.scrollTo({ top: 0 });
      document.getElementById('conteudo-principal')?.focus({ preventScroll: true });
    } else if (!hash || hash === '#visao-geral') {
      window.scrollTo({ top: 0 });
    } else {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    }
  }, [hash, pagina, telaAtual, verificandoSessao]);

  useEffect(() => {
    const usuarioId = localStorage.getItem('usuarioId');
    if (telaAtual !== 'app' || !usuarioId) return;
    const consulta = new AbortController();

    consultarPerfil(usuarioId, consulta.signal)
      .then(async resposta => {
        if (resposta.status === 401 || resposta.status === 403) {
          localStorage.removeItem('usuarioId');
          localStorage.removeItem('usuarioNome');
          setTelaAtual('login');
          setVerificandoSessao(false);
          return;
        }
        if (!resposta.ok) throw new Error('Perfil indisponível');
        const dados: DadosPerfil = await resposta.json();
        if (!consulta.signal.aborted) setPerfil(dados);
      })
      .catch(erro => {
        if (!consulta.signal.aborted) console.error('Não foi possível consultar o perfil:', erro);
      })
      .finally(() => { if (!consulta.signal.aborted) setVerificandoSessao(false); });
    return () => consulta.abort();
  }, [telaAtual]);

  const [transacoes, setTransacoes] = useState<Transacao[]>([]);

  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);

  const [carregandoOrcamentos, setCarregandoOrcamentos] = useState(true);
  const [erroOrcamentos, setErroOrcamentos] = useState(false);


  const [categoriasAPI, setCategoriasAPI] = useState<CategoriaAPI[]>([]);

  useEffect(() => {
    if (telaAtual !== 'app') return;
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) return;

    const consulta = new AbortController();
    listarTransacoes(Number(usuarioId)).then((dados) => {
      if (consulta.signal.aborted || !Array.isArray(dados)) return;
      setTransacoes(dados.map((t) => ({
        id: String(t.idTransacao ?? t.id),
        descricao: t.descricao,
        valor: Number(t.valor),
        data: t.dataTransacao ?? t.data ?? '',
        tipo: t.tipo,
        categoria: typeof t.categoria === 'object' ? t.categoria?.nome : t.categoria,
        establishment: t.estabelecimento,
        recorrente: t.recorrencia
      })));
    }).catch((erro) => { if (!consulta.signal.aborted) console.error('Erro ao carregar transações:', erro); });
    return () => consulta.abort();
  }, [telaAtual, revisaoTransacoes]);

  useEffect(() => {
    if (telaAtual !== 'app') return;
    const consulta = new AbortController();
    fetch(API_URL + '/categorias', { credentials: 'include', signal: consulta.signal })
      .then((r) => { if (!r.ok) throw new Error('Categorias'); return r.json(); })
      .then((dados: CategoriaAPI[]) => { if (!consulta.signal.aborted) setCategoriasAPI(dados); })
      .catch((erro) => { if (!consulta.signal.aborted) console.error('Erro ao carregar categorias:', erro); });
    return () => consulta.abort();
  }, [telaAtual]);

  useEffect(() => {
    if (telaAtual !== 'app') return;
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) return;

    const consulta = new AbortController();
    fetch(`${API_URL}/orcamentos/usuario/${usuarioId}`, { credentials: 'include', signal: consulta.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error('Orçamentos');
        const dados: OrcamentoAPI[] = await r.json();
        return Promise.all(dados.map(async (orcamento) => {
          const gastoResp = await fetch(
            `${API_URL}/orcamentos/${orcamento.idOrcamento}/gasto`,
            { credentials: 'include', signal: consulta.signal }
          );
          if (!gastoResp.ok) throw new Error('Gasto do orçamento');
          const gasto = await gastoResp.json();
          return {
            id: String(orcamento.idOrcamento),
            categoria: orcamento.categoria.nome,
            limite: Number(orcamento.limiteValor),
            gasto: Number(gasto)
          };
        }));
      })
      .then(dados => {
        if (!consulta.signal.aborted) {
          setOrcamentos(dados);
          setErroOrcamentos(false);
        }
      })
      .catch(() => { if (!consulta.signal.aborted) setErroOrcamentos(true); })
      .finally(() => { if (!consulta.signal.aborted) setCarregandoOrcamentos(false); });
    return () => consulta.abort();
  }, [telaAtual, transacoes]);

  // Função para fazer logout e limpar a sessão salva no navegador
  const handleLogout = () => {
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('usuarioNome');
    setTransacoes([]);
    setOrcamentos([]);
    setCarregandoOrcamentos(true);
    setErroOrcamentos(false);
    setPerfil(null);
    setTelaAtual('login');
    fetch(API_URL + '/api/usuarios/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    }).catch(erro => console.error('Erro ao encerrar sessão:', erro));
  };

  const salvarPerfil = async (nome: string, salarioLiquido: number | null) => {
    if (!perfil) throw new Error('Entre novamente para alterar o perfil.');
    const salvo = await atualizarPerfil(perfil.idUsuario, nome, salarioLiquido);
    if (localStorage.getItem('usuarioId') !== String(perfil.idUsuario)) return;
    localStorage.setItem('usuarioNome', salvo.nome);
    setPerfil(salvo);
  };

  // Cálculo dinâmico do saldo para o Header em degradê
  const saldoTotal = transacoes.reduce((acc, t) => {
    return t.tipo === 'RECEITA' ? acc + t.valor : acc - t.valor;
  }, 0);

  if (verificandoSessao) return <div className="min-h-screen flex items-center justify-center">Verificando sessão...</div>;

  // Renderização condicional das telas de entrada
  if (telaAtual === 'login') {
    return (
      <Login
        onLoginSuccess={() => setTelaAtual('app')}
        onNavigateToCadastro={() => setTelaAtual('cadastro')}
        onNavigateToEsqueciSenha={() => setTelaAtual('esqueci-senha')}
      />
    );
  }

  if (telaAtual === 'cadastro') {
    return (
      <Cadastro
        onCadastroSuccess={() => setTelaAtual('login')}
        onNavigateToLogin={() => setTelaAtual('login')}
      />
    );
  }

  if (telaAtual === 'esqueci-senha') {
    return (
      <EsqueciSenha
        onNavigateToLogin={() => setTelaAtual('login')}
      />
    );
  }

  const nome = perfil?.nome || localStorage.getItem('usuarioNome') || 'Usuário';
  const primeiroNome = nome.trim().split(/\s+/)[0];
  const salarioLiquido = perfil?.salarioLiquido ?? 0;

  return (
    <PainelAutenticado nome={nome} pagina={pagina} onLogout={handleLogout}
      temaEscuro={temaEscuro} onAlternarTema={() => setTemaEscuro(atual => !atual)}>
      {pagina === 'perfil' && <MeuPerfil perfil={perfil} preferencias={preferencias} temaEscuro={temaEscuro} onSave={salvarPerfil} />}
      {pagina === 'configuracoes' && <Configuracoes preferencias={preferencias} onAlterar={setPreferencias} />}
      {pagina === 'cartoes' && <Cartoes categorias={categoriasAPI}
        onDespesaSalva={() => setRevisaoTransacoes(valor => valor + 1)} />}
      {pagina === 'painel' && (
        <>
          <section id="visao-geral" aria-labelledby="titulo-inicio" className="scroll-mt-24 space-y-4">
            <SaldoDisponivel valor={saldoTotal} ocultarAoAbrir={preferencias.ocultarSaldo} />
            <h1 id="titulo-inicio" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Olá, {primeiroNome}!</h1>
            <Dashboard transacoes={transacoes} salarioLiquido={salarioLiquido} />
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <div id="patrimonio" className="min-w-0 scroll-mt-24"><EvolucaoPatrimonio transacoes={transacoes} /></div>
              <div className="flex min-w-0 flex-col gap-3">
                <div id="score" className="scroll-mt-20"><ScoreCard atualizarGatilho={transacoes} /></div>
                <AlertasFinanceiros atualizarGatilho={transacoes} orcamentos={orcamentos} />
              </div>
            </div>
            <RecomendacoesFinanceiras transacoes={transacoes} />
            <ResumoCartoes />
          </section>
          <section id="transacoes" aria-labelledby="titulo-transacoes" className="scroll-mt-24">
            <Transacoes transacoes={transacoes} setTransacoes={setTransacoes} categorias={CATEGORIAS_PADRAO}
              categoriasAPI={categoriasAPI} />
          </section>
          <OrcamentosEMetas orcamentos={orcamentos} setOrcamentos={setOrcamentos} categoriasAPI={categoriasAPI}
            carregandoOrcamentos={carregandoOrcamentos} erroOrcamentos={erroOrcamentos} />
          <Relatorios transacoes={transacoes} salarioLiquido={salarioLiquido} />
        </>
      )}
    </PainelAutenticado>
  );
}

export default App;
