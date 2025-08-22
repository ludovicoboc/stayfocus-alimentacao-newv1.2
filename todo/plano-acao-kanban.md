# 🚀 PLANO DE AÇÃO COMPLETO - KANBAN BOARD
## StayFocus Alimentação - 3 Sprints Prioritizados

*Gerado em: 22/08/2025*  
*Baseado na análise técnica completa das fases 1-7*

---

## 📊 OVERVIEW DOS SPRINTS

```
┌─────────────────────────────────────────────────────────────────┐
│                        SPRINT TIMELINE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SPRINT 1 │████████████░░░░░░░░░░░░  Week 1-2  │ CRÍTICO        │
│           │Server Components + RLS  │ 15 Tasks │ 🔴 HIGH RISK   │
│                                                                 │
│  SPRINT 2 │░░░░░░░░░░░░████████████  Week 3-4  │ PERFORMANCE    │
│           │Database + PPR + Cache   │ 12 Tasks │ 🟠 MED RISK    │
│                                                                 │
│  SPRINT 3 │░░░░░░░░░░░░░░░░░░░░████  Week 5-6  │ MONITORING     │
│           │Observability + Cleanup  │ 10 Tasks │ 🟡 LOW RISK    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔴 SPRINT 1 (SEMANA 1-2) - CRÍTICO
*Fundamentos essenciais para estabilidade e segurança*

### 📋 KANBAN BOARD - SPRINT 1

| 🔴 TODO | 🟡 IN PROGRESS | ✅ DONE |
|---------|----------------|---------|
| **SERVER COMPONENTS MIGRATION** | | |
| `SC-001` Convert Dashboard (`app/page.tsx`) | | |
| `SC-002` Convert Auth pages | | |
| `SC-003` Convert Help page (90% static) | | |
| `SC-004` Convert Autoconhecimento (80% static) | | |
| `SC-005` Convert Estudos page | | |
| `SC-006` Convert Concursos listing | | |
| `SC-007` Convert Receitas listing | | |
| `SC-008` Convert Financas dashboard | | |
| `SC-009` Convert Lazer activities | | |
| `SC-010` Convert Saude tracking | | |
| | | |
| **RLS IMPLEMENTATION** | | |
| `RLS-001` Enable RLS on competitions table | | |
| `RLS-002` Enable RLS on competition_subjects | | |
| `RLS-003` Enable RLS on competition_topics | | |
| `RLS-004` Enable RLS on study_sessions | | |
| `RLS-005` Enable RLS on receitas table | | |
| `RLS-006` Enable RLS on despesas table | | |
| `RLS-007` Enable RLS on medicamentos table | | |
| `RLS-008` Enable RLS on registros_humor | | |
| `RLS-009` Enable RLS on daily_activities | | |
| `RLS-010` Enable RLS on focus_sessions | | |
| `RLS-011` Enable RLS on atividades_lazer | | |
| `RLS-012` Enable RLS on self_knowledge_notes | | |
| `RLS-013` Enable RLS on sleep_records | | |
| `RLS-014` Remove 72 manual filters | | |
| `RLS-015` Security testing & validation | | |

---

### 📝 SPRINT 1 - DETAILED TASKS

#### **🔧 SERVER COMPONENTS MIGRATION (Owner: Senior Dev)**

**`SC-001` Convert Dashboard (`app/page.tsx`)**
- **Deadline**: Day 2
- **Effort**: 4h
- **Description**: Convert main dashboard to Server Component with static shell + dynamic widgets
- **Acceptance Criteria**:
  - [ ] Static layout renders server-side
  - [ ] Dynamic data fetched with Suspense boundaries
  - [ ] Error boundaries implemented
  - [ ] Loading states optimized

```typescript
// Implementation Preview:
export default async function Dashboard() {
  return (
    <div>
      <StaticDashboardLayout />
      <Suspense fallback={<DashboardSkeleton />}>
        <DynamicDashboardWidgets />
      </Suspense>
    </div>
  )
}
```

**`SC-002-003` Convert Auth + Help Pages**
- **Deadline**: Day 3
- **Effort**: 3h each
- **Priority**: Help page first (90% static content)

**`SC-004-010` Convert Application Pages**
- **Deadline**: Days 4-8
- **Effort**: 2-4h each
- **Order**: Autoconhecimento → Estudos → Concursos → Receitas → Financas → Lazer → Saude

#### **🔒 RLS IMPLEMENTATION (Owner: DevOps + Senior Dev)**

**`RLS-001-013` Enable RLS on Tables**
- **Deadline**: Days 5-10
- **Effort**: 30min each table
- **Pattern**:
```sql
-- For each table:
ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access own data" ON [table_name]
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own data" ON [table_name]
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

