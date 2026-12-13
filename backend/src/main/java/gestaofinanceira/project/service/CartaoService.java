package gestaofinanceira.project.service;

import gestaofinanceira.project.dto.TransacaoDTO;
import gestaofinanceira.project.enums.Tipo;
import gestaofinanceira.project.model.Cartao;
import gestaofinanceira.project.model.Cartao.TipoCartao;
import gestaofinanceira.project.model.DespesaCartao;
import gestaofinanceira.project.model.Transacao;
import gestaofinanceira.project.repository.CartaoRepository;
import gestaofinanceira.project.repository.DespesaCartaoRepository;
import gestaofinanceira.project.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class CartaoService {
    private final CartaoRepository cartoes;
    private final DespesaCartaoRepository despesas;
    private final UsuarioRepository usuarios;
    private final TransacaoService transacoes;

    public CartaoService(CartaoRepository cartoes, DespesaCartaoRepository despesas,
            UsuarioRepository usuarios, TransacaoService transacoes) {
        this.cartoes = cartoes;
        this.despesas = despesas;
        this.usuarios = usuarios;
        this.transacoes = transacoes;
    }

    public record DadosCartao(String nome, TipoCartao tipo, BigDecimal limite) {}
    public record NovaDespesa(String descricao, BigDecimal valor, LocalDate data, Integer categoriaId) {}
    public record Despesa(int id, String descricao, BigDecimal valor, LocalDate data, String categoria) {
        static Despesa de(Transacao transacao) {
            return new Despesa(transacao.getIdTransacao(), transacao.getDescricao(), transacao.getValor(),
                    transacao.getDataTransacao(), transacao.getCategoria() == null ? null : transacao.getCategoria().getNome());
        }
    }
    public record Resumo(int id, String nome, TipoCartao tipo, BigDecimal limite, BigDecimal gasto, List<Despesa> despesas) {
        static Resumo de(Cartao cartao, List<Despesa> despesas) {
            BigDecimal gasto = despesas.stream().map(Despesa::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
            return new Resumo(cartao.getId(), cartao.getNome(), cartao.getTipo(), cartao.getLimite(), gasto, despesas);
        }
    }

    @Transactional(readOnly = true)
    public List<Resumo> listar(int usuarioId, YearMonth mes) {
        if (mes.getYear() < 1000 || mes.getYear() > 9999) {
            throw new IllegalArgumentException("Informe um mês válido.");
        }
        // O resumo acompanha o mês calendário dos lançamentos manuais.
        var porCartao = despesas.buscarDoPeriodo(usuarioId, Tipo.DESPESA, mes.atDay(1), mes.atEndOfMonth())
                .stream().collect(Collectors.groupingBy(
                        item -> item.getCartao().getId(),
                        Collectors.mapping(item -> Despesa.de(item.getTransacao()), Collectors.toList())));
        return cartoes.findByUsuarioIdUsuarioOrderByNomeAscIdAsc(usuarioId).stream()
                .map(cartao -> Resumo.de(cartao, porCartao.getOrDefault(cartao.getId(), List.of())))
                .toList();
    }

    @Transactional
    public void salvar(int usuarioId, Integer cartaoId, DadosCartao dados) {
        Cartao cartao;
        if (cartaoId == null) {
            if (dados.tipo() == null) throw new IllegalArgumentException("Escolha crédito ou débito.");
            cartao = new Cartao();
            cartao.setTipo(dados.tipo());
            cartao.setUsuario(usuarios.findById(usuarioId)
                    .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado.")));
        } else {
            cartao = consultarCartao(usuarioId, cartaoId);
            // O tipo do cartão permanece igual para preservar o significado do histórico.
            if (dados.tipo() != null && dados.tipo() != cartao.getTipo()) {
                throw new IllegalArgumentException("O tipo do cartão é definido no cadastro.");
            }
        }
        cartao.setNome(textoObrigatorio(dados.nome(), 80, "Informe o nome do cartão, com até 80 caracteres."));
        if (cartao.getTipo() == TipoCartao.CREDITO) {
            cartao.setLimite(valorPositivo(dados.limite()));
        } else if (dados.limite() != null) {
            throw new IllegalArgumentException("Informe limite somente para cartões de crédito.");
        }
        cartoes.save(cartao);
    }

    @Transactional
    public void adicionarDespesa(int usuarioId, int cartaoId, NovaDespesa dados) {
        Cartao cartao = consultarCartao(usuarioId, cartaoId);
        if (dados.data() == null || dados.data().getYear() < 1000 || dados.data().getYear() > 9999
                || dados.categoriaId() == null || dados.categoriaId() <= 0) {
            throw new IllegalArgumentException("Informe uma data e uma categoria válidas.");
        }
        TransacaoDTO dto = new TransacaoDTO();
        dto.setUsuarioId(usuarioId);
        dto.setTipo(Tipo.DESPESA.name());
        dto.setDescricao(textoObrigatorio(dados.descricao(), 255, "Informe a descrição da despesa."));
        dto.setDataTransacao(dados.data());
        dto.setCategoriaId(dados.categoriaId());

        // A despesa entra uma única vez no histórico. O cartão guarda somente o vínculo.
        Transacao transacao = transacoes.adicionarDTO(dto, valorPositivo(dados.valor()));
        DespesaCartao vinculo = new DespesaCartao();
        vinculo.setCartao(cartao);
        vinculo.setTransacao(transacao);
        despesas.save(vinculo);
    }

    private Cartao consultarCartao(int usuarioId, int cartaoId) {
        return cartoes.findByIdAndUsuarioIdUsuario(cartaoId, usuarioId)
                .orElseThrow(() -> new NoSuchElementException("Cartão não encontrado."));
    }

    private String textoObrigatorio(String texto, int tamanhoMaximo, String mensagem) {
        if (texto == null || texto.isBlank() || texto.strip().length() > tamanhoMaximo) {
            throw new IllegalArgumentException(mensagem);
        }
        return texto.strip();
    }

    private BigDecimal valorPositivo(BigDecimal valor) {
        if (valor == null || valor.signum() <= 0 || valor.scale() > 2
                || (long) valor.precision() - valor.scale() > 12) {
            throw new IllegalArgumentException("Informe um valor positivo com até duas casas decimais.");
        }
        return valor;
    }
}
