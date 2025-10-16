# AnimeVerse Setup Guide

## Authentication and Database Configuration

This guide will help you set up Clerk authentication and MongoDB for the AnimeVerse application.

### 1. Clerk Authentication Setup

1. **Create a Clerk Account**
   - Go to [https://dashboard.clerk.com](https://dashboard.clerk.com)
   - Sign up for a free account
   - Create a new application

2. **Get Your Clerk Keys**
   - In your Clerk dashboard, go to "API Keys"
   - Copy your "Publishable Key" and "Secret Key"

3. **Update Environment Variables**
   - Open your `.env` file
   - Replace the placeholder values:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_actual_publishable_key_here
   CLERK_SECRET_KEY=sk_test_your_actual_secret_key_here
   ```

### 2. MongoDB Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use the default connection string:
   ```env
   MONGODB_URI=mongodb://localhost:27017/anime-recommendation-system
   ```

#### Option B: MongoDB Atlas (Recommended)
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update your `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/anime-recommendation-system?retryWrites=true&w=majority
   ```

### 3. Verify Setup

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Test authentication:**
   - Visit `http://localhost:3000`
   - Try signing up/signing in
   - Check that the user profile appears in the header

3. **Test database connection:**
   - Make a GET request to `http://localhost:3000/api/auth/test`
   - You should see a success response with your user ID and database status

### 4. Features Implemented

✅ **Clerk Authentication Provider**
- Custom styled authentication forms
- Anime-themed UI with dark mode
- Protected routes middleware

✅ **MongoDB Connection**
- Cached connection with error handling
- Connection status monitoring
- Proper cleanup utilities

✅ **Middleware Protection**
- Protected API routes requiring authentication
- Public routes for unauthenticated users
- Automatic redirects to sign-in page

✅ **Authentication Utilities**
- Helper functions for API route authentication
- Standardized error responses
- User access validation

### 5. Next Steps

After completing the setup:
1. Test the authentication flow
2. Verify database connectivity
3. Proceed to implement the next task: "Create data models and database schemas"

### Troubleshooting

**Clerk Error: Invalid publishable key**
- Make sure you've replaced the placeholder keys with actual Clerk keys
- Ensure the keys start with `pk_test_` (publishable) and `sk_test_` (secret)

**MongoDB Connection Error**
- Check your MongoDB URI format
- Ensure MongoDB service is running (for local setup)
- Verify network access and credentials (for Atlas)

**Middleware Issues**
- Clear browser cache and cookies
- Check that middleware.ts is in the root directory
- Verify the matcher configuration in middleware.ts