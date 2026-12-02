import { supabase } from '../lib/supabase'
import type { Team } from '../types'

export async function getTeams(): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('id, name, project_title, track')
    .order('name')
  if (error) throw new Error(error.message)
  return data
}

export async function createTeam(team: Omit<Team, 'id'>): Promise<Team> {
  const { data, error } = await supabase
    .from('teams')
    .insert(team)
    .select('id, name, project_title, track')
    .single()
  if (error) throw new Error(error.message)
  return data
}