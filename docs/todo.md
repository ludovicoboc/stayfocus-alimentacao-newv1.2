# 🚀 SEQUÊNCIA DE PROMPTS PARA REFATORAÇÃO
## Execução Priorizada por Sprint

---

## 🔴 SPRINT 1 - FUNDAMENTOS CRÍTICOS (Semana 1-2)

### 🛠️ PROMPT 1.1 - FIX BUILD QUEBRADO [URGENTE - 2h]
```
CONTEXTO: Build quebrado por imports de arquivos inexistentes.
ARQUIVOS AFETADOS:
- app/concursos/teste/page.tsx (imports de @/tests/competition-crud.test)
- app/api/test-concursos/route.ts (imports de @/tests/competition-crud.test)

TAREFA:
1. Remova completamente os arquivos de teste:
   - DELETE app/concursos/teste/page.tsx
   - DELETE app/api/test-concursos/route.ts

2. Verifique e corrija outros imports potencialmente quebrados:
   - Execute: npm run build --verbose
   - Liste todos os erros de import
   - Corrija ou remova cada import quebrado

OUTPUT ESPERADO:
- Build passando com sucesso
- Lista de arquivos removidos/corrigidos
- Log do build bem-sucedido
```

### 🛠️ PROMPT 1.2 - IMPLEMENTAR RLS CRÍTICO [3-5 dias]
```
CONTEXTO: 72+ filtros manuais .eq("user_id", user.id) vulneráveis. 
Nenhuma RLS configurada nas tabelas do Supabase.

TAREFA PARTE A - Criar script SQL para RLS:
Gere arquivo: supabase/migrations/001_enable_rls.sql com:

1. Para CADA tabela listada, implemente:
   - competitions, competition_subjects, competition_topics
   - study_sessions, receitas, despesas, medicamentos
   - registros_humor, daily_activities, focus_sessions
   - atividades_lazer, self_knowledge_notes, sleep_records

2. Padrão para cada tabela:
   ```sql
   -- Habilitar RLS
   ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;
   
   -- Policy para user_id direto
   CREATE POLICY "[table]_users_own_data" ON [table_name]
     FOR ALL USING (auth.uid() = user_id);
   
   -- Policy para INSERT com check
   CREATE POLICY "[table]_insert_check" ON [table_name]
     FOR INSERT WITH CHECK (auth.uid() = user_id);
   ```

3. Para tabelas relacionadas (competition_subjects, competition_topics):
   ```sql
   CREATE POLICY "subjects_via_competition" ON competition_subjects
     FOR ALL USING (EXISTS (
       SELECT 1 FROM competitions 
       WHERE competitions.id = competition_subjects.competition_id 
       AND competitions.user_id = auth.uid()
     ));
   ```

TAREFA PARTE B - Remover filtros manuais:
Para CADA hook em hooks/:
1. Identifique todos .eq("user_id", user.id)
2. Remova o filtro (RLS cuidará disso)
3. Mantenha apenas filtros de negócio (não segurança)

Arquivos para modificar:
- hooks/use-concursos.ts (6 ocorrências)
- hooks/use-receitas.ts (8 ocorrências)
- hooks/use-financas.ts (4 ocorrências)
- hooks/use-saude.ts (2 ocorrências)
- hooks/use-dashboard.ts (4 ocorrências)
- [todos os outros hooks com filtros]

OUTPUT ESPERADO:
- Script SQL completo para todas as tabelas
- Diff mostrando remoção de 72 filtros manuais
- Teste confirmando isolamento de dados entre usuários
```

