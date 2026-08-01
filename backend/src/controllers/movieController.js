const { z } = require("zod");
const prisma = require("../config/prisma");

const movieSchema = z.object({
  title: z.string().min(1),
  synopsis: z.string().min(1),
  durationMin: z.number().int().positive(),
  releaseDate: z.string(), 
  status: z.enum(["NOW_SHOWING", "COMING_SOON"]),
  posterUrl: z.string().optional(),
  genreIds: z.array(z.string()).optional(),
});

async function getMovies(req, res) {
  try {
    const { status, search } = req.query; 

    const movies = await prisma.movie.findMany({  
      where: {
        ...(status && { status }),                        
        ...(search && {
          title: { contains: search, mode: "insensitive" }, 
        }),
      },
      include: { genres: true },  
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(movies);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

async function getMovieById(req, res) {
  try {
    const { id } = req.params;  

    const movie = await prisma.movie.findUnique({    
      where: { id },
      include: { genres: { include: { genre: true } }, showtimes: true },
    });

    if (!movie) {
      return res.status(404).json({ message: "Film tidak ditemukan" });  
    }

    return res.status(200).json(movie);
  } catch (error) {
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

async function createMovie(req, res) {
  try {
    const parsed = movieSchema.safeParse(req.body); 
    if (!parsed.success) {
      return res.status(400).json({ message: "Input tidak valid", errors: parsed.error.flatten() });
    }

    const { genreIds, ...movieData } = parsed.data;

    const movie = await prisma.movie.create({  
      data: {
        ...movieData,
        releaseDate: new Date(movieData.releaseDate),
        genres: genreIds
          ? { create: genreIds.map((genreId) => ({ genreId })) } 
          : undefined,
      },
    });

    return res.status(201).json(movie);  
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

async function updateMovie(req, res) {
  try {
    const { id } = req.params;
    const parsed = movieSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Input tidak valid" });
    }

    const { genreIds, ...movieData } = parsed.data;

    const movie = await prisma.movie.update({    
      where: { id },
      data: {
        ...movieData,
        ...(movieData.releaseDate && { releaseDate: new Date(movieData.releaseDate) }),
      },
    });

    return res.status(200).json(movie);
  } catch (error) {
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

async function deleteMovie(req, res) {
  try {
    const { id } = req.params;

    await prisma.movie.delete({ where: { id } }); 

    return res.status(200).json({ message: "Film berhasil dihapus" });  
  } catch (error) {
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

module.exports = { getMovies, getMovieById, createMovie, updateMovie, deleteMovie };