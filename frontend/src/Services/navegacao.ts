import { useSyncExternalStore } from 'react';

export type PaginaInterna = 'perfil' | 'configuracoes' | 'cartoes';
export type SecaoPainel = 'visao-geral' | 'transacoes' | 'orcamentos' | 'metas' | 'relatorios';
export type Destino = PaginaInterna | SecaoPainel;

const paginasInternas: ReadonlyArray<PaginaInterna> = ['perfil', 'configuracoes', 'cartoes'];

export function hrefByteBank(destino: Destino) {
  return paginasInternas.some(pagina => pagina === destino) ? '#/' + destino : '#' + destino;
}

function observarHash(notificar: () => void) {
  window.addEventListener('hashchange', notificar);
  return () => window.removeEventListener('hashchange', notificar);
}

function lerHash() {
  return window.location.hash;
}

export function useLocalizacao() {
  const hash = useSyncExternalStore(observarHash, lerHash);
  const destino = hash.replace(/^#\/?/, '');
  // Os links antigos, como #perfil, continuam abrindo a tela correspondente.
  return { hash, pagina: paginasInternas.find(pagina => pagina === destino) ?? 'painel' as const };
}