### 🛠️ PROMPT 1.3 - CONVERTER PAGES PARA SERVER COMPONENTS [Semana 1]
```
CONTEXTO: 0% Server Components, tudo é Client Component.
PRIORIDADE: Páginas com >70% conteúdo estático primeiro.

TAREFA - Converter 10 páginas principais:

1. PÁGINAS ALTA PRIORIDADE (>70% estático):
   
   A) app/perfil/ajuda/page.tsx (90% estático):
   ```typescript
   // REMOVER: "use client"
   
   // ADICIONAR data fetching server-side:
   export default async function AjudaPage() {
     // FAQ e docs são estáticos
     const faqData = await getFAQData(); // Server-side
     
     return (
       <div>
         <StaticFAQSection data={faqData} />
         <Suspense fallback={<UserInfoSkeleton />}>
           <UserSpecificHelp /> {/* Único dinâmico */}
         </Suspense>
       </div>
     );
   }
   ```
   
   B) app/autoconhecimento/page.tsx (80% estático):
   ```typescript
   export default async function AutoconhecimentoPage() {
     const staticContent = await getStaticContent();
     
     return (
       <>
         <StaticTabs content={staticContent} />
         <Suspense fallback={<NotesSkeleton />}>
           <UserNotes /> {/* Client Component */}
         </Suspense>
       </>
     );
   }
   ```

2. PÁGINAS MÉDIA PRIORIDADE (50-70% estático):
   - app/concursos/page.tsx
   - app/receitas/page.tsx  
   - app/financas/page.tsx
   - app/estudos/page.tsx
   - app/lazer/page.tsx

3. Para CADA página:
   - Remova "use client"
   - Mova data fetching para server (async component)
   - Use Suspense para partes dinâmicas
   - Crie Client Components apenas para interatividade

4. Padrão de refatoração:
   ```typescript
   // page.tsx (Server Component)
   export default async function Page() {
     const data = await fetchDataServerSide();
     return <ClientComponent initialData={data} />;
   }
   
   // components/client-component.tsx
   "use client"
   export function ClientComponent({ initialData }) {
     // Interatividade aqui
   }
   ```

OUTPUT ESPERADO:
- 10 páginas convertidas para Server Components
- Redução de 60%+ no JavaScript do cliente
- Melhoria no FCP de 3.5s para <2s
```

### 🛠️ PROMPT 1.4 - IMPLEMENTAR ERROR BOUNDARIES [2 dias]
```
CONTEXTO: Sem error boundaries, aplicação quebra completamente em erros.

TAREFA - Criar error boundaries hierárquicos:

1. Global Error Boundary (app/error.tsx):
```typescript
'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Log to monitoring service
  useEffect(() => {
    console.error('Global error:', error);
    // TODO: Send to Sentry
  }, [error]);

  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Algo deu errado!</h1>
            <p className="text-gray-600 mb-4">{error.message}</p>
            <button
              onClick={reset}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
```

2. Route-specific Error Boundaries:
   - app/concursos/error.tsx
   - app/receitas/error.tsx
   - app/financas/error.tsx
   - app/saude/error.tsx

3. Loading States (app/loading.tsx e route-specific):
```typescript
export default function Loading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>
  );
}
```

4. Not Found Page (app/not-found.tsx):
```typescript
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p>Página não encontrada</p>
        <Link href="/" className="text-blue-500 underline mt-4 block">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
```

OUTPUT ESPERADO:
- Error boundary em cada rota principal
- Loading states funcionais
- 404 page customizada
- Erros não quebram mais a aplicação
```

---

## 🟠 SPRINT 2 - PERFORMANCE (Semana 3-4)

### 🛠️ PROMPT 2.1 - RESOLVER N+1 QUERIES [2-3 dias]
```
CONTEXTO: Loops com queries aninhadas causando O(n³) complexity.
ARQUIVO CRÍTICO: hooks/use-concursos.ts (linhas 687-740 e 1004-1032)

TAREFA - Refatorar para batch operations:

1. PROBLEMA N+1 em adicionarConcurso:
```typescript
// ❌ ATUAL - N queries
for (const disciplina of concurso.disciplinas) {
  const { data } = await supabase.from("competition_subjects").insert(...)
  for (const topico of disciplina.topicos) {
    await supabase.from("competition_topics").insert(...)
  }
}

