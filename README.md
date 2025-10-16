# AnimeVerse Recommendation System

A modern anime recommendation system built with Next.js 13+, TypeScript, and MongoDB. Features personalized recommendations, watchlist management, and a beautiful anime-themed UI.

## Features

- 🎌 **Personalized Recommendations** - AI-powered anime suggestions based on your preferences
- 📚 **Watchlist Management** - Track your anime with different statuses (Plan to Watch, Watching, Completed)
- 🔍 **Advanced Search & Filtering** - Find anime by genre, rating, status, and more
- 📱 **Responsive Design** - Beautiful anime-themed UI that works on all devices
- 🔐 **Secure Authentication** - User management powered by Clerk
- ⚡ **Real-time Updates** - Dynamic content loading without page reloads

## Tech Stack

- **Frontend**: Next.js 13+ (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS with custom anime theme
- **Authentication**: Clerk
- **Database**: MongoDB with Mongoose ODM
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB database
- Clerk account for authentication

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd anime-recommendation-system
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your actual values:

- `MONGODB_URI`: Your MongoDB connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Your Clerk publishable key
- `CLERK_SECRET_KEY`: Your Clerk secret key

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/               # API endpoints
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components
│   ├── sections/         # Page sections
│   └── providers/        # Context providers
├── lib/                  # Utility functions and configurations
│   ├── models/           # Database models
│   ├── utils/            # Helper functions
│   └── mongodb.ts        # Database connection
└── types/                # TypeScript type definitions
```

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
