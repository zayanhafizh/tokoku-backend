import { Response } from '../interfaces/response.interface';
import { PageMeta } from './page-meta.class';

export class PaginatedResponse<T> implements Response<T> {
  data: T;
  pageMeta: PageMeta;
}
