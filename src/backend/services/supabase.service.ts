// backend/services/supabase.service.ts
import { createClient } from '@supabase/supabase-js';

export class SupabaseService {
  private static instance: SupabaseService;
  private supabase;
  
  private constructor() {
    this.supabase = createClient(
      'https://uaumdjujfckcpkogrjnm.supabase.co',
      'sb_publishable_a0PasqXwBAE_fm3KeV9nrw_CqbmiSHV'
    );
  }
  
  public static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService();
    }
    return SupabaseService.instance;
  }
  
  public getClient() {
    return this.supabase;
  }
}
