import type { Orcamento } from '../types';

export function situacaoOrcamento(orcamento: Pick<Orcamento, 'limite' | 'gasto'>) {
  const percentual = orcamento.limite > 0 ? orcamento.gasto / orcamento.limite * 100 : 0;
  // A classificação usa o consumo real, mesmo quando a barra visual termina em 100%.
  if (percentual > 100) return { percentual, titulo: 'Estourado', texto: 'bg-red-100 text-red-700', barra: 'bg-red-600' };
  if (percentual >= 90) return { percentual, titulo: 'Risco', texto: 'bg-orange-100 text-orange-700', barra: 'bg-orange-500' };
  if (percentual > 70) return { percentual, titulo: 'Atenção', texto: 'bg-amber-100 text-amber-800', barra: 'bg-amber-500' };
  return { percentual, titulo: 'Normal', texto: 'bg-emerald-100 text-emerald-700', barra: 'bg-emerald-500' };
}
