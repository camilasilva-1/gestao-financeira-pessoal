export const preferenciasIniciais = {
  textoMaior: false,
  contrasteReforcado: false,
  espacamentoLeitura: false,
  linksSublinhados: false,
  movimentoReduzido: false,
  focoVisivel: false,
  ocultarSaldo: false,
};
export type Preferencias = typeof preferenciasIniciais;
const chave = 'bytebank-acessibilidade';
const chaveTema = 'bytebank-tema';

export function carregarTemaEscuro() {
  try {
    return localStorage.getItem(chaveTema) === 'escuro';
  } catch {
    return false;
  }
}

export function aplicarTema(escuro: boolean) {
  document.documentElement.toggleAttribute('data-tema-escuro', escuro);
  try {
    localStorage.setItem(chaveTema, escuro ? 'escuro' : 'claro');
  } catch {
    // O tema segue ativo nesta sessão.
  }
}

export function carregarPreferencias(): Preferencias {
  try {
    const dados = JSON.parse(localStorage.getItem(chave) ?? '{}');
    return {
      textoMaior: dados?.textoMaior === true,
      contrasteReforcado: dados?.contrasteReforcado === true,
      espacamentoLeitura: dados?.espacamentoLeitura === true,
      linksSublinhados: dados?.linksSublinhados === true,
      movimentoReduzido: dados?.movimentoReduzido === true,
      focoVisivel: dados?.focoVisivel === true,
      ocultarSaldo: dados?.ocultarSaldo === true,
    };
  } catch {
    return preferenciasIniciais;
  }
}

export function aplicarPreferencias(preferencias: Preferencias) {
  const raiz = document.documentElement;
  raiz.toggleAttribute('data-texto-maior', preferencias.textoMaior);
  raiz.toggleAttribute('data-contraste-reforcado', preferencias.contrasteReforcado);
  raiz.toggleAttribute('data-espacamento-leitura', preferencias.espacamentoLeitura);
  raiz.toggleAttribute('data-links-sublinhados', preferencias.linksSublinhados);
  raiz.toggleAttribute('data-movimento-reduzido', preferencias.movimentoReduzido);
  raiz.toggleAttribute('data-foco-visivel', preferencias.focoVisivel);
  try {
    localStorage.setItem(chave, JSON.stringify(preferencias));
  } catch {
    // A preferência segue ativa durante a sessão se o armazenamento estiver bloqueado.
  }
}
