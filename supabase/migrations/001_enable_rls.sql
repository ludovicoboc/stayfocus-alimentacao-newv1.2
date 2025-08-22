-- Migration: Enable Row Level Security (RLS) for StayFocus Application
-- Purpose: Replace manual user_id filters with secure RLS policies
-- Date: 2025-08-22

-- ==============================================================================
-- COMPETITIONS MODULE TABLES
-- ==============================================================================

-- Enable RLS for competitions table
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;

-- Policy for user's own competition data
CREATE POLICY "competitions_users_own_data" ON competitions
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "competitions_insert_check" ON competitions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS for competition_subjects table  
ALTER TABLE competition_subjects ENABLE ROW LEVEL SECURITY;

-- Policy for subjects via competition ownership
CREATE POLICY "subjects_via_competition" ON competition_subjects
  FOR ALL USING (EXISTS (
    SELECT 1 FROM competitions 
    WHERE competitions.id = competition_subjects.competition_id 
    AND competitions.user_id = auth.uid()
  ));

-- Policy for INSERT with competition ownership check
CREATE POLICY "subjects_insert_check" ON competition_subjects
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM competitions 
    WHERE competitions.id = competition_subjects.competition_id 
    AND competitions.user_id = auth.uid()
  ));

-- Enable RLS for competition_topics table
ALTER TABLE competition_topics ENABLE ROW LEVEL SECURITY;

-- Policy for topics via subject->competition ownership
CREATE POLICY "topics_via_subject_competition" ON competition_topics
  FOR ALL USING (EXISTS (
    SELECT 1 FROM competition_subjects cs
    JOIN competitions c ON c.id = cs.competition_id
    WHERE cs.id = competition_topics.subject_id 
    AND c.user_id = auth.uid()
  ));

-- Policy for INSERT with ownership check
CREATE POLICY "topics_insert_check" ON competition_topics
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM competition_subjects cs
    JOIN competitions c ON c.id = cs.competition_id
    WHERE cs.id = competition_topics.subject_id 
    AND c.user_id = auth.uid()
  ));

-- Enable RLS for competition_questions table
ALTER TABLE competition_questions ENABLE ROW LEVEL SECURITY;

-- Policy for questions via competition ownership
CREATE POLICY "questions_via_competition" ON competition_questions
  FOR ALL USING (EXISTS (
    SELECT 1 FROM competitions 
    WHERE competitions.id = competition_questions.competition_id 
    AND competitions.user_id = auth.uid()
  ));

-- Policy for INSERT with competition ownership check
CREATE POLICY "questions_insert_check" ON competition_questions
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM competitions 
    WHERE competitions.id = competition_questions.competition_id 
    AND competitions.user_id = auth.uid()
  ));

-- Enable RLS for competition_simulations table
ALTER TABLE competition_simulations ENABLE ROW LEVEL SECURITY;

-- Policy for user's own simulation data
CREATE POLICY "simulations_users_own_data" ON competition_simulations
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "simulations_insert_check" ON competition_simulations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- STUDY SESSIONS MODULE
-- ==============================================================================

-- Enable RLS for study_sessions table
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- Policy for user's own study session data
CREATE POLICY "study_sessions_users_own_data" ON study_sessions
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "study_sessions_insert_check" ON study_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- RECIPES MODULE
-- ==============================================================================

-- Enable RLS for receitas table
ALTER TABLE receitas ENABLE ROW LEVEL SECURITY;

-- Policy for user's own recipes data
CREATE POLICY "receitas_users_own_data" ON receitas
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "receitas_insert_check" ON receitas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS for lista_compras table
ALTER TABLE lista_compras ENABLE ROW LEVEL SECURITY;

-- Policy for user's own shopping list data
CREATE POLICY "lista_compras_users_own_data" ON lista_compras
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "lista_compras_insert_check" ON lista_compras
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- FINANCE MODULE
-- ==============================================================================

-- Enable RLS for despesas table
ALTER TABLE despesas ENABLE ROW LEVEL SECURITY;

-- Policy for user's own expenses data
CREATE POLICY "despesas_users_own_data" ON despesas
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "despesas_insert_check" ON despesas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- HEALTH MODULE
-- ==============================================================================

-- Enable RLS for medicamentos table
ALTER TABLE medicamentos ENABLE ROW LEVEL SECURITY;

-- Policy for user's own medication data
CREATE POLICY "medicamentos_users_own_data" ON medicamentos
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "medicamentos_insert_check" ON medicamentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS for registros_humor table
ALTER TABLE registros_humor ENABLE ROW LEVEL SECURITY;

-- Policy for user's own mood records data
CREATE POLICY "registros_humor_users_own_data" ON registros_humor
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "registros_humor_insert_check" ON registros_humor
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- ACTIVITIES & FOCUS MODULE
-- ==============================================================================

-- Enable RLS for daily_activities table
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;

-- Policy for user's own daily activities data
CREATE POLICY "daily_activities_users_own_data" ON daily_activities
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "daily_activities_insert_check" ON daily_activities
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS for focus_sessions table
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;

-- Policy for user's own focus sessions data
CREATE POLICY "focus_sessions_users_own_data" ON focus_sessions
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "focus_sessions_insert_check" ON focus_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS for atividades_lazer table
ALTER TABLE atividades_lazer ENABLE ROW LEVEL SECURITY;

-- Policy for user's own leisure activities data
CREATE POLICY "atividades_lazer_users_own_data" ON atividades_lazer
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "atividades_lazer_insert_check" ON atividades_lazer
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- SELF KNOWLEDGE MODULE
-- ==============================================================================

-- Enable RLS for self_knowledge_notes table
ALTER TABLE self_knowledge_notes ENABLE ROW LEVEL SECURITY;

-- Policy for user's own self knowledge notes data
CREATE POLICY "self_knowledge_notes_users_own_data" ON self_knowledge_notes
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "self_knowledge_notes_insert_check" ON self_knowledge_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- SLEEP MODULE
-- ==============================================================================

-- Enable RLS for sleep_records table
ALTER TABLE sleep_records ENABLE ROW LEVEL SECURITY;

-- Policy for user's own sleep records data
CREATE POLICY "sleep_records_users_own_data" ON sleep_records
  FOR ALL USING (auth.uid() = user_id);

-- Policy for INSERT with check
CREATE POLICY "sleep_records_insert_check" ON sleep_records
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- VERIFICATION FUNCTION
-- ==============================================================================

-- Create a function to verify RLS is working correctly
CREATE OR REPLACE FUNCTION verify_rls_setup()
RETURNS TABLE (
  table_name text,
  rls_enabled boolean,
  policy_count integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.tablename::text as table_name,
    t.rowsecurity as rls_enabled,
    COUNT(p.policyname)::integer as policy_count
  FROM pg_tables t
  LEFT JOIN pg_policies p ON p.tablename = t.tablename
  WHERE t.schemaname = 'public'
  AND t.tablename IN (
    'competitions', 'competition_subjects', 'competition_topics', 'competition_questions', 'competition_simulations',
    'study_sessions', 'receitas', 'lista_compras', 'despesas', 'medicamentos', 'registros_humor',
    'daily_activities', 'focus_sessions', 'atividades_lazer', 'self_knowledge_notes', 'sleep_records'
  )
  GROUP BY t.tablename, t.rowsecurity
  ORDER BY t.tablename;
END;
$$ LANGUAGE plpgsql;

-- Run verification
SELECT * FROM verify_rls_setup();