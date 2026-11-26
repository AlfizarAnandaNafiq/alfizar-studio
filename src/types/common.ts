export type SortDirection = 'asc' | 'desc';

export interface ListQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDir?: SortDirection;
  filters?: Record<string, string | boolean | undefined>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StudioGeneralSettings {
  studio_name: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  address: string;
  working_hours: string;
  instagram_url: string;
  linkedin_url: string;
  dribbble_url: string;
}

export interface BankAccountSetting {
  bank: string;
  account_number: string;
  account_holder: string;
}

export interface PaymentAccountsSettings {
  accounts: BankAccountSetting[];
  payment_notes: string;
}
