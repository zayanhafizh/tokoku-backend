export class PageMeta {
  page: number;
  perPage: number;
  hasPrev: boolean;
  hasNext: boolean;
  totalPageCount: number;
  resultCount: number;
  showingFrom: number | null;
  showingTo: number | null;
  totalResultCount: number;
}
