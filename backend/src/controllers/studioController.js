const { z } = require("zod");
const prisma = require("../config/prisma");

const studioSchema = z.object({
  cinemaId: z.string(),
  name: z.string().min(1),
  rows: z.number().int().positive(),
  columns: z.number().int().positive(),
});

async function createStudio(req, res) {
  try {
    const parsed = studioSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Input tidak valid" });
    }

    const { cinemaId, name, rows, columns } = parsed.data;

    const seatsData = [];
    const rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    for (let r = 0; r < rows; r++) {
      for (let c = 1; c <= columns; c++) {  
        seatsData.push({
          row: rowLetters[r],         
          column: c,
          type: "REGULAR",
        });
      }
    }

    const studio = await prisma.studio.create({
      data: {
        cinemaId,
        name,
        rows,
        columns,
        seats: {
          create: seatsData,    
        },
      },
      include: { seats: true },   
    });

    return res.status(201).json(studio);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

// GET /api/studios/:id — lihat detail studio + layout kursi
async function getStudioById(req, res) {
  try {
    const { id } = req.params;

    const studio = await prisma.studio.findUnique({
      where: { id },
      include: { seats: true, cinema: true },  
    });

    if (!studio) {
      return res.status(404).json({ message: "Studio tidak ditemukan" });
    }

    return res.status(200).json(studio);
  } catch (error) {
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

module.exports = { createStudio, getStudioById };