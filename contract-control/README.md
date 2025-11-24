# 📄 Controle de Contratos

Sistema completo de gestão e controle de contratos, construído com HTML, CSS e JavaScript puros.

## ✨ Funcionalidades

- ✅ Cadastro completo de contratos
- 📋 Tipos de contrato cadastráveis
- 🏢 Diretorias responsáveis cadastráveis
- 👤 Gestores responsáveis cadastráveis
- 📅 Controle de datas de início e vencimento
- 🔍 Busca e filtros avançados
- 📊 Estatísticas em tempo real
- ⚠️ Alertas para contratos próximos a vencer
- ✏️ Edição de contratos
- 🗑️ Exclusão de contratos
- 💾 Armazenamento local via localStorage (fallback)
- 🗄️ Banco de dados Supabase (PostgreSQL) - opcional
- 🔄 Sincronização em tempo real (Realtime) - contratos aparecem automaticamente para todos os usuários
- 🎨 Interface moderna e responsiva
- 🌙 Dark/Light mode
- 🎭 Animações suaves

## 🚀 Como Usar

### Configuração Inicial

#### 1. Sem Banco de Dados (localStorage)

O projeto funciona imediatamente usando localStorage do navegador. Basta abrir o `index.html` no navegador.

#### 2. Com Banco de Dados Supabase (Recomendado)

Para usar banco de dados e sincronizar contratos entre dispositivos em tempo real:

1. Siga o guia completo em **[SETUP_SUPABASE.md](SETUP_SUPABASE.md)**
2. Configure suas credenciais no arquivo `config.js`
3. Execute o script SQL no Supabase (arquivo `database/schema.sql`)
4. **Habilite o Realtime** no Supabase (Database > Replication > Enable Realtime para as tabelas)

**✨ Sincronização em Tempo Real:**
- Quando um usuário adiciona/edita/exclui um contrato, ele aparece automaticamente para todos os outros usuários
- Não é necessário recarregar a página
- Notificação visual quando um novo contrato é detectado

### Opção 1: Abrir diretamente no navegador

1. Baixe ou clone os arquivos do projeto
2. Abra o arquivo `index.html` no seu navegador
3. Pronto! O aplicativo está funcionando

### Opção 2: Usar um servidor local (recomendado)

Se você tiver Python instalado:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Depois, acesse `http://localhost:8000` no navegador.

Ou usando Node.js (com http-server):

```bash
npx http-server
```

## 📁 Estrutura do Projeto

```
contract-control/
├── index.html          # Estrutura HTML
├── style.css           # Estilos e animações
├── script.js           # Lógica da aplicação
├── config.js           # Configuração do Supabase
├── database/
│   └── schema.sql      # Script SQL para criar tabelas no Supabase
├── SETUP_SUPABASE.md   # Guia completo de configuração do Supabase
└── README.md           # Este arquivo
```

## 🎯 Como Funciona

### Cadastros Auxiliares

Antes de cadastrar contratos, você precisa cadastrar:
- **Tipos de Contrato**: Ex: Prestação de Serviços, Fornecimento, Locação, etc.
- **Diretorias**: Ex: Diretoria de TI, Diretoria Administrativa, etc.
- **Gestores**: Nome, e-mail e telefone dos gestores responsáveis

### Cadastro de Contratos

1. Preencha o formulário com:
   - Tipo de contrato
   - Nome do contrato
   - Data de início
   - Data de vencimento
   - Diretoria responsável
   - Gestor responsável
   - Descrição (opcional)

2. Clique em "Salvar Contrato"

### Filtros e Busca

- **Filtros**: Todos, Ativos, Próximos a Vencer, Vencidos, Cancelados
- **Busca**: Busque por nome, tipo, diretoria ou gestor

### Status dos Contratos

- **Ativo**: Contrato válido e com mais de 30 dias para vencer
- **Próximo a Vencer**: Contrato que vence em até 30 dias
- **Vencido**: Contrato com data de vencimento passada
- **Cancelado**: Contrato cancelado manualmente

## 🛠️ Tecnologias Utilizadas

- HTML5
- CSS3 (com variáveis CSS e animações)
- JavaScript (ES6+)
- localStorage API (fallback)
- Supabase (PostgreSQL) - opcional

## 📱 Responsividade

O site é totalmente responsivo e funciona perfeitamente em:
- 💻 Desktops
- 📱 Tablets
- 📱 Smartphones

## 📝 Notas

### Armazenamento

- **Sem Supabase**: Os dados são salvos localmente no seu navegador (localStorage)
- **Com Supabase**: Os dados são salvos no banco de dados e sincronizados entre dispositivos
- Se você limpar os dados do navegador (sem Supabase), os dados serão perdidos
- Com Supabase configurado, os dados são preservados mesmo limpando o navegador

### Banco de Dados

- O projeto funciona **sem** banco de dados usando localStorage
- Para usar banco de dados, siga o guia em `SETUP_SUPABASE.md`
- Supabase oferece plano gratuito generoso
- Fallback automático: se Supabase não estiver configurado, usa localStorage

---

Desenvolvido com ❤️ usando tecnologias web puras.

