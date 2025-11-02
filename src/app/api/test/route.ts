import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

export async function GET() {
  try {
    // Test 1: Check Supabase connection
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('count');

    if (categoriesError) {
      return NextResponse.json({
        success: false,
        error: 'Database connection failed',
        details: categoriesError.message
      }, { status: 500 });
    }

    // Test 2: Check users table
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('count');

    if (usersError) {
      return NextResponse.json({
        success: false,
        error: 'Users table check failed',
        details: usersError.message
      }, { status: 500 });
    }

    // Test 3: Check storage bucket
    const { data: buckets, error: bucketsError } = await supabase
      .storage
      .listBuckets();

    const productImagesBucket = buckets?.find(b => b.name === 'product-images');

    return NextResponse.json({
      success: true,
      message: 'All systems operational! ✅',
      tests: {
        database: '✅ Connected',
        tables: '✅ Users and categories tables accessible',
        storage: productImagesBucket ? '✅ product-images bucket found' : '⚠️ product-images bucket not found',
        environment: {
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing',
          supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'
        }
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Test failed',
      details: error.message
    }, { status: 500 });
  }
}
