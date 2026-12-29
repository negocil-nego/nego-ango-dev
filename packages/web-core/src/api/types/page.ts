/** Uma página de uma lista longa. */
export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
}