// ✅ REFATORAR PARA:
const adicionarConcurso = async (concurso: Concurso) => {
  // 1. Criar concurso
  const { data: concursoData } = await supabase
    .from("competitions")
    .insert({...})
    .select("id")
    .single();

  // 2. Batch insert disciplinas
  const disciplinasToInsert = concurso.disciplinas.map(d => ({
    competition_id: concursoData.id,
    name: d.name,
    progress: 0
  }));

  const { data: disciplinasData } = await supabase
    .from("competition_subjects")
    .insert(disciplinasToInsert)
    .select("id, name");

  // 3. Batch insert tópicos
  const topicosToInsert = [];
  concurso.disciplinas.forEach((disciplina, index) => {
    const disciplinaId = disciplinasData[index].id;
    disciplina.topicos?.forEach(topico => {
      topicosToInsert.push({
        subject_id: disciplinaId,
        name: topico,
        completed: false
      });
    });
  });

  if (topicosToInsert.length > 0) {
    await supabase
      .from("competition_topics")
      .insert(topicosToInsert);
  }
};
```

2. PROBLEMA O(n³) no cálculo de progresso:
```typescript
// Criar SQL function no Supabase:
CREATE OR REPLACE FUNCTION calculate_competition_progress(
  competition_id UUID,
  user_id UUID
) RETURNS INTEGER AS $$
DECLARE
  total_topics INTEGER;
  completed_topics INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_topics
  FROM competition_topics ct
  JOIN competition_subjects cs ON ct.subject_id = cs.id
  WHERE cs.competition_id = $1;
  
  SELECT COUNT(DISTINCT ct.id) INTO completed_topics
  FROM competition_topics ct
  JOIN competition_subjects cs ON ct.subject_id = cs.id
  JOIN study_sessions ss ON ss.competition_id = cs.competition_id
    AND ss.topic = ct.name
    AND ss.completed = true
    AND ss.user_id = $2
  WHERE cs.competition_id = $1;
  
  RETURN CASE 
    WHEN total_topics = 0 THEN 0
    ELSE ROUND((completed_topics::FLOAT / total_topics) * 100)
  END;
END;
$$ LANGUAGE plpgsql;

// No código TypeScript:
const progress = await supabase.rpc('calculate_competition_progress', {
  competition_id: concursoId,
  user_id: user.id
});
```

OUTPUT ESPERADO:
- De N*2 queries para 3 queries fixas
- De O(n³) para O(1) no cálculo
- Tempo de resposta <100ms
```

### 🛠️ PROMPT 2.2 - CRIAR ÍNDICES CRÍTICOS [1 dia]
```
CONTEXTO: 15+ campos frequentemente filtrados sem índices.
IMPACTO: Queries 300-800% mais lentas que necessário.

TAREFA - Criar script de índices:

Gere arquivo: supabase/migrations/002_create_indexes.sql

```sql
-- PRIORIDADE 1: Índices mais críticos
CREATE INDEX CONCURRENTLY idx_competitions_user_created 
ON competitions (user_id, created_at DESC);

CREATE INDEX CONCURRENTLY idx_study_sessions_user_comp 
ON study_sessions (user_id, competition_id, completed);

CREATE INDEX CONCURRENTLY idx_despesas_user_created 
ON despesas (user_id, created_at DESC);

CREATE INDEX CONCURRENTLY idx_receitas_user_created 
ON receitas (user_id, created_at DESC);

-- PRIORIDADE 2: Índices de relacionamento
CREATE INDEX CONCURRENTLY idx_competition_subjects_competition 
ON competition_subjects (competition_id);

CREATE INDEX CONCURRENTLY idx_competition_topics_subject 
ON competition_topics (subject_id, completed);

-- PRIORIDADE 3: Índices temporais (BRIN para economia)
CREATE INDEX CONCURRENTLY idx_competitions_created_brin 
ON competitions USING BRIN (created_at);

