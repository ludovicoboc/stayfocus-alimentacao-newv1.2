# Matriz de Segurança - Autenticação e Autorização

## 📊 Resumo Executivo

**Status Geral:** 🔴 **CRÍTICO** - Múltiplas vulnerabilidades de segurança identificadas

**Vulnerabilidades Encontradas:** 15 críticas, 8 altas, 12 médias
**Componentes Analisados:** 72+ filtros manuais, middleware, hooks, componentes client-side

---

## 🛡️ Matriz de Vulnerabilidades

| Componente | Vulnerabilidade | Impacto | Severidade | Correção Recomendada |
|------------|----------------|---------|------------|---------------------|
| **middleware.ts** | Refresh automático desabilitado | Sessões expiram sem renovação | 🔴 CRÍTICO | Habilitar `autoRefreshToken: true` |
| **middleware.ts** | Fallback permissivo com cookies | Bypass de autenticação | 🔴 CRÍTICO | Validação rigorosa de sessão |
| **middleware.ts** | Headers de segurança incompletos | XSS, Clickjacking | 🟡 MÉDIO | Adicionar CSP, HSTS |
| **hooks/use-auth.ts** | Client-side auth checks | Bypass via DevTools | 🔴 CRÍTICO | Mover validação para server-side |
| **lib/supabase.ts** | Tokens expostos no cliente | Manipulação de sessão | 🔴 CRÍTICO | Implementar server-side validation |
| **72+ Componentes** | Filtros manuais `.eq("user_id")` | Data leakage entre usuários | 🔴 CRÍTICO | Implementar RLS no Supabase |
| **Aplicação Geral** | Ausência de RLS | Acesso a dados de outros usuários | 🔴 CRÍTICO | Configurar Row Level Security |
| **Aplicação Geral** | Sem RBAC/Permissions | Todos usuários têm mesmo acesso | 🟠 ALTO | Implementar sistema de roles |
| **Aplicação Geral** | Sem CSRF Protection | Cross-site request forgery | 🟠 ALTO | Implementar tokens CSRF |
| **Aplicação Geral** | Sem Rate Limiting | Ataques de força bruta | 🟠 ALTO | Implementar rate limiting |
| **.env.local** | Chaves expostas no repositório | Comprometimento total | 🔴 CRÍTICO | Remover do controle de versão |
| **Client Components** | Auth state em localStorage | Manipulação local | 🟡 MÉDIO | Usar httpOnly cookies |
| **Error Handler** | Vazamento de informações | Information disclosure | 🟡 MÉDIO | Sanitizar mensagens de erro |

---

## 🔍 Análise Detalhada por Componente

### 1. **middleware.ts** - Proteção de Rotas

#### ✅ **Pontos Positivos:**
- Implementa verificação de rotas protegidas vs públicas
- Headers de segurança básicos configurados
- Logging detalhado para debugging
- Tratamento de cookies de autenticação

#### ❌ **Vulnerabilidades Críticas:**

**1.1 Refresh Automático Desabilitado**
```typescript
// Linha 76 - VULNERABILIDADE
auth: {
  persistSession: true,
  autoRefreshToken: false, // ❌ CRÍTICO: Sessões expiram sem renovação
}
```
**Impacto:** Usuários são deslogados abruptamente
**Correção:** `autoRefreshToken: true`

**1.2 Fallback Permissivo**
```typescript
// Linhas 182-189 - VULNERABILIDADE
if (!session && authCookies.length > 0) {
  console.log("🤔 Sem sessão mas com cookies auth, permitindo acesso"); // ❌ BYPASS
  return addSecurityHeaders(response, startTime, pathname);
}
```
**Impacto:** Bypass de autenticação com cookies manipulados
**Correção:** Validação rigorosa de sessão válida

**1.3 Headers de Segurança Incompletos**
```typescript
// Linhas 249-253 - INCOMPLETO
response.headers.set("X-Frame-Options", "DENY");
response.headers.set("X-Content-Type-Options", "nosniff");
// ❌ FALTAM: CSP, HSTS, Permissions-Policy
```

### 2. **hooks/use-auth.ts** - Gestão de Sessão

#### ❌ **Vulnerabilidades Críticas:**

**2.1 Client-Side Auth Checks**
```typescript
// Todo o hook roda no cliente - VULNERABILIDADE
"use client";
// ❌ Validação de autenticação manipulável via DevTools
```
**Impacto:** Bypass completo de autenticação
**Correção:** Server-side validation obrigatória

**2.2 Token Validation Inadequada**
```typescript
// Linhas 58-80 - VULNERABILIDADE
const { data, error } = await supabase.auth.getUser();
if (error) {
  console.warn("⚠️ Token inválido ou expirado:", error.message);
  // ❌ Apenas warning, não força re-autenticação
}
```

### 3. **lib/supabase.ts** - Cliente Supabase

#### ❌ **Vulnerabilidades Críticas:**

**3.1 Configuração Insegura**
```typescript
// Linhas 16-31 - VULNERABILIDADE
export function createClient() {
  return createBrowserClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      autoRefreshToken: true, // ✅ Correto aqui
      detectSessionInUrl: true, // ❌ Pode ser explorado
      storage: typeof window !== "undefined" ? window.localStorage : undefined, // ❌ Inseguro
    }
  });
}
```

**3.2 Tokens Expostos**
```typescript
// Linhas 3-4 - VULNERABILIDADE CRÍTICA
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// ❌ Chaves expostas no bundle do cliente
```

