import connectDB from './mongodb';
import Anime from './models/Anime';

// Sample anime data for seeding the database
const sampleAnimeData = [
    {
        title: "Attack on Titan",
        genre: ["action", "drama", "fantasy"],
        description: "Humanity fights for survival against giant humanoid Titans in a world where they've been driven to near extinction.",
        rating: 9.0,
        imageUrl: "https://cdn.myanimelist.net/images/anime/10/47347.jpg",
        episodeCount: 75,
        status: "completed" as const,
        popularity: 2500
    },
    {
        title: "Demon Slayer",
        genre: ["action", "supernatural", "historical"],
        description: "A young boy becomes a demon slayer to avenge his family and cure his sister who has been turned into a demon.",
        rating: 8.7,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg",
        episodeCount: 44,
        status: "ongoing" as const,
        popularity: 2200,
        airingDay: "Sunday"
    },
    {
        title: "My Hero Academia",
        genre: ["action", "superhero", "school"],
        description: "In a world where most people have superpowers, a powerless boy enrolls in a prestigious hero academy.",
        rating: 8.5,
        imageUrl: "https://cdn.myanimelist.net/images/anime/10/78745.jpg",
        episodeCount: 138,
        status: "ongoing" as const,
        popularity: 2100,
        airingDay: "Saturday"
    },
    {
        title: "One Piece",
        genre: ["action", "adventure", "comedy"],
        description: "Follow Monkey D. Luffy and his crew as they search for the ultimate treasure known as One Piece.",
        rating: 9.1,
        imageUrl: "https://cdn.myanimelist.net/images/anime/6/73245.jpg",
        episodeCount: 1000,
        status: "ongoing" as const,
        popularity: 3000,
        airingDay: "Sunday"
    },
    {
        title: "Jujutsu Kaisen",
        genre: ["action", "supernatural", "school"],
        description: "A high school student joins a secret organization of Jujutsu Sorcerers to kill a powerful Curse named Ryomen Sukuna.",
        rating: 8.6,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1171/109222.jpg",
        episodeCount: 24,
        status: "ongoing" as const,
        popularity: 1900,
        airingDay: "Friday"
    },
    {
        title: "Death Note",
        genre: ["psychological", "thriller", "supernatural"],
        description: "A high school student discovers a supernatural notebook that allows him to kill anyone by writing their name in it.",
        rating: 9.0,
        imageUrl: "https://cdn.myanimelist.net/images/anime/9/9453.jpg",
        episodeCount: 37,
        status: "completed" as const,
        popularity: 2400
    },
    {
        title: "Chainsaw Man",
        genre: ["action", "supernatural", "gore"],
        description: "A young man becomes a devil hunter to pay off his father's debt, merging with his pet devil Pochita.",
        rating: 8.8,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1806/126216.jpg",
        episodeCount: 12,
        status: "ongoing" as const,
        popularity: 1800,
        airingDay: "Tuesday"
    },
    {
        title: "Mob Psycho 100",
        genre: ["comedy", "supernatural", "slice of life"],
        description: "A psychic middle schooler tries to live a normal life while dealing with his incredible powers.",
        rating: 8.9,
        imageUrl: "https://cdn.myanimelist.net/images/anime/8/80356.jpg",
        episodeCount: 37,
        status: "completed" as const,
        popularity: 1600
    },
    {
        title: "Hunter x Hunter",
        genre: ["action", "adventure", "fantasy"],
        description: "A young boy searches for his father who left him to become a Hunter, an elite class with a license to go anywhere.",
        rating: 9.1,
        imageUrl: "https://cdn.myanimelist.net/images/anime/11/33657.jpg",
        episodeCount: 148,
        status: "completed" as const,
        popularity: 2300
    },
    {
        title: "Spy x Family",
        genre: ["comedy", "action", "slice of life"],
        description: "A spy must create a fake family to complete a mission, unaware that his wife is an assassin and daughter is a telepath.",
        rating: 8.7,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1441/122795.jpg",
        episodeCount: 25,
        status: "ongoing" as const,
        popularity: 1700,
        airingDay: "Saturday"
    },
    {
        title: "Fullmetal Alchemist: Brotherhood",
        genre: ["action", "adventure", "drama"],
        description: "Two brothers use alchemy to try to resurrect their mother, but the ritual goes wrong and they must find the Philosopher's Stone.",
        rating: 9.5,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1223/96541.jpg",
        episodeCount: 64,
        status: "completed" as const,
        popularity: 2700
    },
    {
        title: "One Punch Man",
        genre: ["action", "comedy", "superhero"],
        description: "A superhero who can defeat any enemy with a single punch struggles with the mundane problems this power brings.",
        rating: 8.8,
        imageUrl: "https://cdn.myanimelist.net/images/anime/12/76049.jpg",
        episodeCount: 24,
        status: "ongoing" as const,
        popularity: 2100,
        airingDay: "Wednesday"
    },
    {
        title: "Bleach",
        genre: ["action", "supernatural", "shounen"],
        description: "A teenager gains the powers of a Soul Reaper and must protect the living world from evil spirits.",
        rating: 8.2,
        imageUrl: "https://cdn.myanimelist.net/images/anime/3/40451.jpg",
        episodeCount: 366,
        status: "ongoing" as const,
        popularity: 2200,
        airingDay: "Monday"
    },
    {
        title: "Violet Evergarden",
        genre: ["drama", "slice of life", "military"],
        description: "A former soldier works as an Auto Memory Doll, writing letters for others while learning about emotions.",
        rating: 8.5,
        imageUrl: "https://cdn.myanimelist.net/images/anime/3/88097.jpg",
        episodeCount: 13,
        status: "completed" as const,
        popularity: 1500
    },
    {
        title: "Haikyuu!!",
        genre: ["sports", "school", "comedy"],
        description: "A short boy joins his high school volleyball team and aims to become like his idol, the 'Little Giant'.",
        rating: 8.7,
        imageUrl: "https://cdn.myanimelist.net/images/anime/7/76014.jpg",
        episodeCount: 85,
        status: "completed" as const,
        popularity: 1800
    }
];

