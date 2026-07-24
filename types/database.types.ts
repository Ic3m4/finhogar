export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ExpenseStatus = "pendiente" | "pagado" | "vencido";
export type MemberRole = "administrador" | "pareja";
export type ProjectStatus = "planificado" | "en_progreso" | "finalizado";

export interface Database {
  public: {
    Tables: {
      households: {
        Row: {
          id: string;
          name: string;
          currency_default: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          currency_default?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["households"]["Insert"]>;
      };
      household_members: {
        Row: {
          id: string;
          household_id: string;
          user_id: string;
          role: MemberRole;
          display_name: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          user_id: string;
          role?: MemberRole;
          display_name?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["household_members"]["Insert"]
        >;
      };
      categories: {
        Row: {
          id: string;
          household_id: string;
          parent_id: string | null;
          name: string;
          icon: string | null;
          type: "expense" | "service" | "extra";
          default_split_user_id: string | null;
          default_split_percentage: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          parent_id?: string | null;
          name: string;
          icon?: string | null;
          type?: "expense" | "service" | "extra";
          default_split_user_id?: string | null;
          default_split_percentage?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
      };
      expenses: {
        Row: {
          id: string;
          household_id: string;
          category_id: string | null;
          responsible_user_id: string | null;
          concept: string;
          amount: number;
          currency: string;
          expense_date: string;
          due_date: string | null;
          status: ExpenseStatus;
          payment_method: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          category_id?: string | null;
          responsible_user_id?: string | null;
          concept: string;
          amount: number;
          currency?: string;
          expense_date?: string;
          due_date?: string | null;
          status?: ExpenseStatus;
          payment_method?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["expenses"]["Insert"]>;
      };
      expense_splits: {
        Row: {
          id: string;
          expense_id: string;
          user_id: string;
          percentage: number;
          amount: number;
          settled: boolean;
        };
        Insert: {
          id?: string;
          expense_id: string;
          user_id: string;
          percentage?: number;
          amount: number;
          settled?: boolean;
        };
        Update: Partial<
          Database["public"]["Tables"]["expense_splits"]["Insert"]
        >;
      };
      services: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          category_id: string | null;
          provider: string | null;
          billing_cycle: string;
          due_day: number | null;
          active: boolean;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          category_id?: string | null;
          provider?: string | null;
          billing_cycle?: string;
          due_day?: number | null;
          active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
      };
      service_payments: {
        Row: {
          id: string;
          service_id: string;
          period_month: string;
          amount: number | null;
          paid_date: string | null;
          status: ExpenseStatus;
        };
        Insert: {
          id?: string;
          service_id: string;
          period_month: string;
          amount?: number | null;
          paid_date?: string | null;
          status?: ExpenseStatus;
        };
        Update: Partial<
          Database["public"]["Tables"]["service_payments"]["Insert"]
        >;
      };
      cards: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          bank: string | null;
          closing_day: number | null;
          due_day: number | null;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          bank?: string | null;
          closing_day?: number | null;
          due_day?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["cards"]["Insert"]>;
      };
      card_installments: {
        Row: {
          id: string;
          card_id: string;
          concept: string;
          total_amount: number;
          installments_total: number;
          installments_paid: number;
          first_due_date: string | null;
          category_id: string | null;
        };
        Insert: {
          id?: string;
          card_id: string;
          concept: string;
          total_amount: number;
          installments_total?: number;
          installments_paid?: number;
          first_due_date?: string | null;
          category_id?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["card_installments"]["Insert"]
        >;
      };
      loans: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          principal_amount: number;
          currency: string;
          interest_rate: number;
          term_months: number;
          start_date: string | null;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          principal_amount: number;
          currency?: string;
          interest_rate?: number;
          term_months: number;
          start_date?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["loans"]["Insert"]>;
      };
      loan_payments: {
        Row: {
          id: string;
          loan_id: string;
          installment_number: number;
          due_date: string | null;
          amount: number | null;
          fx_rate: number | null;
          paid_date: string | null;
          status: ExpenseStatus;
        };
        Insert: {
          id?: string;
          loan_id: string;
          installment_number: number;
          due_date?: string | null;
          amount?: number | null;
          fx_rate?: number | null;
          paid_date?: string | null;
          status?: ExpenseStatus;
        };
        Update: Partial<
          Database["public"]["Tables"]["loan_payments"]["Insert"]
        >;
      };
      savings_goals: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          target_amount: number;
          target_date: string | null;
          currency: string;
          monthly_interest_rate: number;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          target_amount: number;
          target_date?: string | null;
          currency?: string;
          monthly_interest_rate?: number;
        };
        Update: Partial<
          Database["public"]["Tables"]["savings_goals"]["Insert"]
        >;
      };
      savings_contributions: {
        Row: {
          id: string;
          goal_id: string;
          user_id: string | null;
          amount: number;
          contribution_date: string;
        };
        Insert: {
          id?: string;
          goal_id: string;
          user_id?: string | null;
          amount: number;
          contribution_date?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["savings_contributions"]["Insert"]
        >;
      };
      home_projects: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          budget: number | null;
          actual_cost: number | null;
          provider: string | null;
          status: ProjectStatus;
          due_date: string | null;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          budget?: number | null;
          actual_cost?: number | null;
          provider?: string | null;
          status?: ProjectStatus;
          due_date?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["home_projects"]["Insert"]
        >;
      };
      tags: {
        Row: { id: string; household_id: string; name: string };
        Insert: { id?: string; household_id: string; name: string };
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
      };
      attachments: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string;
          storage_path: string;
          file_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          entity_type: string;
          entity_id: string;
          storage_path: string;
          file_type?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["attachments"]["Insert"]
        >;
      };
      audit_log: {
        Row: {
          id: string;
          household_id: string;
          user_id: string | null;
          entity_type: string;
          entity_id: string | null;
          action: string;
          old_value: Json | null;
          new_value: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          user_id?: string | null;
          entity_type: string;
          entity_id?: string | null;
          action: string;
          old_value?: Json | null;
          new_value?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_log"]["Insert"]>;
      };
    };
  };
}
