export interface CreateBlogDTO {
  title: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  categoryId: string;
  tags: string[];
}