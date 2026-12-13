# ByteBank Finance

O **ByteBank Finance** é um projeto acadêmico de gestão financeira pessoal. Ele permite registrar receitas e despesas, acompanhar o saldo, organizar orçamentos e metas, consultar relatórios e visualizar indicadores e recomendações financeiras.

O sistema está em fase final de desenvolvimento e pode ser executado localmente.

## Tecnologias

- **Frontend:** React 19, TypeScript, Vite e Tailwind CSS.
- **Backend:** Java 21, Spring Boot 3.3.4 e Maven.
- **Banco de dados:** MySQL 8.0+.

## Estrutura do projeto

```text
backend/    API, regras de negócio e testes
frontend/   Interface do sistema
database/   Scripts SQL de instalação e conferência
```

## Pré-requisitos

Instale no computador:

- **Git**
- **Java 21**
- **MySQL 8.0 ou superior** (servidor em execução)
- **Node.js e npm** em versões compatíveis com o Vite 8

O DBeaver é opcional e pode facilitar a execução do script SQL.

## Como executar localmente

Os exemplos abaixo usam **Windows / PowerShell**. Abra os terminais na pasta principal do projeto.

### 1. Baixar o projeto

```powershell
git clone https://github.com/camilasilva-1/gestao-financeira-pessoal.git
cd gestao-financeira-pessoal
```

### 2. Preparar o MySQL

No DBeaver ou em outro cliente MySQL, conecte-se ao seu servidor e execute o arquivo:

```text
database/01_instalacao_mysql8.sql
```

O script cria o banco `gestao_financeira` e as tabelas necessárias para uma instalação nova.

**Atenção:** se você já tiver um banco com dados, faça um backup e consulte `database/README.md` antes de executar scripts. Não apague o banco existente para instalar o projeto.

### 3. Iniciar o backend

Em um terminal PowerShell:

```powershell
cd backend
$env:DB_URL = "jdbc:mysql://localhost:3306/gestao_financeira"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "SUA_SENHA_MYSQL"
.\mvnw.cmd spring-boot:run
```

Substitua `root` e `SUA_SENHA_MYSQL` pelas credenciais do **seu** MySQL. Essas variáveis valem para o terminal atual; não é necessário alterar nem publicar senhas no repositório.

A API será iniciada em `http://localhost:8080`. Deixe esse terminal aberto.

### 4. Iniciar o frontend

Abra **outro terminal** na pasta principal do projeto:

```powershell
cd frontend
npm ci
npm run dev
```

Acesse **http://localhost:5173** no navegador e crie uma conta para começar a usar o ByteBank Finance.

O frontend precisa do backend e do MySQL em execução. A configuração atual é para uso local, no mesmo computador.

### Executar a 2.0 ao lado da versão original

Se as portas padrão já estiverem ocupadas, use portas separadas para a 2.0. Configure a conexão com um esquema de teste pelas variáveis `DB_URL`, `DB_USERNAME` e `DB_PASSWORD` no terminal do backend.

Para habilitar a tela **Cartões** no MySQL, selecione o esquema de teste já instalado e execute `database/04_cartoes.sql` como administrador desse esquema. O script cria as tabelas `cartao` e `despesa_cartao`. A conta usada pela aplicação precisa de acesso de leitura e gravação às tabelas da aplicação.

O crédito exige um limite cadastrado. O débito mostra os gastos e a quantidade de compras do mês. Cada compra é registrada manualmente como despesa na data informada e aparece uma única vez em Transações, no orçamento da categoria e nos relatórios. A comparação do crédito com o limite usa os gastos do mês calendário e é uma estimativa.

```powershell
cd backend
$env:SERVER_PORT = '8088'
$env:APP_CORS_ORIGIN = 'http://localhost:5178'
$env:SPRING_JPA_HIBERNATE_DDL_AUTO = 'validate'
.\mvnw.cmd spring-boot:run
```

A opção `validate` verifica o esquema existente na inicialização. Em outro terminal, a partir da raiz da 2.0:

```powershell
cd frontend
npm.cmd ci
$env:VITE_API_URL = 'http://localhost:8088'
npm.cmd run dev -- --host localhost --port 5178 --strictPort
```

Abra `http://localhost:5178`. O frontend e a origem permitida na API devem usar o mesmo nome de host.

## Conferir a instalação

Para executar os testes do backend, dentro da pasta `backend`:

```powershell
.\mvnw.cmd test
```

Para conferir a compilação do frontend, dentro da pasta `frontend`:

```powershell
npm run build
```

Mais detalhes sobre as partes do projeto estão nos arquivos `backend/README.md`, `frontend/README.md` e `database/README.md`.

> **Observação:** projeto acadêmico de demonstração, não vinculado a um serviço bancário oficial. 
