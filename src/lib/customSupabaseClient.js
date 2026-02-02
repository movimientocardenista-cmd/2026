import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://thkyirpasaobhgmcjbrz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRoa3lpcnBhc2FvYmhnbWNqYnJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MDc2NzMsImV4cCI6MjA3OTI4MzY3M30.dsFVt5tnBXF0HVu3fCPKiF2J-0vicqzAFacpuLPhsUk';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
