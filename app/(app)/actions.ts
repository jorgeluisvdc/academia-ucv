import { createClient } from '@/lib/supabase/server';
import { Database } from '@/types/supabase';

/*** COURSE CRUD ***/
export async function createCourse(data: Database['public']['Tables']['courses']['Insert']) {
  const supabase = await createClient();
  const { data: created, error } = await supabase.from('courses').insert([data]).select().single();
  if (error) throw error;
  return created;
}

export async function updateCourse(id: string, data: Partial<Database['public']['Tables']['courses']['Update']>) {
  const supabase = await createClient();
  const { data: updated, error } = await supabase.from('courses').update(data).eq('id', id).select().single();
  if (error) throw error;
  return updated;
}

export async function deleteCourse(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from('courses').delete().eq('id', id);
  if (error) throw error;
  return { success: true };
}

export async function listCourses() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('courses').select('*');
  if (error) throw error;
  return data;
}

/*** TASK CRUD ***/
export async function createTask(data: Database['public']['Tables']['tasks']['Insert']) {
  const supabase = await createClient();
  const { data: created, error } = await supabase.from('tasks').insert([data]).select().single();
  if (error) throw error;
  return created;
}

export async function updateTask(id: number, data: Partial<{ title: string; priority: string; status: string; course_id: number }>) {
  const supabase = await createClient();
  const { data: updated, error } = await supabase.from('tasks').update(data).eq('id', id).select().single();
  if (error) throw error;
  return updated;
}

export async function deleteTask(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
  return { success: true };
}

export async function listTasks(filters?: { course_id?: number; priority?: string; status?: string }) {
  const supabase = await createClient();
  let query = supabase.from('tasks').select('*');
  if (filters?.course_id) query = query.eq('course_id', filters.course_id);
  if (filters?.priority) query = query.eq('priority', filters.priority);
  if (filters?.status) query = query.eq('status', filters.status);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
