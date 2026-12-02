import { supabase } from '../lib/supabase'
import type { Judge } from '../types'

export async function getJudges(): Promise<Judge[]> {
  const { data, error } = await supabase.from('judges').select('id, name').order('name')
  if (error) throw new Error(error.message)
  return data
}

export async function createJudge(name: string): Promise<Judge> {
  const { data, error } = await supabase
    .from('judges')
    .insert({ name })
    .select('id, name')
    .single()

  if (error) {
    if (error.code === '23505') {
      const judges = await getJudges()
      const existing = judges.find((j) => j.name.toLowerCase() === name.toLowerCase())
      if (existing) return existing
    }
    throw new Error(error.message)
  }
  return data
}

export async function updateJudge(id: string, name: string): Promise<Judge> {
  const { data, error } = await supabase
    .from('judges')
    .update({ name })
    .eq('id', id)
    .select('id, name')
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteJudge(id: string): Promise<void> {
  const { error } = await supabase.from('judges').delete().eq('id', id).select('id').single()
  if (error) throw new Error(error.message)
}