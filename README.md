# AI Collaboration Platform

A modern web application for AI researchers, developers, product managers, and investors to collaborate on research, ideas, projects, and investment proposals.

## Features

- 🔐 **User Authentication** - Secure registration and login with role-based access
- 👥 **User Roles** - Support for Researchers, Developers, Product Managers, and Investors
- 📝 **Blog Posts** - Create and share research, ideas, projects, and investment proposals
- 💬 **Comments & Discussions** - Engage with posts through comments and threaded discussions
- 🤝 **Collaboration Requests** - Request to collaborate on projects and proposals
- ❤️ **Likes & Engagement** - Like posts and comments to show appreciation
- 🔍 **Search & Filter** - Find content by category, search terms, and filters
- 📊 **User Profiles** - View user profiles with stats and activity
- 🎨 **Modern UI** - Beautiful, responsive design with gradient themes

## Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database (better-sqlite3)
- **JWT** authentication
- **bcryptjs** for password hashing

### Frontend
- **React** with React Router
- **Axios** for API calls
- **CSS3** with modern styling

## Installation

1. **Install dependencies:**
```bash
npm run install-all
```

Or separately:
```bash
# Backend dependencies
npm install

# Frontend dependencies
cd client && npm install
```

2. **Set up environment variables:**
Create a `.env` file in the root directory:
```
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

3. **Start the application:**

For development (runs both server and client):
```bash
npm run dev
```

Or separately:
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

4. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Project Structure

```
ai-collaboration-platform/
├── server/
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── models/          # Database models
│   ├── database.js      # Database setup
│   └── index.js         # Server entry point
├── client/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── contexts/    # React contexts
│   │   └── utils/       # Utility functions
│   └── public/
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (with filters)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile

### Posts
- `GET /api/posts` - Get all posts (with filters)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post

### Comments
- `GET /api/comments/post/:postId` - Get comments for post
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like/unlike comment

### Collaborations
- `GET /api/collaborations/post/:postId` - Get collaborations for post
- `POST /api/collaborations` - Request collaboration
- `PUT /api/collaborations/:id` - Update collaboration status
- `GET /api/collaborations/my-requests` - Get user's collaboration requests

## User Roles

- **Researcher** 🔬 - Share research findings and academic work
- **Developer** 💻 - Share projects, code, and technical insights
- **Product Manager** 📊 - Share product proposals and management insights
- **Investor** 💰 - Share investment opportunities and proposals

## Post Categories

- **Research** 🔬 - Research papers, findings, and academic content
- **Idea** 💡 - New ideas and concepts
- **Project** 🚀 - Project proposals and updates
- **Investment** 💰 - Investment opportunities and proposals
- **Discussion** 💬 - General discussions and questions

## Development

The application uses:
- **Concurrently** to run both server and client in development
- **Nodemon** for automatic server restarts
- **React Scripts** for frontend development

## Future Enhancements

- [ ] Real-time notifications
- [ ] File uploads for attachments
- [ ] Advanced search with filters
- [ ] Email notifications
- [ ] Rich text editor for posts
- [ ] User following system
- [ ] Activity feed
- [ ] Project milestones and tracking

## License

ISC
