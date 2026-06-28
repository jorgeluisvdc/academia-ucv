export type Database = {
  // Existing Supabase tables can be added here
  public: {
    courses: {
      Row: {
        id: string;
        user_id: string;
        name: string;
        code?: string | null;
        description?: string | null;
        created_at: string;
      };
      Insert: {
        user_id: string;
        name: string;
        code?: string | null;
        description?: string | null;
      };
      Update: {
        name?: string;
        code?: string | null;
        description?: string | null;
      };
    };
    tasks: {
      Row: {
        id: string;
        user_id: string;
        course_id: string;
        title: string;
        description?: string | null;
        priority: 'high' | 'mid' | 'low' | 'none';
        status: 'pending' | 'in_progress' | 'completed';
        due_date: string;
        created_at: string;
      };
      Insert: {
        user_id: string;
        course_id: string;
        title: string;
        description?: string | null;
        priority?: 'high' | 'mid' | 'low' | 'none';
        status?: 'pending' | 'in_progress' | 'completed';
        due_date: string;
      };
      Update: {
        title?: string;
        description?: string | null;
        priority?: 'high' | 'mid' | 'low' | 'none';
        status?: 'pending' | 'in_progress' | 'completed';
        due_date?: string;
        course_id?: string;
      };
    };
  };
};
