import api from "@/lib/api";

export type Movie = {
  id: string;
  title: string;
  synopsis: string;
  durationMin: number;
  releaseDate: string;
  status: "NOW_SHOWING" | "COMING_SOON";
  posterUrl?: string;
};

export async function getMovies() {
  const res = await api.get<Movie[]>("/api/movies");
  return res.data;
}

export async function createMovie(data: Omit<Movie, "id">) {
  const res = await api.post<Movie>("/api/movies", data);
  return res.data;
}

export async function updateMovie(id: string, data: Partial<Omit<Movie, "id">>) {
  const res = await api.put<Movie>(`/api/movies/${id}`, data);
  return res.data;
}

export async function deleteMovie(id: string) {
  await api.delete(`/api/movies/${id}`);
}