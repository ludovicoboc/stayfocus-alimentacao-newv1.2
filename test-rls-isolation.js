#!/usr/bin/env node

/**
 * Test script to verify Row Level Security (RLS) data isolation
 * Run this after applying the RLS migration to ensure users can only access their own data
 * 
 * Usage: node test-rls-isolation.js
 */

const { createClient } = require('@supabase/supabase-js');

// Configure with your Supabase credentials
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase environment variables');
  console.log('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testRLSIsolation() {
  console.log('🧪 Testing RLS Data Isolation...\n');

  try {
    // Test 1: Verify RLS is enabled on tables
    console.log('📋 Step 1: Verifying RLS setup...');
    const { data: rlsStatus, error: rlsError } = await supabase.rpc('verify_rls_setup');
    
    if (rlsError) {
      console.error('❌ Error checking RLS status:', rlsError.message);
      return;
    }

    console.log('✅ RLS Status:');
    rlsStatus.forEach(table => {
      const status = table.rls_enabled ? '✅ Enabled' : '❌ Disabled';
      console.log(`   ${table.table_name}: ${status} (${table.policy_count} policies)`);
    });

    // Test 2: Try to access data without authentication (should fail)
    console.log('\n📋 Step 2: Testing access without authentication...');
    const { data: unauthData, error: unauthError } = await supabase
      .from('competitions')
      .select('*')
      .limit(1);

    if (unauthError || (unauthData && unauthData.length === 0)) {
      console.log('✅ Unauthenticated access properly restricted');
    } else {
      console.log('⚠️  Warning: Unauthenticated access returned data - check RLS policies');
    }

    // Test 3: Instructions for manual testing with different users
    console.log('\n📋 Step 3: Manual testing instructions:');
    console.log('To fully test data isolation between users:');
    console.log('1. Create two test users in your Supabase Auth');
    console.log('2. Login as User A and create some data (competitions, recipes, etc.)');
    console.log('3. Login as User B and verify you cannot see User A\'s data');
    console.log('4. Create data as User B and verify it\'s isolated from User A');

    console.log('\n🎉 RLS verification completed!');
    console.log('\n📊 Summary:');
    console.log(`- Tables with RLS enabled: ${rlsStatus.filter(t => t.rls_enabled).length}/${rlsStatus.length}`);
    console.log(`- Total policies created: ${rlsStatus.reduce((sum, t) => sum + t.policy_count, 0)}`);
    console.log('- Manual user isolation testing required');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Execute the test
testRLSIsolation();