**`RLS-014` Remove Manual Filters**
- **Deadline**: Day 11
- **Effort**: 6h
- **Files to Update**: 15+ hook files
- **Remove Pattern**: `.eq("user_id", user.id)` calls

**`RLS-015` Security Testing**
- **Deadline**: Day 12
- **Effort**: 4h
- **Tests**: Verify data isolation between users

---

## 🟠 SPRINT 2 (SEMANA 3-4) - PERFORMANCE
*Otimização de queries, cache e rendering*

### 📋 KANBAN BOARD - SPRINT 2

| 🔴 TODO | 🟡 IN PROGRESS | ✅ DONE |
|---------|----------------|---------|
| **DATABASE OPTIMIZATION** | | |
| `DB-001` Create critical indexes | | |
| `DB-002` Fix N+1 in use-concursos.ts | | |
| `DB-003` Fix N+1 in use-financas.ts | | |
| `DB-004` Create SQL functions for complex queries | | |
| `DB-005` Implement cursor pagination | | |
| | | |
| **PPR & CACHING** | | |
| `PPR-001` Enable experimental_ppr in next.config | | |
| `PPR-002` Implement 'use cache' directive | | |
| `PPR-003` Server-side cache for static data | | |
| `PPR-004` Client cache standardization | | |
| `PPR-005` Cache invalidation strategies | | |
| | | |
| **IMAGE OPTIMIZATION** | | |
| `IMG-001` Enable next/image optimization | | |
| `IMG-002` Convert all img tags to next/image | | |

---

### 📝 SPRINT 2 - DETAILED TASKS

#### **🗄️ DATABASE OPTIMIZATION (Owner: Backend Dev)**

**`DB-001` Create Critical Indexes**
- **Deadline**: Day 15
- **Effort**: 2h
- **Indexes Needed**:
```sql
-- High-priority indexes
CREATE INDEX idx_competitions_user_created ON competitions(user_id, created_at);
CREATE INDEX idx_study_sessions_user_competition ON study_sessions(user_id, competition_id);
CREATE INDEX idx_despesas_user_date ON despesas(user_id, created_at);
CREATE INDEX idx_receitas_user_favorite ON receitas(user_id, is_favorite);
-- + 16 more critical indexes
```

**`DB-002` Fix N+1 in use-concursos.ts**
- **Deadline**: Day 16
- **Effort**: 6h
- **Solution**: Batch inserts + SQL function for progress calculation
```typescript
// Replace O(n³) loops with:
const { data } = await supabase.rpc('calculate_competition_progress', {
  competition_id: concursoId,
  user_id: user.id
});
```

**`DB-003-004` Additional N+1 Fixes + SQL Functions**
- **Deadline**: Days 17-18
- **Effort**: 4h each

**`DB-005` Implement Cursor Pagination**
- **Deadline**: Day 19
- **Priority**: Financial data (5000+ records)
- **Pattern**:
```typescript
const loadMore = async () => {
  const { data } = await supabase
    .from("despesas")
    .select("*")
    .lt("created_at", cursor)
    .limit(50);
};
```

#### **⚡ PPR & CACHING (Owner: Frontend Lead)**

**`PPR-001` Enable PPR**
- **Deadline**: Day 20
- **Effort**: 1h
```javascript
// next.config.mjs
const nextConfig = {
  experimental: {
    ppr: true,
    pprDebug: process.env.NODE_ENV === 'development',
  },
}
```

**`PPR-002-003` Cache Implementation**
- **Deadline**: Days 21-22
- **Effort**: 4h each
- **'use cache' for static functions + server-side caching**

**`PPR-004-005` Client Cache**
- **Deadline**: Days 23-24
- **Standardize cache across all hooks + invalidation**

#### **🖼️ IMAGE OPTIMIZATION (Owner: Frontend Dev)**

**`IMG-001-002` Image Optimization**
- **Deadline**: Days 25-26
- **Enable optimization + convert 20+ image usages**

---

## 🟡 SPRINT 3 (SEMANA 5-6) - MONITORING
*Observabilidade e cleanup final*

### 📋 KANBAN BOARD - SPRINT 3