CREATE INDEX CONCURRENTLY idx_despesas_created_brin 
ON despesas USING BRIN (created_at);

-- PRIORIDADE 4: Índices para campos JSON
CREATE INDEX CONCURRENTLY idx_questions_options_gin 
ON competition_questions USING GIN (options);

-- PRIORIDADE 5: Índices parciais para queries específicas
CREATE INDEX CONCURRENTLY idx_receitas_favorites 
ON receitas (user_id, created_at DESC) 
WHERE is_favorite = true;

CREATE INDEX CONCURRENTLY idx_study_completed 
ON study_sessions (user_id, competition_id) 
WHERE completed = true;
```

OUTPUT ESPERADO:
- 20+ índices criados
- Query time de 500ms para <50ms
- EXPLAIN ANALYZE mostrando uso de índices
```

### 🛠️ PROMPT 2.3 - IMPLEMENTAR PPR E CACHE [3 dias]
```
CONTEXTO: PPR não configurado, cache apenas 5% cobertura.

TAREFA PARTE A - Habilitar PPR:

1. Atualizar next.config.mjs:
```javascript
const nextConfig = {
  experimental: {
    ppr: true,
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
  images: {
    unoptimized: false, // Habilitar otimização
    formats: ['image/webp', 'image/avif'],
  }
}
```

2. Implementar PPR em páginas estáticas:
```typescript
// app/perfil/ajuda/page.tsx
export const experimental_ppr = true;

export default async function HelpPage() {
  return (
    <>
      {/* Shell estático renderizado no build */}
      <StaticHeader />
      <StaticFAQ />
      
      {/* Conteúdo dinâmico streamed */}
      <Suspense fallback={<LoadingSkeleton />}>
        <DynamicUserSection />
      </Suspense>
    </>
  );
}
```

TAREFA PARTE B - Padronizar Cache:

1. Criar hook de cache reutilizável:
```typescript
// lib/cache-hooks.ts
import { cacheManager } from '@/lib/cache-manager';

export function createCachedHook<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = 5 * 60 * 1000 // 5 min default
) {
  return function useCachedData() {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
      const loadData = async () => {
        // Check cache first
        const cached = cacheManager.get(key);
        if (cached && Date.now() - cached.timestamp < ttl) {
          setData(cached.data);
          setLoading(false);
          return;
        }
        
        // Fetch fresh data
        try {
          const fresh = await fetcher();
          cacheManager.set(key, fresh);
          setData(fresh);
        } catch (error) {
          console.error(`Cache fetch error for ${key}:`, error);
        } finally {
          setLoading(false);
        }
      };
      
      loadData();
    }, []);
    
    return { data, loading, refetch: loadData };
  };
}
```

2. Aplicar em todos os hooks:
```typescript
// hooks/use-receitas.ts
export const useReceitas = createCachedHook(
  'receitas',
  async () => {
    const { data } = await supabase
      .from('receitas')
      .select('*')
      .order('created_at', { ascending: false });
    return data;
  },
  10 * 60 * 1000 // 10 minutos
);
```

OUTPUT ESPERADO:
- PPR habilitado e funcionando
- Cache cobertura de 5% para 90%+
- FCP melhorado em 60%+
```

