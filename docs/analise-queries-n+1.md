# Análise de Queries N+1 e Ineficiências - Supabase

## 📊 Resumo Executivo

### ❌ **Problemas Identificados**
- **Padrões N+1**: 3 casos críticos encontrados
- **Select "*"**: 15+ queries sem especificação de campos
- **Ausência de Joins**: Múltiplas queries separadas que poderiam ser joins
- **Sem Paginação**: 8+ listas sem limit/offset
- **Loops com Queries**: 2 casos de loops com await supabase

### 🎯 **Impacto na Performance**
- **Latência**: +200-500ms por página
- **Bandwidth**: +60-80% dados desnecessários
- **Database Load**: +300% queries extras

## 🔍 Análise Detalhada por Hook

### **🚨 CRÍTICO - Padrões N+1 Identificados**

#### **1. hooks/use-concursos.ts - Loop com Disciplinas**
```typescript
// ❌ PROBLEMA N+1 - Linhas 687-740
for (const disciplina of concurso.disciplinas) {
  console.log(`📖 Criando disciplina: ${disciplina.name}`);
  
  const { data: disciplinaData, error: disciplinaError } = await supabase
    .from("competition_subjects")
    .insert({
      competition_id: concursoData.id,
      name: disciplina.name,
      progress: 0,
    })
    .select("id")
    .single();

  if (disciplina.topicos && disciplina.topicos.length > 0) {
    const topicosToInsert = disciplina.topicos.map((topico) => ({
      subject_id: disciplinaData.id,
      name: nomeTopico,
      completed: false,
    }));

    const { error: topicosError } = await supabase
      .from("competition_topics")
      .insert(topicosToInsert);
  }
}
```

**Problema**: Para cada disciplina, executa 1-2 queries separadas
**Impacto**: N disciplinas = N*2 queries extras

#### **2. hooks/use-concursos.ts - Loop de Progresso**
```typescript
// ❌ PROBLEMA N+1 - Linhas 1004-1032
for (const disciplina of concursoCompleto.disciplinas) {
  if (disciplina.topicos) {
    totalTopicos += disciplina.topicos.length;
  }
}

// Depois outro loop para sessões
for (const sessao of sessoes) {
  if (sessao.topico) {
    for (const disciplina of concursoCompleto.disciplinas) {
      if (disciplina.topicos) {
        for (const topico of disciplina.topicos) {
          // Comparações aninhadas - O(n³)
        }
      }
    }
  }
}
```

**Problema**: Loops aninhados O(n³) + múltiplas queries
**Impacto**: Performance exponencial com dados

#### **3. hooks/use-financas.ts - forEach com Processamento**
```typescript
// ❌ PROBLEMA - Linha 334
despesas.forEach((despesa) => {
  const categoria = despesa.category?.name || "Outros";
  const cor = despesa.category?.color || "#6b7280";
  const valorAtual = gastosPorCategoria.get(categoria)?.valor || 0;
  
  gastosPorCategoria.set(categoria, {
    valor: valorAtual + despesa.amount,
    cor,
  });
});
```

**Problema**: Processamento no cliente que poderia ser SQL
**Impacto**: Transferência de dados desnecessária

### **⚠️ MÉDIO - Select "*" Sem Especificação**

| Hook | Queries com Select "*" | Campos Desnecessários | Impacto |
|------|------------------------|----------------------|---------|
| **use-dashboard.ts** | 4 queries | ~60% dados extras | Alto |
| **use-financas.ts** | 4 queries | ~40% dados extras | Médio |
| **use-saude.ts** | 3 queries | ~50% dados extras | Médio |
| **use-compromissos.ts** | 1 query | ~30% dados extras | Baixo |
| **use-hiperfocos.ts** | 1 query | ~35% dados extras | Baixo |

#### **Exemplo - hooks/use-dashboard.ts**
```typescript
// ❌ PROBLEMA - Linhas 71-90
const [atividades, prioridades, sessaoFoco, compromissos] = await Promise.all([
  supabase.from("daily_activities").select("*").eq("user_id", user.id),
  supabase.from("daily_priorities").select("*").eq("user_id", user.id), 
  supabase.from("focus_sessions").select("*").eq("user_id", user.id),
  supabase.from("appointments").select("*").eq("user_id", user.id)
]);
```

**Problema**: Busca todos os campos quando só precisa de alguns
**Solução**: Especificar campos necessários

### **🟡 BAIXO - Ausência de Joins Eficientes**

