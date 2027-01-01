export interface PageImage {
  url: string;
  alt: string;
}

export interface PageSummary {
  slug: string;
  title: string;
  summary: string;
  coverImage: PageImage | null;
  order: number;
}

export interface PublicPage extends PageSummary {
  body: string;
  updatedAt: string;
}

export interface PageInput {
  slug: string;
  title: string;
  summary: string;
  body: string;
  coverImage: PageImage | null;
  order: number;
  isPublished: boolean;
}

export interface AdminPage extends PageInput {
  _id: string;
  __v: number;
  updatedAt: string;
}
