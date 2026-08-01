"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) {
      router.push("/login"); // bukan admin? tendang keluar
    }
  }, [loading, user, router]);

  if (loading) return <p className="text-center mt-10">Memuat...</p>;
  if (!user || user.role !== "ADMIN") return null;

  const menus = [
    { title: "Kelola Film", href: "/admin/movies", desc: "Tambah, edit, hapus data film" },
    { title: "Kelola Studio & Kursi", href: "/admin/studios", desc: "Atur studio dan layout kursi" },
    { title: "Kelola Jadwal Tayang", href: "/admin/schedules", desc: "Atur jadwal tayang film" },
  ];

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard Admin</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {menus.map((menu) => (
          <Link key={menu.href} href={menu.href}>
            <Card className="hover:shadow-lg transition cursor-pointer">
              <CardContent className="p-6">
                <h2 className="font-semibold text-lg">{menu.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">{menu.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}