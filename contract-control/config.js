// ============================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================

// IMPORTANTE: Substitua estas variáveis pelas suas credenciais do Supabase
// Você encontrará essas informações no painel do Supabase: https://supabase.com/dashboard
// Vá em: Settings > API > Project URL e Project API keys (anon/public)

const SUPABASE_CONFIG = {
    // URL do seu projeto Supabase (ex: https://xxxxxxxxxxxxx.supabase.co)
    url: 'https://ckhheqinmtyospijduab.supabase.co',
    
    // Chave pública (anon key) do seu projeto Supabase
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNraGhlcWlubXR5b3NwaWpkdWFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NjQwNTgsImV4cCI6MjA3OTU0MDA1OH0.cpjm-vyYZD-Bv-bJXrO06u9zELyBRq22swKN6SxtKYg'
};

// Verifica se as configurações foram preenchidas
if (SUPABASE_CONFIG.url === 'SUA_URL_DO_SUPABASE_AQUI' || 
    SUPABASE_CONFIG.anonKey === 'SUA_CHAVE_ANON_AQUI') {
    console.warn('⚠️ ATENÇÃO: Configure as credenciais do Supabase no arquivo config.js');
    console.warn('⚠️ O sistema continuará funcionando com localStorage até que você configure o Supabase.');
} else {
    console.log('✅ Credenciais do Supabase configuradas!');
}

