import { PrismaClient } from '@prisma/client';
import { getCleanMovies } from './seed-data';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database tables...');
  
  // Clean up order to avoid foreign key violations
  await prisma.rating.deleteMany({});
  await prisma.watchHistory.deleteMany({});
  await prisma.watchlist.deleteMany({});
  await prisma.userPreference.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.movie.deleteMany({});

  console.log('Seeding movies...');
  const movies = getCleanMovies();
  
  const createdMoviesMap: Record<string, string> = {};
  
  for (const movie of movies) {
    const created = await prisma.movie.create({
      data: {
        title: movie.title,
        overview: movie.overview,
        releaseYear: movie.releaseYear,
        runtime: movie.runtime,
        rating: movie.rating,
        posterUrl: movie.posterUrl,
        backdropUrl: movie.backdropUrl,
        genres: JSON.stringify(movie.genres),
        moods: JSON.stringify(movie.moods),
        pace: movie.pace,
        era: movie.era,
        director: movie.director,
        cast: JSON.stringify(movie.cast),
        language: movie.language,
        trailerUrl: movie.trailerUrl,
      }
    });
    createdMoviesMap[movie.title] = created.id;
  }
  
  console.log(`Seeded ${movies.length} movies.`);

  // Create Users
  console.log('Seeding mock profiles...');
  
  // 1. Aanya Sharma (Main user from the mockup)
  const aanya = await prisma.user.create({
    data: {
      name: 'Aanya Sharma',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150',
      role: 'Movie Explorer',
    }
  });

  // Aanya's preferences from mockup
  await prisma.userPreference.create({
    data: {
      userId: aanya.id,
      genres: JSON.stringify(["Sci-Fi", "Thriller", "Drama"]),
      moods: JSON.stringify(["Mind-bending", "Dark"]),
      pace: JSON.stringify(["Medium", "Fast"]),
      eras: JSON.stringify(["2000s", "2010s", "2020s"]),
    }
  });

  // 2. Marcus Chen
  const marcus = await prisma.user.create({
    data: {
      name: 'Marcus Chen',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150',
      role: 'Sci-Fi Fanatic',
    }
  });

  await prisma.userPreference.create({
    data: {
      userId: marcus.id,
      genres: JSON.stringify(["Sci-Fi", "Action", "Adventure"]),
      moods: JSON.stringify(["Action-packed", "Mind-bending"]),
      pace: JSON.stringify(["Fast"]),
      eras: JSON.stringify(["1990s", "2010s", "2020s"]),
    }
  });

  // 3. Sophia Rodriguez
  const sophia = await prisma.user.create({
    data: {
      name: 'Sophia Rodriguez',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150',
      role: 'Indie Buff',
    }
  });

  await prisma.userPreference.create({
    data: {
      userId: sophia.id,
      genres: JSON.stringify(["Drama", "Romance", "Comedy"]),
      moods: JSON.stringify(["Emotional", "Uplifting"]),
      pace: JSON.stringify(["Slow", "Medium"]),
      eras: JSON.stringify(["2000s", "2010s"]),
    }
  });

  // 4. Guest Explorer (No preferences yet, gets default empty array to trigger quiz)
  const guest = await prisma.user.create({
    data: {
      name: 'Guest Explorer',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150',
      role: 'Newbie',
    }
  });

  await prisma.userPreference.create({
    data: {
      userId: guest.id,
      genres: JSON.stringify([]),
      moods: JSON.stringify([]),
      pace: JSON.stringify([]),
      eras: JSON.stringify([]),
    }
  });

  console.log('Seeded users and user preferences.');

  // Seed watchlist and history for Aanya to match mockup
  console.log('Seeding watchlist and history for Aanya...');
  
  const inceptionId = createdMoviesMap["Inception"];
  const interstellarId = createdMoviesMap["Interstellar"];
  const prestigeId = createdMoviesMap["The Prestige"];
  const mementoId = createdMoviesMap["Memento"];
  const dune2Id = createdMoviesMap["Dune: Part Two"];
  const darkKnightId = createdMoviesMap["The Dark Knight"];
  
  if (aanya.id) {
    // Watchlist
    if (prestigeId) {
      await prisma.watchlist.create({
        data: { userId: aanya.id, movieId: prestigeId }
      });
    }
    if (mementoId) {
      await prisma.watchlist.create({
        data: { userId: aanya.id, movieId: mementoId }
      });
    }
    if (interstellarId) {
      await prisma.watchlist.create({
        data: { userId: aanya.id, movieId: interstellarId }
      });
    }

    // Watch History
    if (inceptionId) {
      // 100% watched
      await prisma.watchHistory.create({
        data: { userId: aanya.id, movieId: inceptionId, progress: 100 }
      });
      // Aanya rated Inception highly
      await prisma.rating.create({
        data: { userId: aanya.id, movieId: inceptionId, value: 9.5, reviewText: "An absolute masterpiece. Deeply intellectual and visually mind-blowing!" }
      });
    }

    if (dune2Id) {
      // 65% progress (Continue Watching)
      await prisma.watchHistory.create({
        data: { userId: aanya.id, movieId: dune2Id, progress: 65 }
      });
    }
    
    if (interstellarId) {
      // 80% progress
      await prisma.watchHistory.create({
        data: { userId: aanya.id, movieId: interstellarId, progress: 80 }
      });
    }
    
    if (darkKnightId) {
      // Rated highly but not in watchlist
      await prisma.rating.create({
        data: { userId: aanya.id, movieId: darkKnightId, value: 10.0, reviewText: "The best superhero film of all time." }
      });
      await prisma.watchHistory.create({
        data: { userId: aanya.id, movieId: darkKnightId, progress: 100 }
      });
    }
  }

  console.log('Seeding process completed.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
