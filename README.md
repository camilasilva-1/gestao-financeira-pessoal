# ByteBank Finance

O ByteBank Finance é um projeto acadêmico de gestão financeira pessoal. Você pode registrar receitas e despesas, acompanhar o saldo, definir orçamentos por categoria e criar metas financeiras. O painel reúne indicadores, recomendações e relatórios mensais que podem ser exportados em PDF.

Também é possível cadastrar cartões de crédito e débito e lançar compras manualmente. O projeto funciona com dados registrados pelo usuário, sem integração com bancos.

## Tecnologias e estrutura

| Pasta | Responsabilidade |
| --- | --- |
| `frontend/` | Interface web em React, TypeScript, Vite e Tailwind CSS |
| `backend/` | API, autenticação e regras de negócio em Java 21 e Spring Boot |
| `database/` | Scripts de instalação e consulta para MySQL |

## Como executar localmente

Os comandos abaixo usam o PowerShell no Windows. Você pode abrir os dois terminais pelo VS Code.

### 1. Instalar os pré-requisitos

- Git
- JDK 21
- MySQL 8.0 ou superior, com o servidor em execução
- Node.js 22.12 ou superior, com npm

O projeto inclui o Maven Wrapper. Um cliente como DBeaver ou MySQL Workbench pode ser usado para executar os scripts SQL.

### 2. Baixar e abrir o projeto

```powershell
git clone https://github.com/camilasilva-1/gestao-financeira-pessoal.git
cd gestao-financeira-pessoal
```

Abra a pasta `gestao-financeira-pessoal` no VS Code.

### 3. Preparar o MySQL

Em uma instalação nova, conecte-se ao MySQL com uma conta autorizada a criar bancos e tabelas.

1. Execute [01_instalacao_mysql8.sql](database/01_instalacao_mysql8.sql). O script cria o banco `gestao_financeira`, as tabelas básicas e as categorias padrão.
2. Selecione o banco `gestao_financeira` no cliente MySQL e execute [04_cartoes.sql](database/04_cartoes.sql) para criar as tabelas de cartões.

Se já tiver um banco ByteBank com dados, consulte o [guia do banco](database/README.md) antes de aplicar scripts. Se faltarem apenas as tabelas de cartões, use o segundo script no banco existente.

### 4. Iniciar o backend

No primeiro terminal, a partir da pasta principal do projeto, execute:

```powershell
cd backend
$env:DB_URL = 'jdbc:mysql://localhost:3306/gestao_financeira'
$credenciais = Get-Credential -Message 'Informe o usuário e a senha do MySQL'
$env:DB_USERNAME = $credenciais.UserName
$env:DB_PASSWORD = $credenciais.GetNetworkCredential().Password
.\mvnw.cmd spring-boot:run
```

Informe as credenciais da sua conta do MySQL. Ela precisa ter acesso ao banco configurado em `DB_URL`. Se você usa outro host, porta ou nome de banco, ajuste essa variável. As credenciais ficam no terminal atual.

Quando o backend iniciar, a API estará em `http://localhost:8080`. Deixe o terminal aberto.

### 5. Iniciar o frontend

Abra um segundo terminal na pasta principal do projeto e execute:

```powershell
cd frontend
npm ci
npm run dev
```

Executar `npm ci` é necessário na primeira instalação ou quando o `package-lock.json` mudar. Para iniciar novamente com as dependências instaladas, basta rodar `npm run dev` na pasta `frontend`.

Com o backend e o MySQL em execução, abra [http://localhost:5173](http://localhost:5173) e selecione **Cadastre-se** para criar sua conta no ByteBank.

**Observação:** projeto acadêmico de demonstração, não vinculado a um serviço bancário oficial.
