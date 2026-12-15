/** Something to fix in a page. */
export interface Problem {
  message: string;
  /** counting from 1, below the page's settings */
  line?: number;
}

export interface Preview {
  /** the page as JavaScript, unless it has problems */
  code?: string;
  /** what stops the page working */
  problems: Problem[];
  /** files it uses that will be deleted soon */
  warnings?: Problem[];
}

/** A published page that can be edited. */
export interface PageInfo {
  title: string;
  url: string;
  /** in `content/docs` */
  path: string;
}
