# 🚀 Guia Completo de Configuração do Supabase

Este guia vai te ajudar a configurar o banco de dados Supabase para o projeto de Controle de Contratos.

## 📋 Pré-requisitos

- Conta no GitHub (para criar conta no Supabase)
- Navegador web atualizado

## 🔧 Passo a Passo

### 1. Criar Conta no Supabase

1. Acesse: https://supabase.com
2. Clique em **"Start your project"** ou **"Sign in"**
3. Faça login com sua conta do GitHub (ou crie uma conta)
4. Clique em **"New Project"**

### 2. Criar Novo Projeto

1. **Nome do Projeto**: `contract-control` (ou qualquer nome que preferir)
2. **Database Password**: Crie uma senha forte e **ANOTE ELA** (você vai precisar depois)
3. **Region**: Escolha a região mais próxima (ex: `South America (São Paulo)`)
4. **Pricing Plan**: Selecione **"Free"** (plano gratuito)
5. Clique em **"Create new project"**

⏳ Aguarde alguns minutos enquanto o Supabase cria seu projeto (pode levar 1-2 minutos)

### 3. Obter Credenciais da API

1. No painel do Supabase, vá em **Settings** (ícone de engrenagem no menu lateral)
2. Clique em **API**
3. Você verá duas informações importantes:
   - **Project URL**: Algo como `https://xxxxxxxxxxxxx.supabase.co`
   - **Project API keys**: 
     - **anon/public**: Esta é a chave que você precisa (chave pública)

### 4. Criar as Tabelas no Banco de Dados

1. No menu lateral, clique em **SQL Editor**
2. Clique em **"New query"**
3. Abra o arquivo `database/schema.sql` deste projeto
4. Copie **TODO** o conteúdo do arquivo
5. Cole no editor SQL do Supabase
6. Clique em **"Run"** (ou pressione `Ctrl+Enter`)

✅ Você deve ver uma mensagem de sucesso: "Success. No rows returned"

**O script SQL cria:**
- Tabela `contracts` (contratos principais)
- Tabela `contract_types` (tipos de contrato)
- Tabela `directorates` (diretorias)
- Tabela `managers` (gestores)
- Índices para performance
- Políticas de segurança (RLS)
- Dados iniciais (tipos e diretorias padrão)

### 5. Configurar o Projeto

1. Abra o arquivo `config.js` na raiz do projeto
2. Substitua `SUA_URL_DO_SUPABASE_AQUI` pela **Project URL** que você copiou
3. Substitua `SUA_CHAVE_ANON_AQUI` pela chave **anon/public** que você copiou

Exemplo:
```javascript
const SUPABASE_CONFIG = {
    url: 'https://xxxxxxxxxxxxx.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

### 6. Testar a Conexão

1. Abra o arquivo `index.html` no navegador
2. Abra o console do navegador (F12)
3. Você deve ver: `✅ Supabase conectado com sucesso!`
4. Tente adicionar um tipo de contrato, uma diretoria e um gestor
5. Depois, adicione um contrato

## 🐛 Solução de Problemas

### Erro: "Failed to fetch"
- Verifique se a URL do Supabase está correta no `config.js`
- Verifique se a chave anon está correta
- Verifique sua conexão com a internet

### Erro: "relation 'contracts' does not exist"
- Execute o script SQL novamente (passo 4)
- Verifique se as tabelas foram criadas em **Table Editor**

### Erro: "new row violates row-level security policy"
- Vá em **Authentication** > **Policies** no Supabase
- Verifique se as políticas estão habilitadas e permitem operações públicas

### Contratos não aparecem
- Abra o console do navegador (F12) e verifique se há erros
- Verifique se o Supabase está conectado (deve aparecer a mensagem de sucesso)
- Verifique se os contratos existem na tabela no Supabase

## 🔄 Habilitar Sincronização em Tempo Real (Realtime)

Para que os contratos apareçam automaticamente para todos os usuários quando alguém adicionar/editar/excluir:

1. No painel do Supabase, vá em **Database** > **Replication**
2. Encontre as seguintes tabelas na lista:
   - `contracts`
   - `contract_types` (opcional)
   - `directorates` (opcional)
   - `managers` (opcional)
3. **Ative o toggle "Enable Realtime"** para cada tabela que deseja sincronizar
4. Pronto! Agora a sincronização em tempo real está ativa

**Como funciona:**
- Quando um usuário adiciona um contrato, ele aparece automaticamente para todos os outros usuários
- Não é necessário recarregar a página
- Uma notificação visual aparece quando um novo contrato é detectado

**Recomendação:** Ative o Realtime pelo menos para a tabela `contracts` (obrigatório). As outras tabelas são opcionais, mas recomendadas para sincronização completa.

## 📚 Recursos Adicionais

- [Documentação do Supabase](https://supabase.com/docs)
- [Guia de SQL do Supabase](https://supabase.com/docs/guides/database)
- [API Reference](https://supabase.com/docs/reference/javascript/introduction)
- [Realtime Guide](https://supabase.com/docs/guides/realtime)

## ✅ Pronto!

Agora seu projeto está configurado com banco de dados e sincronização em tempo real! Os contratos serão salvos no Supabase e sincronizados automaticamente entre todos os usuários.

