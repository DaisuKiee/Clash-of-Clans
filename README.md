# Always Filipino - Clash of Clans Community Portal

A modern, fully responsive Clash of Clans community website for **Always Filipino** - a proud Filipino gaming community that manages and showcases multiple Clash of Clans clans under one unified organization.

## About Always Filipino

Always Filipino is a Filipino Clash of Clans community that unites multiple clans under one banner. This website serves as the central hub for the community, providing clan information, player statistics, war tracking, and community engagement features.

## Features

- **Single Organization Platform**: Built exclusively for Always Filipino community
- **Clan Tag Registration**: Register clans by entering their Clash of Clans tag - data auto-synced from official API
- **Main Clan Designation**: Mark one clan as the primary/main clan with others as extensions
- **Official API Integration**: Real-time data from Supercell's Clash of Clans API
- **Player Profiles**: Detailed player statistics, troops, heroes, and progression
- **Clan War Center**: Track current wars, CWL, and war history
- **Clan Capital**: Showcase Clan Capital progress and raid statistics
- **Leaderboards**: Community rankings by trophies, donations, war stars, and more
- **Admin Dashboard**: Protected administration panel for clan registration and synchronization
- **Game-Inspired Design**: Authentic Clash of Clans visual theme with Filipino pride

## Technology Stack

### Frontend
- React.js with Vite
- React Router for navigation
- Tailwind CSS with custom Always Filipino theme
- Axios for API requests
- Lucide React for icons

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT authentication
- Node-cache for API response caching
- Node-cron for automated synchronization
- Axios for Clash of Clans API integration

## Project Structure

```
coc/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── layouts/     # Layout components
│   │   ├── services/    # API service layer
│   │   ├── hooks/       # Custom React hooks
│   │   ├── utils/       # Utility functions
│   │   └── assets/      # Static assets
│   └── public/
│       └── assets/      # Game artwork and images
├── server/              # Express backend
│   └── src/
│       ├── models/      # Mongoose models
│       ├── routes/      # Express routes
│       ├── scripts/     # Database seed and utilities
│       ├── controllers/ # Route controllers
│       ├── services/    # Business logic
│       ├── middleware/  # Express middleware
│       ├── config/      # Configuration files
│       └── utils/       # Utility functions
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- Clash of Clans API Token from [Supercell Developer Portal](https://developer.clashofclans.com/)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure your environment variables in `.env`:
   - Set your MongoDB URI
   - Add your Clash of Clans API token
   - Configure JWT secret
   - Adjust sync intervals as needed

5. Start the development server:
   ```bash
   npm run dev
   ```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Getting a Clash of Clans API Token

1. Visit [Supercell Developer Portal](https://developer.clashofclans.com/)
2. Create an account or log in
3. Create a new API key
4. Use your server's public IP address (or localhost for development)
5. Copy the token to your `.env` file

## API Integration

The application integrates with the official Clash of Clans API:

- Base URL: `https://api.clashofclans.com/v1`
- Authentication: Bearer token
- Rate limiting and caching implemented
- Automatic data synchronization

### Key Endpoints Used:
- `/clans/{clanTag}` - Clan information
- `/clans/{clanTag}/members` - Clan members
- `/players/{playerTag}` - Player details
- `/clans/{clanTag}/currentwar` - Current war data
- `/clans/{clanTag}/warlog` - War history
- `/clans/{clanTag}/currentwar/leaguegroup` - CWL data
- `/clans/{clanTag}/capitalraidseasons` - Clan Capital raids

## Asset Management

Place game artwork in the appropriate directories under `client/public/assets/`:

- `/heroes/` - Hero images
- `/troops/` - Troop images
- `/spells/` - Spell images
- `/buildings/town-halls/` - Town Hall images
- `/buildings/builder-halls/` - Builder Hall images
- `/buildings/clan-capital/` - Clan Capital district images
- `/leagues/` - League badge images
- `/clan-badges/` - Clan badge images
- `/backgrounds/` - Background images

**Important**: Ensure all assets are properly licensed or fall under Supercell's fan content policy.

## Admin Access

Default admin setup will be created on first run. Access the admin panel at `/admin` after creating an administrator account.

## Data Synchronization

- Clan data syncs automatically based on `SYNC_INTERVAL_MINUTES`
- War data syncs more frequently based on `SYNC_WAR_INTERVAL_MINUTES`
- Manual sync available through the admin panel
- Cached responses reduce API calls and improve performance

## Development Guidelines

- Follow the modular component structure
- Use proper loading states and error handling
- Maintain the Clash of Clans visual theme
- Keep API tokens secure (never expose in frontend)
- Test responsive design on mobile devices
- Implement proper SEO for public pages

## Deployment

### Backend Deployment
- Set `NODE_ENV=production`
- Use a process manager like PM2
- Configure MongoDB Atlas for cloud database
- Set up proper logging and monitoring

### Frontend Deployment
- Build the production bundle: `npm run build`
- Deploy to Vercel, Netlify, or similar platform
- Configure environment variables for API endpoint

## License

This project is for educational and community purposes. All Clash of Clans assets and intellectual property belong to Supercell. Follow their [Fan Content Policy](https://supercell.com/en/fan-content-policy/).

## Support

For issues or questions, please open an issue in the repository.
