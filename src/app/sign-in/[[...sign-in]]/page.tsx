import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
            AnimeVerse
          </h1>
          <p className="text-gray-400 mt-2">
            Welcome back! Sign in to access your personalized recommendations.
          </p>
        </div>
        <SignIn 
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "bg-dark-200/50 backdrop-blur-lg border border-gray-700/50 shadow-2xl",
            }
          }}
        />
      </div>
    </div>
  );
}