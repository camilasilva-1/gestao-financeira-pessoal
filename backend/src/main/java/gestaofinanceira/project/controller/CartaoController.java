package gestaofinanceira.project.controller;

import gestaofinanceira.project.config.SessionOwnershipFilter;
import gestaofinanceira.project.service.CartaoService;
import gestaofinanceira.project.service.CartaoService.DadosCartao;
import gestaofinanceira.project.service.CartaoService.NovaDespesa;
import gestaofinanceira.project.service.CartaoService.Resumo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@RequestMapping("/api/cartoes")
public class CartaoController {
    private final CartaoService service;

    public CartaoController(CartaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Resumo> listar(@SessionAttribute(SessionOwnershipFilter.USER_ID) int usuarioId, @RequestParam String mes) {
        YearMonth periodo;
        try {
            periodo = YearMonth.parse(mes);
        } catch (DateTimeParseException erro) {
            throw new IllegalArgumentException("Informe o mês no formato ano-mês.");
        }
        return service.listar(usuarioId, periodo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cadastrar(@SessionAttribute(SessionOwnershipFilter.USER_ID) int usuarioId,
            @RequestBody DadosCartao dados) {
        service.salvar(usuarioId, null, dados);
    }

    @PutMapping("/{cartaoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editar(@SessionAttribute(SessionOwnershipFilter.USER_ID) int usuarioId,
            @PathVariable int cartaoId, @RequestBody DadosCartao dados) {
        service.salvar(usuarioId, cartaoId, dados);
    }

    @PostMapping("/{cartaoId}/despesas")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void adicionarDespesa(@SessionAttribute(SessionOwnershipFilter.USER_ID) int usuarioId,
            @PathVariable int cartaoId, @RequestBody NovaDespesa dados) {
        service.adicionarDespesa(usuarioId, cartaoId, dados);
    }
}
