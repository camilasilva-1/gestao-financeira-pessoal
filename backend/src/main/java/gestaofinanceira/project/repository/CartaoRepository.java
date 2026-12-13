package gestaofinanceira.project.repository;

import gestaofinanceira.project.model.Cartao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartaoRepository extends JpaRepository<Cartao, Integer> {
    List<Cartao> findByUsuarioIdUsuarioOrderByNomeAscIdAsc(Integer usuarioId);

    Optional<Cartao> findByIdAndUsuarioIdUsuario(Integer id, Integer usuarioId);
}