/**
 * Seed the database with sample anime data
 */
export async function seedDatabase(): Promise<void> {
    try {
        console.log('🌱 Starting database seeding...');

        // Connect to database
        await connectDB();

        // Check if data already exists
        const existingCount = await Anime.countDocuments();
        if (existingCount > 0) {
            console.log(`📊 Database already has ${existingCount} anime entries. Skipping seed.`);
            return;
        }

        // Insert sample data
        console.log('📝 Inserting sample anime data...');
        const insertedAnime = await Anime.insertMany(sampleAnimeData);

        console.log(`✅ Successfully seeded database with ${insertedAnime.length} anime entries`);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        throw error;
    }
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<{
    total: number;
    ongoing: number;
    completed: number;
    genres: string[];
    averageRating: number;
}> {
    try {
        await connectDB();

        const total = await Anime.countDocuments();
        const ongoing = await Anime.countDocuments({ status: 'ongoing' });
        const completed = await Anime.countDocuments({ status: 'completed' });

        // Get all unique genres
        const genreAggregation = await Anime.aggregate([
            { $unwind: '$genre' },
            { $group: { _id: '$genre' } },
            { $sort: { _id: 1 } }
        ]);
        const genres = genreAggregation.map(item => item._id);

        // Calculate average rating
        const ratingAggregation = await Anime.aggregate([
            { $group: { _id: null, avgRating: { $avg: '$rating' } } }
        ]);
        const averageRating = ratingAggregation[0]?.avgRating || 0;

        return {
            total,
            ongoing,
            completed,
            genres,
            averageRating: Math.round(averageRating * 10) / 10
        };
    } catch (error) {
        console.error('❌ Error getting database stats:', error);
        throw error;
    }
}