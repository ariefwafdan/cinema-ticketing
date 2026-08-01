"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Card, CardContent} from "@/components/ui/card";
import Image from "next/image";

// Dummy data sementara, nanti diganti fetch dari GET /api/movies
const dummyMovies = [
  { id: 1, title: "Interstellar 2", poster: "https://placehold.co/300x450?text=Interstellar+2" },
  { id: 2, title: "The Last Voyage", poster: "https://placehold.co/300x450?text=Last+Voyage" },
  { id: 3, title: "Nusantara Rising", poster: "https://placehold.co/300x450?text=Nusantara" },
  { id: 4, title: "Silent Echo", poster: "https://placehold.co/300x450?text=Silent+Echo" },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading) return <p className="text-center mt-10">Memuat...</p>;
  if (!user) return null;

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="px-6 py-8">
        <h1 className="text-2xl font-bold mb-6">Sedang Tayang</h1>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {dummyMovies.map((movie) => (
            <Card key={movie.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition">
              <Image
                src={movie.poster}
                alt={movie.title}
                width={300}
                height={450}
                className="w-full h-64 object-cover"
            />
              <CardContent className="p-3">
                <p className="font-medium text-sm">{movie.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}