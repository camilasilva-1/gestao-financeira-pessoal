package gestaofinanceira.project.repository;

import gestaofinanceira.project.enums.Tipo;
import gestaofinanceira.project.model.DespesaCartao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface DespesaCartaoRepository extends JpaRepository<DespesaCartao, Integer> {
    @Query("""
            select d from DespesaCartao d
            join fetch d.cartao c
            join fetch d.transacao t
            left join fetch t.categoria
            where c.usuario.idUsuario = :usuarioId
              and t.usuario.idUsuario = :usuarioId
              and t.tipo = :tipo
              and t.dataTransacao between :inicio and :fim
            order by t.dataTransacao desc, t.idTransacao desc
            """)
    List<DespesaCartao> buscarDoPeriodo(@Param("usuarioId") int usuarioId,
            @Param("tipo") Tipo tipo, @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
}