| 🔴 TODO | 🟡 IN PROGRESS | ✅ DONE |
|---------|----------------|---------|
| **OBSERVABILITY** | | |
| `OBS-001` Web Vitals tracking setup | | |
| `OBS-002` Performance dashboard | | |
| `OBS-003` Error boundaries complete | | |
| `OBS-004` Analytics integration | | |
| | | |
| **REAL-TIME CLEANUP** | | |
| `RT-001` Fix timer memory leaks | | |
| `RT-002` WebSocket reconnection logic | | |
| `RT-003` Presence tracking (optional) | | |
| | | |
| **PRODUCTION READINESS** | | |
| `PROD-001` CI/CD pipeline setup | | |
| `PROD-002` Environment configuration | | |
| `PROD-003` Security headers complete | | |

---

### 📝 SPRINT 3 - DETAILED TASKS

#### **📊 OBSERVABILITY (Owner: DevOps + Frontend)**

**`OBS-001` Web Vitals Tracking**
- **Deadline**: Day 29
- **Effort**: 4h
- **Implementation**:
```typescript
// lib/web-vitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

export function useReportWebVitals() {
  const reportMetric = (metric: any) => {
    // Send to analytics
    gtag('event', metric.name, {
      event_category: 'Web Vitals',
      value: Math.round(metric.value),
    });
  };
  
  getCLS(reportMetric);
  getLCP(reportMetric);
  // ... other vitals
}
```

**`OBS-002-004` Dashboard + Analytics**
- **Deadline**: Days 30-32
- **Real-time performance dashboard + Google Analytics integration**

#### **⚡ REAL-TIME CLEANUP (Owner: Frontend Lead)**

**`RT-001` Fix Memory Leaks**
- **Deadline**: Day 33
- **Effort**: 2h
- **Fix 3 timer components with missing dependencies**

**`RT-002-003` WebSocket Improvements**
- **Deadline**: Days 34-35
- **Reconnection + presence (if needed)**

#### **🚀 PRODUCTION READINESS (Owner: DevOps)**

**`PROD-001-003` Production Setup**
- **Deadline**: Days 36-38
- **CI/CD + environment + security headers**

---

## 📊 SUCCESS METRICS TRACKING

### 🎯 **KEY METRICS DASHBOARD**

```
┌─────────────────────────────────────────────────────────────────┐
│                      SUCCESS METRICS                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🎯 TARGET METRICS (After 6 weeks):                           │
│                                                                 │
│  LCP (Largest Contentful Paint)                                │
│  Current: ~3.5s  ██████████░░░░░░░░░░                         │
│  Target:  <2.5s  ████████████████░░░░  Goal: 29% improvement   │
│                                                                 │
│  Server Components Adoption                                     │
│  Current: 0%     ░░░░░░░░░░░░░░░░░░░░                         │
│  Target:  >80%   ████████████████░░░░  Goal: 10 pages         │
│                                                                 │
│  RLS Security Coverage                                          │
│  Current: 0/15   ░░░░░░░░░░░░░░░░░░░░                         │
│  Target:  15/15  ████████████████████  Goal: 100% coverage    │
│                                                                 │
│  Query Performance                                              │
│  Current: 500ms+ ██████████░░░░░░░░░░                         │
│  Target:  <100ms ████░░░░░░░░░░░░░░░░  Goal: 80% improvement   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 📈 **SPRINT COMPLETION TRACKING**

| Sprint | Tasks | Completed | Progress | Deadline | Status |
|--------|-------|-----------|----------|----------|--------|
| **Sprint 1** | 25 | 0/25 | █░░░░░░░░░ 0% | Week 2 | 🔴 Not Started |
| **Sprint 2** | 12 | 0/12 | █░░░░░░░░░ 0% | Week 4 | ⏸️ Blocked |
| **Sprint 3** | 10 | 0/10 | █░░░░░░░░░ 0% | Week 6 | ⏸️ Blocked |

---

## 👥 TEAM ASSIGNMENTS & RESPONSIBILITIES

### 🔧 **ROLE DEFINITIONS**

| Role | Responsibility | Sprint 1 Tasks | Sprint 2 Tasks | Sprint 3 Tasks |
|------|---------------|----------------|----------------|----------------|
| **Senior Dev** | Architecture + Server Components | SC-001 to SC-010 | PPR-002, PPR-003 | OBS-003, RT-001 |
| **Backend Dev** | Database + RLS | RLS-001 to RLS-015 | DB-001 to DB-005 | PROD-002 |
| **Frontend Lead** | Client-side + PPR | SC-006 to SC-010 | PPR-001, PPR-004, PPR-005 | RT-001 to RT-003 |
| **Frontend Dev** | Components + Images | SC-003, SC-007 | IMG-001, IMG-002 | OBS-002 |
| **DevOps** | Infrastructure + CI/CD | RLS-015 | DB-001 | OBS-001, PROD-001, PROD-003 |

### 📅 **DAILY STANDUP SCHEDULE**

```
┌─────────────────────────────────────────────────────────────────┐
│                    DAILY STANDUP AGENDA                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🕘 9:00 AM - Daily Standup (15 min)                          │
│  ├─ Yesterday: What was completed                               │
│  ├─ Today: What will be worked on                              │
│  ├─ Blockers: Any impediments                                  │
│  └─ Sprint Goal: Progress toward sprint objectives             │
│                                                                 │
│  📊 Progress Tracking:                                         │
│  ├─ Sprint burndown chart                                      │
│  ├─ Task completion rate                                       │
│  ├─ Quality metrics (build success, test coverage)            │
│  └─ Performance benchmarks                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚨 RISK MITIGATION & CONTINGENCIES

