-- ============================================
-- SCHEMA DO BANCO DE DADOS - SUPABASE
-- Controle de Contratos
-- ============================================

-- ============================================
-- TABELAS AUXILIARES (Cadastros)
-- ============================================

-- Tabela de Tipos de Contrato
CREATE TABLE IF NOT EXISTS contract_types (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Diretorias
CREATE TABLE IF NOT EXISTS directorates (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Gestores
CREATE TABLE IF NOT EXISTS managers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABELA PRINCIPAL - CONTRATOS
-- ============================================

CREATE TABLE IF NOT EXISTS contracts (
    id BIGSERIAL PRIMARY KEY,
    contract_type_id BIGINT REFERENCES contract_types(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    directorate_id BIGINT REFERENCES directorates(id) ON DELETE SET NULL,
    manager_id BIGINT REFERENCES managers(id) ON DELETE SET NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'renewed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_start_date ON contracts(start_date);
CREATE INDEX IF NOT EXISTS idx_contracts_end_date ON contracts(end_date);
CREATE INDEX IF NOT EXISTS idx_contracts_contract_type_id ON contracts(contract_type_id);
CREATE INDEX IF NOT EXISTS idx_contracts_directorate_id ON contracts(directorate_id);
CREATE INDEX IF NOT EXISTS idx_contracts_manager_id ON contracts(manager_id);
CREATE INDEX IF NOT EXISTS idx_contracts_created_at ON contracts(created_at);

-- ============================================
-- TRIGGER PARA UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_contracts_updated_at ON contracts;
CREATE TRIGGER update_contracts_updated_at
    BEFORE UPDATE ON contracts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Habilita RLS em todas as tabelas
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE directorates ENABLE ROW LEVEL SECURITY;
ALTER TABLE managers ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir todas as operações (público)
-- ATENÇÃO: Para produção, criar políticas mais restritivas

CREATE POLICY "Permitir todas as operações públicas - contracts" ON contracts
    FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Permitir todas as operações públicas - contract_types" ON contract_types
    FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Permitir todas as operações públicas - directorates" ON directorates
    FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Permitir todas as operações públicas - managers" ON managers
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- ============================================
-- DADOS INICIAIS (OPCIONAL)
-- ============================================

-- Inserir alguns tipos de contrato padrão
INSERT INTO contract_types (name, description) VALUES
    ('Prestação de Serviços', 'Contratos de prestação de serviços diversos'),
    ('Fornecimento', 'Contratos de fornecimento de produtos'),
    ('Locação', 'Contratos de locação de imóveis ou equipamentos'),
    ('Licenciamento', 'Contratos de licenciamento de software ou tecnologia')
ON CONFLICT (name) DO NOTHING;

-- Inserir algumas diretorias padrão
INSERT INTO directorates (name, description) VALUES
    ('Diretoria de TI', 'Diretoria responsável pela área de Tecnologia da Informação'),
    ('Diretoria Administrativa', 'Diretoria responsável pela área administrativa'),
    ('Diretoria Financeira', 'Diretoria responsável pela área financeira'),
    ('Diretoria Comercial', 'Diretoria responsável pela área comercial')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- COMENTÁRIOS PARA DOCUMENTAÇÃO
-- ============================================

COMMENT ON TABLE contracts IS 'Tabela principal que armazena os contratos';
COMMENT ON TABLE contract_types IS 'Tabela de tipos de contrato cadastráveis';
COMMENT ON TABLE directorates IS 'Tabela de diretorias responsáveis cadastráveis';
COMMENT ON TABLE managers IS 'Tabela de gestores responsáveis cadastráveis';

COMMENT ON COLUMN contracts.id IS 'ID único do contrato';
COMMENT ON COLUMN contracts.contract_type_id IS 'ID do tipo de contrato';
COMMENT ON COLUMN contracts.name IS 'Nome do contrato';
COMMENT ON COLUMN contracts.start_date IS 'Data de início do contrato';
COMMENT ON COLUMN contracts.end_date IS 'Data de vencimento/fim do contrato';
COMMENT ON COLUMN contracts.directorate_id IS 'ID da diretoria responsável';
COMMENT ON COLUMN contracts.manager_id IS 'ID do gestor responsável';
COMMENT ON COLUMN contracts.status IS 'Status do contrato: active, expired, cancelled, renewed';
COMMENT ON COLUMN contracts.created_at IS 'Data e hora de criação do registro';
COMMENT ON COLUMN contracts.updated_at IS 'Data e hora da última atualização';

-- ============================================
-- HABILITAR REALTIME (Sincronização em Tempo Real)
-- ============================================
-- IMPORTANTE: Para habilitar o Realtime, você também precisa fazer isso no painel do Supabase:
-- 1. Acesse: Database > Replication
-- 2. Encontre as tabelas: contracts, contract_types, directorates, managers
-- 3. Ative o toggle "Enable Realtime" para cada tabela
-- 
-- O Realtime permite que mudanças nas tabelas sejam sincronizadas automaticamente
-- entre todos os usuários que estão usando a aplicação.

