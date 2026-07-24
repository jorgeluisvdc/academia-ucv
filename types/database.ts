export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          created_at: string | null
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      courses: {
        Row: {
          id: string
          user_id: string
          name: string
          code: string | null
          color: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          code?: string | null
          color?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          code?: string | null
          color?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      teachers: {
        Row: {
          id: string
          user_id: string
          full_name: string
          email: string | null
          phone: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          email?: string | null
          phone?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          email?: string | null
          phone?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teachers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      teacher_courses: {
        Row: {
          id: string
          user_id: string
          teacher_id: string
          course_id: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          teacher_id: string
          course_id: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          teacher_id?: string
          course_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_courses_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_courses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          course_id: string | null
          title: string
          description: string | null
          priority: 'baja' | 'media' | 'alta'
          due_date: string | null
          status: 'pendiente' | 'en_progreso' | 'completada'
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id?: string | null
          title: string
          description?: string | null
          priority?: 'baja' | 'media' | 'alta'
          due_date?: string | null
          status?: 'pendiente' | 'en_progreso' | 'completada'
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          course_id?: string | null
          title?: string
          description?: string | null
          priority?: 'baja' | 'media' | 'alta'
          due_date?: string | null
          status?: 'pendiente' | 'en_progreso' | 'completada'
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type CourseRow = Database['public']['Tables']['courses']['Row']
export type TeacherRow = Database['public']['Tables']['teachers']['Row']
export type TeacherCourseRow = Database['public']['Tables']['teacher_courses']['Row']
export type TeacherCourseWithCourse = TeacherCourseRow & {
  courses: {
    id: string
    name: string
    code: string | null
    color: string | null
  } | null
}
export type TaskRow = Database['public']['Tables']['tasks']['Row']
export type TaskWithCourse = TaskRow & {
  courses: {
    id: string
    name: string
    code: string | null
    color: string | null
  } | null
}