### 🛠️ PROMPT 2.4 - IMPLEMENTAR PAGINAÇÃO [2 dias]
```
CONTEXTO: Queries carregando 5000+ registros sem limit.
CRÍTICO: use-financas.ts carrega todas despesas.

TAREFA - Implementar cursor pagination:

1. Hook de paginação genérico:
```typescript
// hooks/use-paginated-query.ts
export function usePaginatedQuery<T>({
  table,
  orderBy = 'created_at',
  pageSize = 50,
  filters = {}
}) {
  const [items, setItems] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  
  const loadMore = async () => {
    if (loading || !hasMore) return;
    
    setLoading(true);
    try {
      let query = supabase
        .from(table)
        .select('*')
        .order(orderBy, { ascending: false })
        .limit(pageSize);
      
      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
      
      // Apply cursor
      if (cursor) {
        query = query.lt(orderBy, cursor);
      }
      
      const { data, error } = await query;
      
      if (data) {
        setItems(prev => cursor ? [...prev, ...data] : data);
        setHasMore(data.length === pageSize);
        
        if (data.length > 0) {
          setCursor(data[data.length - 1][orderBy]);
        }
      }
    } finally {
      setLoading(false);
    }
  };
  
  return {
    items,
    hasMore,
    loading,
    loadMore,
    reset: () => {
      setItems([]);
      setCursor(null);
      setHasMore(true);
    }
  };
}
```

2. Aplicar em hooks críticos:
```typescript
// hooks/use-financas.ts
export function useDespesas() {
  const { user } = useAuth();
  
  const {
    items: despesas,
    hasMore,
    loading,
    loadMore
  } = usePaginatedQuery<Despesa>({
    table: 'despesas',
    orderBy: 'created_at',
    pageSize: 50,
    filters: { user_id: user?.id }
  });
  
  // Auto-load on mount
  useEffect(() => {
    loadMore();
  }, []);
  
  return { despesas, hasMore, loading, loadMore };
}
```

3. Componente com infinite scroll:
```typescript
// components/despesas-list.tsx
export function DespesasList() {
  const { despesas, hasMore, loading, loadMore } = useDespesas();
  const observerRef = useRef<IntersectionObserver>();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (loading) return;
    
    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );
    
    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }
    
    return () => observerRef.current?.disconnect();
  }, [loading, hasMore]);
  
  return (
    <div>
      {despesas.map(despesa => (
        <DespesaCard key={despesa.id} despesa={despesa} />
      ))}
      
      {hasMore && (
        <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
          {loading ? <Spinner /> : 'Carregar mais...'}
        </div>
      )}
    </div>
  );
}
```

OUTPUT ESPERADO:
- Máximo 50 registros por vez
- Infinite scroll funcionando
- Redução de 90% no data transfer inicial
- Tempo de carregamento inicial <200ms
```

---

## 🟡 SPRINT 3 - MONITORING & POLISH (Semana 5-6)

### 🛠️ PROMPT 3.1 - WEB VITALS TRACKING [1 dia]
```
CONTEXTO: Zero monitoramento de performance.
NECESSÁRIO: Tracking de LCP, INP, CLS, TTFB.

TAREFA - Implementar Web Vitals completo:

1. Instalar dependências:
```bash
npm install web-vitals @vercel/analytics
```

2. Criar lib/web-vitals.ts:
```typescript
import { getCLS, getFID, getFCP, getLCP, getTTFB, getINP } from 'web-vitals';

interface MetricData {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
}

function sendToAnalytics(metric: MetricData) {
  // Google Analytics
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.rating,
      value: Math.round(metric.value),
      metric_delta: metric.delta,
      non_interaction: true,
    });
  }
  
  // Custom backend
  fetch('/api/metrics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      metric: metric.name,
      value: metric.value,
      rating: metric.rating,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    }),
  }).catch(console.error);
}

export function reportWebVitals() {
  getCLS(sendToAnalytics);
  getFID(sendToAnalytics);
  getFCP(sendToAnalytics);
  getLCP(sendToAnalytics);
  getTTFB(sendToAnalytics);
  getINP(sendToAnalytics);
}
```

3. Integrar no app/layout.tsx:
```typescript
'use client';

import { useEffect } from 'react';
import { reportWebVitals } from '@/lib/web-vitals';
import { Analytics } from '@vercel/analytics/react';

function WebVitalsReporter() {
  useEffect(() => {
    reportWebVitals();
  }, []);
  return null;
}

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <WebVitalsReporter />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

