-- Selecione explicitamente o esquema autorizado antes de executar.
-- Este script cria somente as duas tabelas novas, preservando os lançamentos existentes.
CREATE TABLE IF NOT EXISTS cartao (
    id_cartao INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    nome VARCHAR(80) NOT NULL,
    tipo ENUM('CREDITO', 'DEBITO') NOT NULL,
    limite DECIMAL(14,2) NULL,
    PRIMARY KEY (id_cartao),
    KEY idx_cartao_usuario (id_usuario),
    CONSTRAINT fk_cartao_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
    CONSTRAINT ck_cartao_limite CHECK (
        (tipo = 'CREDITO' AND limite IS NOT NULL AND limite > 0)
        OR (tipo = 'DEBITO' AND limite IS NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS despesa_cartao (
    id_despesa_cartao INT NOT NULL AUTO_INCREMENT,
    id_cartao INT NOT NULL,
    id_transacao INT NOT NULL,
    PRIMARY KEY (id_despesa_cartao),
    UNIQUE KEY uk_despesa_cartao_transacao (id_transacao),
    KEY idx_despesa_cartao_cartao (id_cartao),
    CONSTRAINT fk_despesa_cartao_cartao FOREIGN KEY (id_cartao) REFERENCES cartao (id_cartao),
    CONSTRAINT fk_despesa_cartao_transacao FOREIGN KEY (id_transacao)
        REFERENCES transacao (id_transacao) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
