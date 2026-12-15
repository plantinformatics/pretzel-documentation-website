/** One upload of a file. It's never changed, because browsers keep copies. */
export interface FileVersion {
  url: string;
  /** in pixels, for an image */
  width?: number;
  height?: number;
}

export interface MediaFile {
  /** the last is the current one. The others are in no useful order, as an earlier one can be put back. */
  versions: FileVersion[];
  /** when it will be deleted, as an ISO date. Permanent files don't have one. */
  expires?: string;
}

/** The list of images and downloads. Anyone can read it, so it never says who uploaded what. */
export interface Registry {
  /** by permanent name, such as `search-tab/search-results` */
  files: Record<string, MediaFile>;
}