4. API endpoint para métricas:
```typescript
// app/api/metrics/route.ts
export async function POST(request: Request) {
  const data = await request.json();
  
  // Log para desenvolvimento
  console.log('Web Vital:', data);
  
  // TODO: Enviar para serviço de monitoramento
  // await sendToMonitoringService(data);
  
  return Response.json({ success: true });
}
```

OUTPUT ESPERADO:
- Todas as Core Web Vitals sendo tracked
- Dashboard de métricas em tempo real
- Alertas para degradação de performance
```

### 🛠️ PROMPT 3.2 - FIX MEMORY LEAKS [1 dia]
```
CONTEXTO: 3 timer components com memory leaks.
ARQUIVOS: use-pomodoro.ts, timer-atividade-lazer.tsx, countdown-timer.tsx

TAREFA - Corrigir memory leaks:

1. Fix useCallback dependencies:
```typescript
// hooks/use-pomodoro.ts
// ❌ ANTES - sem dependencies
const handleTimerComplete = useCallback(() => {
  // timer logic
}, []); // Missing dependencies!

// ✅ DEPOIS - com dependencies corretas
const handleTimerComplete = useCallback(() => {
  // timer logic
}, [state, cyclesCompleted, onComplete]); // All dependencies

// ✅ useEffect com cleanup apropriado
useEffect(() => {
  let intervalId: NodeJS.Timeout;
  
  if (isRunning && timeRemaining > 0) {
    intervalId = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleTimerComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }
  
  // CRITICAL: Cleanup function
  return () => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  };
}, [isRunning, timeRemaining, handleTimerComplete]);
```

2. Fix WebSocket/Realtime cleanup:
```typescript
// components/realtime-component.tsx
useEffect(() => {
  const channel = supabase
    .channel('room')
    .on('broadcast', { event: 'message' }, (payload) => {
      handleMessage(payload);
    })
    .subscribe();
  
  // ✅ CRITICAL: Cleanup subscription
  return () => {
    supabase.removeChannel(channel);
  };
}, []); // dependencies based on usage
```

3. Fix event listeners:
```typescript
useEffect(() => {
  const handleResize = () => {
    // resize logic
  };
  
  window.addEventListener('resize', handleResize);
  
  // ✅ Cleanup listener
  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, []);
```

OUTPUT ESPERADO:
- Zero memory leaks detectados
- Performance estável em sessões longas
- Heap snapshots mostrando GC apropriado
```

### 🛠️ PROMPT 3.3 - SECURITY HEADERS COMPLETOS [4 horas]
```
CONTEXTO: Apenas 2/7 security headers implementados.
NECESSÁRIO: CSP, HSTS, X-Frame-Options, etc.

TAREFA - Completar security headers:

1. Atualizar next.config.mjs:
```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)'
          },
          {
            key: 'Content-Security-Policy',
            value: `
              default-src 'self';
              script-src 'self' 'unsafe-eval' 'unsafe-inline' *.googleapis.com *.gstatic.com *.google-analytics.com;
              style-src 'self' 'unsafe-inline' *.googleapis.com;
              img-src 'self' blob: data: *.supabase.co;
              font-src 'self' *.gstatic.com;
              connect-src 'self' *.supabase.co *.google-analytics.com;
              media-src 'self';
              object-src 'none';
              frame-src 'self';
              frame-ancestors 'self';
              base-uri 'self';
              form-action 'self';
              manifest-src 'self';
              upgrade-insecure-requests;
            `.replace(/\s{2,}/g, ' ').trim()
          }
        ]
      }
    ];
  }
};
```

2. Middleware para headers adicionais:
```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Security headers adicionais
  response.headers.set('X-Robots-Tag', 'index, follow');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  
  // Remove headers sensíveis
  response.headers.delete('X-Powered-By');
  
  return response;
}
```

