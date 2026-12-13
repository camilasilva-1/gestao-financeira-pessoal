package gestaofinanceira.project.repository;

import gestaofinanceira.project.model.MetaFinanceira;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface MetaFinanceiraRepository extends JpaRepository<MetaFinanceira, Integer> {

    List<MetaFinanceira> findByUsuario_IdUsuario(Integer usuarioId);

    // Serializa edições e movimentações da mesma meta sem alterar as consultas de listagem.
    @Override
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<MetaFinanceira> findById(Integer id);
}
