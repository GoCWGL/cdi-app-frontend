/** Envelope every CRM Server response is wrapped in. */
export type ApiEnvelope<T> =
  | { data: T; error: null }
  | { data: null; error: ApiErrorBody };

export type ApiErrorBody = {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