### ⚠️ **HIGH-RISK SCENARIOS**

| Risk | Probability | Impact | Mitigation Strategy | Contingency Plan |
|------|------------|---------|-------------------|------------------|
| **RLS breaks existing functionality** | Medium | High | Incremental rollout + testing | Rollback script + manual filters |
| **Server Components migration fails** | Low | High | Start with static pages first | Hybrid approach (some remain CSR) |
| **Database performance degrades** | Medium | Medium | Index monitoring + query analysis | Vertical scaling + query optimization |
| **Team availability issues** | High | Medium | Cross-training + documentation | Task redistribution + timeline adjustment |

### 🛡️ **ROLLBACK PROCEDURES**

```typescript
// Emergency rollback for RLS
// 1. Disable RLS on all tables
const rollbackRLS = async () => {
  const tables = ['competitions', 'receitas', 'despesas', /* ... */];
  for (const table of tables) {
    await supabase.rpc('disable_rls', { table_name: table });
  }
};

// 2. Re-enable manual filters
const restoreManualFilters = async () => {
  // Restore .eq("user_id", user.id) in all hooks
  // Use git checkout to specific commit before RLS
};
```

---

## 📋 FINAL CHECKLIST & SIGN-OFF

### ✅ **SPRINT COMPLETION CRITERIA**

#### **Sprint 1 - Done Definition:**
- [ ] All 10 pages converted to Server Components
- [ ] All 15 tables have RLS enabled
- [ ] 72 manual filters removed
- [ ] Security testing passed
- [ ] Build success rate > 95%
- [ ] No critical security vulnerabilities

#### **Sprint 2 - Done Definition:**
- [ ] 20 critical database indexes created
- [ ] 3 N+1 query patterns resolved
- [ ] Cursor pagination implemented
- [ ] PPR enabled and functional
- [ ] Cache coverage > 80%
- [ ] Query response time < 200ms average

#### **Sprint 3 - Done Definition:**
- [ ] Web Vitals tracking active
- [ ] Performance dashboard live
- [ ] Memory leaks fixed
- [ ] CI/CD pipeline operational
- [ ] All target metrics achieved
- [ ] Production readiness score > 90%

---

## 🎯 POST-SPRINT REVIEW & RETROSPECTIVE

### 📊 **RETROSPECTIVE TEMPLATE**

```
┌─────────────────────────────────────────────────────────────────┐
│                    SPRINT RETROSPECTIVE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🟢 WHAT WENT WELL:                                           │
│  ├─ [ ] Tasks completed on time                               │
│  ├─ [ ] Quality metrics met                                   │
│  ├─ [ ] Team collaboration effective                          │
│  └─ [ ] Blockers resolved quickly                            │
│                                                                 │
│  🔴 WHAT COULD BE IMPROVED:                                   │
│  ├─ [ ] Process inefficiencies                               │
│  ├─ [ ] Technical debt introduced                             │
│  ├─ [ ] Communication gaps                                    │
│  └─ [ ] Resource allocation issues                           │
│                                                                 │
│  💡 ACTION ITEMS FOR NEXT SPRINT:                            │
│  ├─ [ ] Process improvements                                  │
│  ├─ [ ] Tool/workflow changes                                │
│  ├─ [ ] Team training needs                                  │
│  └─ [ ] Technical recommendations                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

*🤖 Generated with Claude Code*  
*Co-Authored-By: Claude <noreply@anthropic.com>*  
*Next Review: After Sprint 1 completion*