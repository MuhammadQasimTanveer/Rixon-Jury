import { supabase } from '../lib/supabase'
import type { Judge } from '../types'

export async function getJudges(): Promise<Judge[]> {
  const { data, error } = await supabase.from('judges').select('id, name').order('name')
  if (error) throw new Error(error.message)
  return data
}
