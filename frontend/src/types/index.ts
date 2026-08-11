export interface Transaction {
  id: number;
  statement_id: number;
  date?: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  category: string;
}

export interface CategorySummary {
  category: string;
  total_debit: number;
  total_credit: number;
  count: number;
}

export interface StatementSummary {
  total_debit: number;
  total_credit: number;
  net_flow: number;
  total_transactions: number;
  categories: CategorySummary[];
}

export interface Statement {
  id: number;
  filename: string;
  bank_name?: string;
  account_holder?: string;
  account_number?: string;
  created_at: string;
  transaction_count: number;
}

export interface StatementDetailResponse extends Statement {
  pdf_type?: 'text' | 'scanned' | string;
  transactions: Transaction[];
  summary?: StatementSummary;
}
