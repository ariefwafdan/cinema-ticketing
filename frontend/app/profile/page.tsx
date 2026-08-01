"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();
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
      <div className="flex items-center justify-center py-16">
        <div className="w-full max-w-sm space-y-4 p-6 border rounded-lg">
          <h1 className="text-2xl font-bold">Profil Saya</h1>
          <p><span className="font-medium">Nama:</span> {user.name}</p>
          <p><span className="font-medium">Email:</span> {user.email}</p>

          <Button variant="destructive" onClick={logout} className="w-full">
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}