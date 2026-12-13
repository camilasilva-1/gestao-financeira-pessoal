package gestaofinanceira.project.repository;

import gestaofinanceira.project.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    // Altera para Optional<Usuario> para suportar .orElseThrow() e .ifPresent()
    Optional<Usuario> findByEmail(String email);

    @Modifying(clearAutomatically = true)
    @Query("update Usuario u set u.nome = :nome, u.salarioLiquido = :salario where u.idUsuario = :id")
    void atualizarPerfil(@Param("id") Integer id, @Param("nome") String nome, @Param("salario") BigDecimal salario);
}
