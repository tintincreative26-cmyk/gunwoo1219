import { createClient } from "@supabase/supabase-js";

// Supabase 설정 (하드코딩)
const SUPABASE_URL = "https://urafaazlxhyeurdqmkbz.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVyYWZhYXpseGh5ZXVyZHFta2J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3OTUwMDMsImV4cCI6MjA4NjM3MTAwM30.Wom0kTIFXiZCBs_rrcD5MuPLsiZhBZJEStJxWD1PLeg";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export default supabase;