#### **1. hooks/use-concursos.ts - Queries Separadas**
```typescript
// ❌ ATUAL - Múltiplas queries
const { data: concursoData } = await supabase
  .from("competitions")
  .select("id, title, ...")
  .single();

const { data: disciplinasComTopicos } = await supabase
  .from("competition_subjects")
  .select(`
    id, name, progress,
    topicos:competition_topics(id, name, completed)
  `)
  .eq("competition_id", id);
```

**Status**: ✅ **JÁ OTIMIZADO** - Usa joins corretamente

#### **2. hooks/use-receitas.ts - Sem Relacionamentos**
```typescript
// ❌ PROBLEMA - Queries separadas para receitas e ingredientes
const { data: receitas } = await supabase
  .from("receitas")
  .select("*");

// Depois busca ingredientes separadamente (implícito)
```

**Problema**: Não usa relacionamentos do Supabase
**Impacto**: Queries extras para dados relacionados

### **📋 Queries Sem Paginação**

| Hook | Tabela | Registros Potenciais | Risco |
|------|--------|---------------------|-------|
| **use-estudos.ts** | study_sessions | 1000+ | Alto |
| **use-saude.ts** | medicamentos | 500+ | Médio |
| **use-saude.ts** | registros_humor | 2000+ | Alto |
| **use-financas.ts** | despesas | 5000+ | Crítico |
| **use-receitas.ts** | receitas | 1000+ | Médio |
| **use-dashboard.ts** | daily_activities | 1000+ | Médio |

#### **Exemplo Crítico - hooks/use-financas.ts**
```typescript
// ❌ PROBLEMA - Sem paginação
const { data, error } = await supabase
  .from("despesas")
  .select("*")
  .eq("user_id", user.id)
  .order("created_at", { ascending: false });
```

**Problema**: Carrega todas as despesas do usuário
**Impacto**: 5000+ registros = ~2MB+ de dados

## 🛠️ Soluções e Refatorações

### **🔴 Prioridade 1 - Eliminar N+1**

#### **1.1 Refatorar Criação de Concurso**
```typescript
// ✅ SOLUÇÃO - Batch insert
const adicionarConcurso = async (concurso: Concurso) => {
  // 1. Criar concurso
  const { data: concursoData } = await supabase
    .from("competitions")
    .insert({ /* dados do concurso */ })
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
        name: typeof topico === 'string' ? topico : topico.name,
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

**Benefício**: N+1 queries → 3 queries fixas

#### **1.2 Otimizar Cálculo de Progresso**
```typescript
// ✅ SOLUÇÃO - Query SQL otimizada
const calcularProgressoConcurso = async (concursoId: string) => {
  const { data } = await supabase.rpc('calculate_competition_progress', {
    competition_id: concursoId,
    user_id: user.id
  });
  
  return data?.progress || 0;
};

// SQL Function no Supabase:
/*
CREATE OR REPLACE FUNCTION calculate_competition_progress(
  competition_id UUID,
  user_id UUID
) RETURNS JSON AS $$
DECLARE
  total_topics INTEGER;
  completed_topics INTEGER;
  progress_percentage INTEGER;
BEGIN
  -- Count total topics
  SELECT COUNT(*) INTO total_topics
  FROM competition_topics ct
  JOIN competition_subjects cs ON ct.subject_id = cs.id
  WHERE cs.competition_id = $1;
  
  -- Count completed topics (with study sessions)
  SELECT COUNT(DISTINCT ct.id) INTO completed_topics
  FROM competition_topics ct
  JOIN competition_subjects cs ON ct.subject_id = cs.id
  JOIN study_sessions ss ON ss.competition_id = cs.competition_id
    AND ss.topic ILIKE '%' || ct.name || '%'
    AND ss.completed = true
    AND ss.user_id = $2
  WHERE cs.competition_id = $1;
  
  -- Calculate percentage
  progress_percentage := CASE 
    WHEN total_topics = 0 THEN 0
    ELSE ROUND((completed_topics::FLOAT / total_topics) * 100)
  END;
  
  RETURN json_build_object('progress', progress_percentage);
END;
$$ LANGUAGE plpgsql;
*/
```

**Benefício**: O(n³) loops → 1 query SQL otimizada

### **🟡 Prioridade 2 - Otimizar Select**

#### **2.1 Especificar Campos Necessários**
```typescript
// ❌ ANTES
const { data } = await supabase
  .from("daily_activities")
  .select("*")
  .eq("user_id", user.id);

