# AnimeVerse UI Components

This directory contains all the reusable UI components and layout components for the AnimeVerse application.

## Structure

```
components/
├── layout/           # Layout components (Header, Sidebar, MainContent)
├── ui/              # Reusable UI components
├── providers/       # Context providers (Clerk, etc.)
└── sections/        # Page-specific sections
```

## UI Components (`/ui`)

### AnimeCard
A reusable card component for displaying anime information.

**Features:**
- Rating display with star icon
- Genre tags with color coding
- Episode count and status badges
- Watchlist functionality
- Hover effects and animations
- Image error handling

**Usage:**
```tsx
<AnimeCard
  anime={animeData}
  onAddToWatchlist={handleAdd}
  onRemoveFromWatchlist={handleRemove}
  isInWatchlist={false}
  watchlistStatus="watching"
/>
```

### Button
Versatile button component with multiple variants and states.

**Variants:** `primary`, `secondary`, `accent`, `outline`, `ghost`, `danger`
**Sizes:** `sm`, `md`, `lg`

**Usage:**
```tsx
<Button variant="primary" size="lg" isLoading={false}>
  Click me
</Button>
```

### LoadingSpinner
Loading indicators and skeleton loaders.

**Components:**
- `LoadingSpinner` - Animated spinner with customizable size and color
- `AnimeCardSkeleton` - Skeleton loader for anime cards
- `AnimeGridSkeleton` - Grid of skeleton loaders

### ErrorState
Error handling components for different scenarios.

**Components:**
- `ErrorState` - Generic error display
- `NetworkErrorState` - Network connection errors
- `NotFoundErrorState` - 404 errors
- `AuthErrorState` - Authentication errors
- `EmptyState` - Empty content states

### SearchBar
Advanced search component with filtering capabilities.

**Features:**
- Real-time search input
- Genre filtering
- Rating filters
- Status and sorting options
- Search suggestions

## Layout Components (`/layout`)

### Header
Top navigation bar with search and user profile.

**Features:**
- Integrated search functionality
- User authentication display
- Quick actions dropdown
- Responsive design

### Sidebar
Collapsible navigation sidebar.

**Features:**
- Active state highlighting
- Mobile-responsive with overlay
- Authentication-based navigation
- Smooth animations

### MainContent
Content wrapper with proper spacing and responsive behavior.

## Styling

All components use:
- Tailwind CSS for styling
- Custom anime-themed color palette
- Responsive design patterns
- Dark theme with neon accents
- Smooth animations and transitions

## Testing

Visit `/test-components` to see all components in action and test their functionality.

## Development Notes

- All components are fully typed with TypeScript
- Components follow accessibility best practices
- Mobile-first responsive design approach
- Consistent with the anime theme and branding