import { supabase } from '../lib/supabase'
import type { Team } from '../types'

export async function getTeams(): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('id, name, description')
    .order('name')
  if (error) throw new Error(error.message)
  return data
}