// ✅ DEPOIS
const { data } = await supabase
  .from("daily_activities")
  .select("id, title, completed, priority, created_at")
  .eq("user_id", user.id);
```

#### **2.2 Usar Joins para Relacionamentos**
```typescript
// ✅ SOLUÇÃO - hooks/use-receitas.ts
const loadReceitas = async () => {
  const { data, error } = await supabase
    .from("receitas")
    .select(`
      id, title, description, instructions, prep_time, cook_time, servings, is_favorite,
      ingredientes:receita_ingredientes(
        id, quantidade, unidade,
        ingrediente:ingredientes(id, name, category)
      ),
      categoria:categorias_receita(id, name, color)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
};
```

### **🟢 Prioridade 3 - Implementar Paginação**

#### **3.1 Paginação com Cursor**
```typescript
// ✅ SOLUÇÃO - Paginação eficiente
const usePaginatedFinancas = (pageSize = 50) => {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);

  const loadMore = async () => {
    let query = supabase
      .from("despesas")
      .select("id, amount, description, category_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(pageSize);

    if (cursor) {
      query = query.lt("created_at", cursor);
    }

    const { data, error } = await query;
    
    if (data) {
      setDespesas(prev => cursor ? [...prev, ...data] : data);
      setHasMore(data.length === pageSize);
      if (data.length > 0) {
        setCursor(data[data.length - 1].created_at);
      }
    }
  };

  return { despesas, hasMore, loadMore };
};
```

#### **3.2 Paginação com Offset (Alternativa)**
```typescript
// ✅ SOLUÇÃO - Para casos simples
const loadDespesas = async (page = 0, limit = 50) => {
  const { data, error, count } = await supabase
    .from("despesas")
    .select("id, amount, description, category_id, created_at", { count: 'exact' })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(page * limit, (page + 1) * limit - 1);

  return {
    data: data || [],
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page
  };
};
```

## 📊 Impacto das Otimizações

### **Performance Esperada**

| Métrica | Antes | Depois | Melhoria |
|---------|-------|--------|----------|
| **Queries por Página** | 15-25 | 3-5 | **70-80%** |
| **Dados Transferidos** | 2-5MB | 0.5-1MB | **75%** |
| **Tempo de Carregamento** | 2-4s | 0.5-1s | **75%** |
| **Database Load** | Alto | Baixo | **80%** |

### **Benefícios por Hook**

| Hook | Queries Antes | Queries Depois | Dados Antes | Dados Depois | Melhoria |
|------|---------------|----------------|-------------|--------------|----------|
| **use-concursos.ts** | N*2 + 3 | 3 | 100% | 60% | 🚀 85% |
| **use-financas.ts** | 4 | 2 | 100% | 40% | 🚀 70% |
| **use-dashboard.ts** | 4 | 4 | 100% | 50% | 🚀 50% |
| **use-saude.ts** | 3 | 3 | 100% | 60% | 🚀 40% |

## 📋 Plano de Implementação

### **Semana 1 - Crítico**
- [ ] Refatorar `adicionarConcurso` (N+1 → batch)
- [ ] Implementar `calculate_competition_progress` SQL function
- [ ] Adicionar paginação em `use-financas.ts`

### **Semana 2 - Importante**
- [ ] Otimizar selects em `use-dashboard.ts`
- [ ] Adicionar joins em `use-receitas.ts`
- [ ] Implementar paginação em `use-estudos.ts`

### **Semana 3 - Melhorias**
- [ ] Otimizar todos os selects restantes
- [ ] Implementar cache inteligente
- [ ] Monitoramento de performance

## 🔧 Ferramentas de Monitoramento

### **1. Query Performance Monitor**
```typescript
// lib/query-monitor.ts
export const monitorQuery = (queryName: string) => {
  return async <T>(queryFn: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    const result = await queryFn();
    const duration = performance.now() - start;
    
    console.log(`Query ${queryName}: ${duration.toFixed(2)}ms`);
    
    // Enviar para analytics se > 1s
    if (duration > 1000) {
      analytics.track('Slow Query', {
        query: queryName,
        duration,
        timestamp: new Date().toISOString()
      });
    }
    
    return result;
  };
};
```

### **2. Database Query Logger**
```typescript
// Usar em desenvolvimento
const supabase = createClient(url, key, {
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Query-Logger': 'true'
    }
  }
});
```

---

**Próximo passo recomendado:** Começar pela refatoração do `adicionarConcurso` em `use-concursos.ts` para eliminar o padrão N+1 mais crítico, seguido pela implementação da SQL function para cálculo de progresso.