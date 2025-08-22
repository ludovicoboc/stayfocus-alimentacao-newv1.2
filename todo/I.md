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