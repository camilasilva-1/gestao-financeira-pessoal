import { ArrowDownLeft, ArrowUpRight, BriefcaseBusiness, Percent } from 'lucide-react';
import type { Transacao } from '../types';

const moeda = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface DashboardProps {
  transacoes: Transacao[];
  salarioLiquido: number;
}

export function Dashboard({ transacoes, salarioLiquido }: DashboardProps) {
  const totalReceitas = transacoes.filter(t => t.tipo === 'RECEITA').reduce((acc, t) => acc + t.valor, 0);
  const totalDespesas = transacoes.filter(t => t.tipo === 'DESPESA').reduce((acc, t) => acc + t.valor, 0);
  const taxaPoupanca = totalReceitas > 0
    ? Math.max(0, Math.round(((totalReceitas - totalDespesas) / totalReceitas) * 100))
    : 0;

  // Estes indicadores usam os mesmos totais acumulados da versão original.
  const indicadores = [
    { titulo: 'Receitas', valor: moeda(totalReceitas), descricao: 'Entradas registradas', Icone: ArrowDownLeft, estilo: 'border-emerald-100 bg-emerald-50 text-emerald-800', icone: 'bg-emerald-100' },
    { titulo: 'Despesas', valor: moeda(totalDespesas), descricao: 'Saídas registradas', Icone: ArrowUpRight, estilo: 'border-rose-100 bg-rose-50 text-[#a8093a]', icone: 'bg-rose-100' },
    { titulo: 'Salário líquido', valor: moeda(salarioLiquido), descricao: 'Referência de renda mensal', Icone: BriefcaseBusiness, estilo: 'border-blue-100 bg-white text-blue-800', icone: 'bg-blue-100' },
    { titulo: 'Taxa de poupança', valor: `${taxaPoupanca}%`, descricao: 'Parcela da renda preservada', Icone: Percent, estilo: 'border-indigo-100 bg-white text-indigo-700', icone: 'bg-indigo-100' },
  ];

  return (
    <dl className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 xl:grid-cols-4">
      {indicadores.map(({ titulo, valor, descricao, Icone, estilo, icone }) => (
        <div key={titulo} className={`min-w-0 rounded-2xl border p-4 shadow-sm ${estilo}`}>
          <dt className="flex items-center gap-2 text-sm font-semibold">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${icone}`}><Icone size={17} aria-hidden="true" /></span>
            {titulo}
          </dt>
          <dd className="mt-2 break-words text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{valor}</dd>
          <dd className="mt-0.5 text-xs text-slate-600">{descricao}</dd>
        </div>
      ))}
    </dl>
  );
}
