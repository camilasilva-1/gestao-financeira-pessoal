import { useEffect, useState } from 'react';
import { API_URL } from './api';

export type TipoCartao = 'CREDITO' | 'DEBITO';

export const tiposCartao = [
  { tipo: 'CREDITO', nome: 'Crédito' },
  { tipo: 'DEBITO', nome: 'Débito' },
] as const;

export interface Cartao {
  id: number;
  nome: string;
  tipo: TipoCartao;
  limite: number | null;
  gasto: number;
  despesas: { id: number; descricao: string; valor: number; data: string; categoria: string | null }[];
}

const rota = API_URL + '/api/cartoes';

export function dataLocal() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return [agora.getFullYear(), mes, dia].join('-');
}

export const dinheiroCartao = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format;

export function useCartoes(mes: string, revisao: number) {
  const chave = mes + ':' + revisao;
  const [resultado, setResultado] = useState<{ chave: string; cartoes: Cartao[]; erro: boolean } | null>(null);

  useEffect(() => {
    const consulta = new AbortController();
    fetch(rota + '?mes=' + encodeURIComponent(mes), { credentials: 'include', signal: consulta.signal })
      .then(async resposta => {
        if (!resposta.ok) throw new Error('Cartões indisponíveis');
        const cartoes: Cartao[] = await resposta.json();
        if (!consulta.signal.aborted) setResultado({ chave, cartoes, erro: false });
      })
      .catch(() => {
        if (!consulta.signal.aborted) setResultado({ chave, cartoes: [], erro: true });
      });
    return () => consulta.abort();
  }, [mes, chave]);

  return resultado?.chave === chave ? resultado : null;
}

async function gravar(caminho: string, method: 'POST' | 'PUT', dados: object) {
  const resposta = await fetch(rota + caminho, {
    method, credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify(dados),
  });
  if (resposta.ok) return;
  if (resposta.status === 401 || resposta.status === 403) throw new Error('Entre novamente para salvar.');
  if (resposta.status === 400 || resposta.status === 404) {
    const erro = await resposta.json().catch(() => null);
    if (typeof erro?.mensagem === 'string') throw new Error(erro.mensagem);
  }
  throw new Error('Não foi possível salvar. Tente novamente.');
}

export function salvarCartao(id: number | null, dados: { nome: string; tipo: TipoCartao; limite: number | null }) {
  return gravar(id === null ? '' : '/' + id, id === null ? 'POST' : 'PUT', dados);
}

export function registrarDespesa(cartaoId: number, dados: { descricao: string; valor: number; data: string; categoriaId: number }) {
  return gravar('/' + cartaoId + '/despesas', 'POST', dados);
}
