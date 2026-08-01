const { z } = require("zod");
const prisma = require("../config/prisma");

const showtimeSchema = z.object({
  movieId: z.string(),
  studioId: z.string(),
  startTime: z.string(), 
  price: z.number().positive(),
});

async function createShowtime(req, res) {
  try {
    const parsed = showtimeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Input tidak valid" });
    }

    const { movieId, studioId, startTime, price } = parsed.data;

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) {
      return res.status(404).json({ message: "Film tidak ditemukan" });
    }

    const start = new Date(startTime);
    const bufferMin = 15;
    const totalMin = movie.durationMin + bufferMin;   
    const end = new Date(start.getTime() + totalMin * 60 * 1000);  // konversi menit ke milidetik

    const conflict = await prisma.showtime.findFirst({
      where: {
        studioId,
        AND: [
          { startTime: { lt: end } },   // showtime lain harus MULAI sebelum jadwal baru ini SELESAI (operator apa?)
          { endTime: { gt: start } },   // showtime lain harus SELESAI setelah jadwal baru ini MULAI (operator apa?)
        ],
      },
    });

    if (conflict) {
      return res.status(409).json({    // status code buat conflict?
        message: "Jadwal bentrok dengan showtime lain di studio ini",
      });
    }

    const showtime = await prisma.showtime.create({
      data: {
        movieId,
        studioId,
        startTime: start,
        endTime: end,
        price,
      },
    });

    return res.status(201).json(showtime);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

module.exports = { createShowtime };