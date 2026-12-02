import { supabase } from '../lib/supabase'
import type { Criterion } from '../types'

export async function getCriteria(): Promise<Criterion[]> {
  const { data, error } = await supabase
    .from('criteria')
    .select('id, name, description, weight, position')
    .order('position')
  if (error) throw new Error(error.message)
  return data
}
