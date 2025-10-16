// Script to seed the database with sample anime data
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

// Define Anime Schema (matching your model)
const AnimeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    genre: [{ type: String, required: true }],
    description: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 10 },
    imageUrl: { type: String, required: true },
    episodeCount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['ongoing', 'completed'], required: true },
    popularity: { type: Number, default: 0 },
    airingDay: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
}, {
    timestamps: true,
    collection: 'animes'
});

const Anime = mongoose.model('Anime', AnimeSchema);

// Sample anime data
const sampleAnimes = [
    {
        title: "Attack on Titan",
        genre: ["action", "drama", "fantasy"],
        description: "Humanity fights for survival against giant humanoid Titans in a walled city.",
        rating: 9.0,
        imageUrl: "https://cdn.myanimelist.net/images/anime/10/47347.jpg",
        episodeCount: 75,
        status: "completed",
        popularity: 95,
        airingDay: "Sunday"
    },
    {
        title: "Demon Slayer",
        genre: ["action", "supernatural", "historical"],
        description: "A young boy becomes a demon slayer to save his sister and avenge his family.",
        rating: 8.7,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg",
        episodeCount: 44,
        status: "ongoing",
        popularity: 92,
        airingDay: "Sunday"
    },
    {
        title: "My Hero Academia",
        genre: ["action", "superhero", "school"],
        description: "In a world where superpowers are common, a powerless boy dreams of becoming a hero.",
        rating: 8.5,
        imageUrl: "https://cdn.myanimelist.net/images/anime/10/78745.jpg",
        episodeCount: 138,
        status: "ongoing",
        popularity: 88,
        airingDay: "Saturday"
    },
    {
        title: "One Piece",
        genre: ["action", "adventure", "comedy"],
        description: "A young pirate searches for the ultimate treasure known as One Piece.",
        rating: 9.2,
        imageUrl: "https://cdn.myanimelist.net/images/anime/6/73245.jpg",
        episodeCount: 1000,
        status: "ongoing",
        popularity: 98,
        airingDay: "Sunday"
    },
    {
        title: "Death Note",
        genre: ["psychological", "thriller", "supernatural"],
        description: "A high school student discovers a supernatural notebook that kills anyone whose name is written in it.",
        rating: 9.0,
        imageUrl: "https://cdn.myanimelist.net/images/anime/9/9453.jpg",
        episodeCount: 37,
        status: "completed",
        popularity: 90,
    },
    {
        title: "Naruto",
        genre: ["action", "martial arts", "ninja"],
        description: "A young ninja seeks recognition and dreams of becoming the Hokage.",
        rating: 8.3,
        imageUrl: "https://cdn.myanimelist.net/images/anime/13/17405.jpg",
        episodeCount: 720,
        status: "completed",
        popularity: 94,
    },
    {
        title: "Dragon Ball Z",
        genre: ["action", "martial arts", "adventure"],
        description: "Goku and friends defend Earth against powerful enemies from across the universe.",
        rating: 8.8,
        imageUrl: "https://cdn.myanimelist.net/images/anime/1277/142600.jpg",
        episodeCount: 291,
        status: "completed",
        popularity: 96,
    },
    {
        title: "Spirited Away",
        genre: ["adventure", "family", "fantasy"],
        description: "A young girl enters a world ruled by gods and witches where humans are changed into beasts.",
        rating: 9.3,
        imageUrl: "https://cdn.myanimelist.net/images/anime/6/179/spirited_away.jpg",
        episodeCount: 1,
        status: "completed",
        popularity: 85,
    }
];

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Anime.deleteMany({});
        console.log('🧹 Cleared existing anime data');

        // Insert sample data
        const insertedAnimes = await Anime.insertMany(sampleAnimes);
        console.log(`✅ Successfully inserted ${insertedAnimes.length} anime records`);

        // Verify insertion
        const count = await Anime.countDocuments();
        console.log(`📊 Total anime records in database: ${count}`);

        // Show sample of inserted data
        const sampleRecord = await Anime.findOne();
        console.log('📝 Sample record:', {
            title: sampleRecord.title,
            genre: sampleRecord.genre,
            rating: sampleRecord.rating,
            status: sampleRecord.status
        });

        console.log('🎉 Database seeding completed successfully!');

    } catch (error) {
        console.error('❌ Database seeding failed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
    }
}

// Run the seeding
seedDatabase();