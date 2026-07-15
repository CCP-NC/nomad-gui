// Built manually 2026-07-24

export interface DatasetsResponse {
    pagination?: Pagination
    data: Dataset[]
}

export interface PaginationResponse {
  page_size?: number;
  order_by?: string;
  order?: Direction;
  page_after_value?: string;
  page?: number;
  page_offset?: number;
  total: number;
  next_page_after_value?: string;
  page_url?: string;
  next_page_url?: string;
  prev_page_url?: string;
  first_page_url?: string;
}

export type Direction = "asc" | "desc";

export interface Dataset {
  dataset_id?: string;
  dataset_name?: string;
  user_id?: string;
  doi?: string;
  pid?: string;
  dataset_create_time?: string;
  dataset_modified_time?: string;
  dataset_type?: string;
  query?: object;
  entries?: string;
}