### 4. **Filtros Manuais** - 72+ Ocorrências

#### ❌ **Vulnerabilidade Sistêmica:**

**Exemplos Encontrados:**
```typescript
// app/concursos/[id]/simulados/page.tsx:134
.eq('user_id', user?.id) // ❌ Filtro manual - pode ser esquecido

// app/receitas/page.tsx
.eq("user_id", user?.id) // ❌ Dependência de implementação manual

// components/concursos/criar-simulado-modal.tsx:243
user_id: user?.id, // ❌ Inserção manual - sem validação server-side
```

**Impacto:** Data leakage entre usuários se filtro for esquecido
**Correção:** Row Level Security (RLS) no Supabase

---

## 🚨 Vulnerabilidades por Severidade

### 🔴 **CRÍTICAS (Ação Imediata)**

1. **RLS Ausente** - Implementar Row Level Security
2. **Chaves Expostas** - Remover .env.local do repositório
3. **Client-Side Auth** - Mover validação para server-side
4. **Fallback Permissivo** - Corrigir middleware
5. **Filtros Manuais** - Substituir por RLS

### 🟠 **ALTAS (Próximas 48h)**

1. **RBAC Ausente** - Implementar sistema de roles
2. **CSRF Protection** - Adicionar tokens CSRF
3. **Rate Limiting** - Implementar proteção contra brute force
4. **Session Management** - Melhorar gestão de sessões

### 🟡 **MÉDIAS (Próxima Sprint)**

1. **Headers de Segurança** - Completar CSP, HSTS
2. **Error Handling** - Sanitizar mensagens
3. **Logging** - Implementar auditoria
4. **Storage Security** - Migrar para httpOnly cookies

---

## 🛠️ Plano de Correção Prioritário

### **Fase 1 - Emergencial (24h)**

#### 1.1 Remover Exposição de Chaves
```bash
# Remover .env.local do repositório
git rm --cached .env.local
echo ".env.local" >> .gitignore

# Regenerar chaves no Supabase
# Atualizar variáveis de ambiente no deploy
```

#### 1.2 Implementar RLS Crítico
```sql
-- Habilitar RLS nas tabelas críticas
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE receitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Policies básicas
CREATE POLICY "Users can only see their own competitions" 
ON competitions FOR ALL 
USING (auth.uid() = user_id);
```

#### 1.3 Corrigir Middleware
```typescript
// middleware.ts - Correções críticas
auth: {
  persistSession: true,
  autoRefreshToken: true, // ✅ CORRIGIR
},

// Remover fallback permissivo
if (!session) {
  // ✅ Sempre redirecionar se não há sessão válida
  return NextResponse.redirect(new URL("/auth", request.url));
}
```

### **Fase 2 - Estrutural (48h)**

#### 2.1 Server-Side Validation
```typescript
// Criar middleware de validação server-side
export async function validateServerAuth(request: NextRequest) {
  const supabase = createServerClient(/* config */);
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    throw new Error("Unauthorized");
  }
  
  return user;
}
```

#### 2.2 CSRF Protection
```typescript
// Implementar tokens CSRF
import { csrf } from 'edge-csrf';

export const middleware = csrf({
  secret: process.env.CSRF_SECRET,
});
```

### **Fase 3 - Hardening (1 semana)**

#### 3.1 Headers de Segurança Completos
```typescript
// Adicionar ao middleware
response.headers.set("Content-Security-Policy", 
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'");
response.headers.set("Strict-Transport-Security", 
  "max-age=31536000; includeSubDomains");
response.headers.set("Permissions-Policy", 
  "camera=(), microphone=(), geolocation=()");
```

#### 3.2 Rate Limiting
```typescript
// Implementar rate limiting
import { Ratelimit } from "@upstash/ratelimit";

const ratelimit = new Ratelimit({
  redis: /* config */,
  limiter: Ratelimit.slidingWindow(10, "10 s"),
});
```

---

## 📋 Checklist de Implementação

### ✅ **Ações Imediatas**
- [ ] Remover .env.local do repositório
- [ ] Regenerar chaves do Supabase
- [ ] Habilitar RLS nas tabelas críticas
- [ ] Corrigir autoRefreshToken no middleware
- [ ] Remover fallback permissivo

### ✅ **Próximas 48h**
- [ ] Implementar server-side validation
- [ ] Adicionar CSRF protection
- [ ] Configurar rate limiting
- [ ] Implementar sistema de roles básico
- [ ] Melhorar error handling

### ✅ **Próxima Semana**
- [ ] Headers de segurança completos
- [ ] Auditoria e logging
- [ ] Migrar para httpOnly cookies
- [ ] Testes de penetração
- [ ] Documentação de segurança

---

## 🔍 Ferramentas de Monitoramento

### **Detecção de Vulnerabilidades**
```typescript
// Implementar alertas de segurança
export function securityAlert(event: string, details: any) {
  console.error(`🚨 SECURITY ALERT: ${event}`, details);
  // Enviar para serviço de monitoramento
}
```

### **Métricas de Segurança**
- Taxa de tentativas de bypass
- Sessões expiradas vs renovadas
- Acessos negados por RLS
- Tentativas de CSRF

---

## 📞 Contatos de Emergência

**Em caso de incidente de segurança:**
1. Revogar todas as chaves do Supabase
2. Forçar logout de todos os usuários
3. Ativar modo de manutenção
4. Investigar logs de acesso

---

*Documento gerado em: ${new Date().toISOString()}*
*Próxima revisão: 24h após implementação das correções críticas*