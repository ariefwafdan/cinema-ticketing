"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";

const registerSchema = z
  .object({
    name: z
      .string({ required_error: "Nama wajib diisi" })
      .trim()
      .min(2, "Nama minimal 2 karakter")
      .max(50, "Nama maksimal 50 karakter"),
    email: z
      .string({ required_error: "Email wajib diisi" })
      .trim()
      .email("Format email tidak valid")
      .refine((val) => /^[a-zA-Z0-9._-]+@cinema\.com$/.test(val), {
        message: "Email harus menggunakan domain @cinema.com",
      }),
    password: z
      .string({ required_error: "Password wajib diisi" })
      .min(6, "Password minimal 6 karakter")
      .refine((val) => val.trim().length > 0, {
        message: "Password tidak boleh hanya berisi spasi",
      }),
    confirmPassword: z.string({ required_error: "Konfirmasi password wajib diisi" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password dan konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterForm) {
    setLoading(true);
    try {
      // confirmPassword cuma buat validasi FE, gak perlu dikirim ke BE
      const { confirmPassword, ...payload } = data;
      await api.post("/api/auth/register", data); // BE juga expect confirmPassword karena schema-nya sama
      toast.success("Registrasi berhasil! Silakan login");
      router.push("/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        // BE bisa balikin errors per-field (dari Zod flatten), tangkep juga kalau ada
        const fieldErrors = err.response?.data?.errors;
        if (fieldErrors) {
          const firstError = Object.values(fieldErrors).flat()[0] as string;
          toast.error(firstError || "Registrasi gagal");
        } else {
          toast.error(err.response?.data?.message || "Registrasi gagal");
        }
      } else {
        toast.error("Registrasi gagal");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4 p-6 border rounded-lg">
        <h1 className="text-2xl font-bold">Daftar Akun</h1>

        <div>
          <Label htmlFor="name">Nama</Label>
          <Input id="name" {...register("name")} />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="nama@cinema.com" {...register("email")} />
          {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register("password")} />
          {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
        </div>

        <div>
          <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
          <Input id="confirmPassword" type="password" {...register("confirmPassword")} />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Mendaftar..." : "Daftar"}
        </Button>
      </form>
    </div>
  );
}