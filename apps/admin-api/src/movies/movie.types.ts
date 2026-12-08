// Define the structure of movie data
export interface MovieInput {
  title: string;
  description?: string | null;
  poster_url?: string | null;
  release_date?: string | null;
  rating?: number | null;
  is_top?: boolean;
  is_hot?: boolean;
}
