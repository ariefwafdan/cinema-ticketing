import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b">
        <span className="text-xl font-bold">Cinetix</span>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
          <Link href="/register">
            <Button>Daftar</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 gap-6">
        <h1 className="text-4xl md:text-5xl font-bold max-w-2xl">
          Absolute Cinema
        </h1>
        <p className="text-muted-foreground max-w-xl">
          Lihat jadwal tayang, pilih kursi secara real-time, dan bayar dengan aman.
          Semua dalam satu aplikasi.
        </p>
        <div className="flex gap-3 mt-4">
          <Link href="/register">
            <Button size="lg">Mulai Sekarang</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">Saya Sudah Punya Akun</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-sm text-muted-foreground border-t">
        © 2026 Bioskop App — Dibuat oleh Arief Wafdan
      </footer>
    </div>
  );
}