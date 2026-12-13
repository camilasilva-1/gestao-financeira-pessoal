import { useEffect, useState } from 'react';
import { CircleAlert, Info, ShieldAlert, TrendingDown, CheckCircle2 } from 'lucide-react';
import { API_URL } from '../Services/api';
import { situacaoOrcamento } from '../Services/orcamentos';
import type { Orcamento, Transacao } from '../types';

interface Insight {
  tipo: string;
  mensagem: string;
  nivelAlerta: string;
}

interface AlertasProps {
  orcamentos: Orcamento[];
  atualizarGatilho: Transacao[];
}

const moedaNaMensagem = (mensagem: string) =>
  mensagem.replace(/R\$\s*(\d+(?:\.\d{1,2})?)/g, (_trecho, numero: string) =>
    Number(numero).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));

export function AlertasFinanceiros({ orcamentos, atualizarGatilho }: AlertasProps) {
  const [analises, setAnalises] = useState<[Insight, Insight] | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) return;
    const consulta = new AbortController();
    const caminhos = ['queda-renda', 'reserva-insuficiente'];
    Promise.all(caminhos.map(async caminho => {
      const resposta = await fetch(API_URL + '/insights/' + usuarioId + '/' + caminho, {
        credentials: 'include', signal: consulta.signal,
      });
      if (!resposta.ok) throw new Error('Alerta indisponível');
      return resposta.json() as Promise<Insight>;
    })).then(([renda, reserva]) => {
      if (consulta.signal.aborted) return;
      setAnalises([renda, reserva]);
      setErro(false);
    }).catch(() => { if (!consulta.signal.aborted) setErro(true); });
    return () => consulta.abort();
  }, [atualizarGatilho]);

  const alertas = orcamentos.map(item => ({ ...item, ...situacaoOrcamento(item) }))
    .filter(item => item.titulo !== 'Normal');
  const [renda, reserva] = analises ?? [];
  const queda = renda?.tipo.toLowerCase().includes('queda');
  const IconeRenda = queda ? TrendingDown : CheckCircle2;
  const IconeReserva = reserva?.tipo === 'Dados insuficientes' ? Info : ShieldAlert;
  const card = 'flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm';
  const icone = 'grid size-7 shrink-0 place-items-center rounded-lg';

  return (
    <section id="alertas" aria-labelledby="titulo-alertas" className="flex flex-1 scroll-mt-24 flex-col rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4">
      <h2 id="titulo-alertas" className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
        <CircleAlert aria-hidden="true" size={17} className="text-[#a8093a]" /> Alertas financeiros
      </h2>
      <ul aria-label="Alertas e análises"
        tabIndex={alertas.length > 4 ? 0 : undefined}
        className={'grid flex-1 gap-2 sm:grid-cols-2 ' + (alertas.length > 4 ? 'xl:max-h-64 xl:overflow-y-auto xl:pr-1' : '')}>
        {alertas.map((alerta, indice) => (
          <li key={alerta.id} className={indice === alertas.length - 1 && alertas.length % 2 !== 0 ? 'col-span-full' : undefined}>
            <a href="#orcamentos" className={card + ' h-full hover:border-slate-400'}>
              <span className={icone + ' ' + alerta.texto}><CircleAlert size={16} aria-hidden="true" /></span>
              <span className="min-w-0">
                <strong className="block break-words leading-tight text-slate-900">{alerta.categoria} · {alerta.titulo}</strong>
                <span className="text-xs text-slate-600">{alerta.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do limite mensal</span>
              </span>
            </a>
          </li>
        ))}
        {!erro && renda && (
          <li className={card + ' col-span-full'}>
            <span className={icone + (queda ? ' bg-amber-100 text-amber-800' : ' bg-emerald-100 text-emerald-800')}><IconeRenda aria-hidden="true" size={16} /></span>
            <div><h3 className="font-semibold leading-tight text-slate-900">{renda.tipo}</h3><p className="mt-0.5 text-xs leading-snug text-slate-600">{renda.mensagem}</p></div>
          </li>
        )}
        {!erro && reserva && (
          <li className={card + ' col-span-full'}>
            <span className={icone + ' bg-indigo-100 text-indigo-700'}><IconeReserva aria-hidden="true" size={16} /></span>
            <div><h3 className="font-semibold leading-tight text-slate-900">{reserva.tipo}</h3><p className="mt-0.5 text-xs leading-snug text-slate-600">{moedaNaMensagem(reserva.mensagem)}</p></div>
          </li>
        )}
        {erro && <li role="status" className="col-span-full text-xs text-slate-600">As análises de renda e reserva estão indisponíveis.</li>}
        {!erro && !analises && <li role="status" className="col-span-full text-xs text-slate-600">Carregando análises…</li>}
      </ul>
    </section>
  );
}