OUTPUT ESPERADO:
- Score A+ em securityheaders.com
- Todos os 7 headers principais implementados
- CSP configurado e funcional
- Proteção contra XSS, clickjacking, etc.
```

### 🛠️ PROMPT 3.4 - PRODUCTION OPTIMIZATION FINAL [2 dias]
```
CONTEXTO: Preparação final para produção.
OBJETIVO: Score 90+ em todas as métricas.

TAREFA - Otimizações finais:

1. Bundle optimization:
```javascript
// next.config.mjs
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = {
  // ... outras configs
  swcMinify: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  experimental: {
    optimizeCss: true,
  },
};

module.exports = withBundleAnalyzer(nextConfig);
```

2. Image optimization final:
```typescript
// Converter TODAS as imagens:
// ❌ <img src="/logo.png" />
// ✅ <Image src="/logo.png" width={100} height={100} alt="Logo" />

// Configurar blur placeholders:
import { getPlaiceholder } from 'plaiceholder';

export async function getStaticProps() {
  const { base64 } = await getPlaiceholder('/hero-image.jpg');
  return {
    props: { blurDataURL: base64 }
  };
}
```

3. Font optimization:
```typescript
// app/layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial'],
});
```

4. Script optimization:
```typescript
// Use next/script para third-party
import Script from 'next/script';

<Script
  src="https://www.googletagmanager.com/gtag/js"
  strategy="afterInteractive"
/>
```

OUTPUT ESPERADO:
- Lighthouse score 90+
- Bundle size <500KB initial
- All images optimized
- Fonts loaded efficiently
```

---

## 📊 VALIDAÇÃO FINAL

### 🛠️ PROMPT FINAL - AUDITORIA COMPLETA
```
CONTEXTO: Todas as refatorações implementadas.
OBJETIVO: Validar melhorias e gerar relatório final.

TAREFA - Execute auditoria completa:

1. Performance Metrics:
   - Run Lighthouse CI
   - Measure Core Web Vitals
   - Check bundle sizes
   - Test query performance

2. Security Audit:
   - Verify RLS on all tables
   - Test data isolation
   - Check security headers
   - Scan for vulnerabilities

3. Code Quality:
   - ESLint/Prettier check
   - TypeScript strict mode
   - No console.logs in production
   - No commented code

4. Production Readiness:
   - Build successfully
   - All tests passing
   - Error boundaries working
   - Monitoring active

CHECKLIST FINAL:
[ ] Build Success Rate: 100%
[ ] Server Components: >80%
[ ] RLS Coverage: 100%
[ ] Query Time: <100ms avg
[ ] LCP: <2.5s
[ ] Security Score: A+
[ ] Zero Memory Leaks
[ ] Web Vitals Tracking: Active
[ ] Error Boundaries: All routes
[ ] Bundle Size: <500KB

OUTPUT ESPERADO:
- Score geral: 85+/100
- Todos os riscos críticos resolvidos
- Aplicação production-ready
- Relatório de conformidade completo
```

---

## 🎯 ORDEM DE EXECUÇÃO RECOMENDADA

1. **URGENTE (Hoje)**:
   - Prompt 1.1 - Fix Build (2h)

2. **Semana 1**:
   - Prompt 1.2 - RLS Implementation
   - Prompt 1.3 - Server Components (parcial)
   - Prompt 1.4 - Error Boundaries

3. **Semana 2**:
   - Prompt 1.3 - Server Components (completar)
   - Prompt 2.1 - N+1 Queries
   - Prompt 2.2 - Database Indexes

4. **Semana 3**:
   - Prompt 2.3 - PPR & Cache
   - Prompt 2.4 - Pagination
   - Prompt 3.1 - Web Vitals

5. **Semana 4**:
   - Prompt 3.2 - Memory Leaks
   - Prompt 3.3 - Security Headers
   - Prompt 3.4 - Final Optimization
   - Prompt Final - Validation

---

*Use estes prompts sequencialmente para garantir uma refatoração sistemática e completa do projeto StayFocus.*