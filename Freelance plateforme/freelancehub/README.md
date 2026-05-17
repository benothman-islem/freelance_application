# FreelanceHub

A modern, professional freelance marketplace platform built with Next.js, React, TypeScript, and Tailwind CSS.

## Features

### For Clients
- **Project Posting**: Guided form to create detailed project listings
- **Talent Search**: Advanced filters for skills, experience, budget, and ratings
- **Contract Management**: Comprehensive dashboard for managing contracts
- **Secure Payments**: Escrow-based payment system

### For Freelancers
- **Professional Profile**: Showcase skills, bio, experience, and ratings
- **Job Search**: Personalized recommendations and advanced search
- **Portfolio**: Online showcase for projects and work samples
- **Earnings Tracking**: Simple invoicing and earnings management

### For Enterprises
- **Team Management**: Organize freelancers into teams
- **Multi-Project Dashboard**: Oversee multiple projects simultaneously
- **Advanced Analytics**: Performance, costs, and progress reporting
- **Centralized Control**: Manage contracts, payments, and tasks

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **Payments**: Stripe integration
- **Real-time**: Socket.io for messaging
- **Charts**: Recharts for analytics

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd freelancehub
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

4. Create environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3001
DATABASE_URL="file:./dev.db"
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Project Structure

```
freelancehub/
├── src/
│   ├── app/                 # Next.js app router
│   │   ├── api/            # API routes
│   │   ├── auth/           # Authentication pages
│   │   ├── dashboard/      # Dashboard pages
│   │   └── ...
│   ├── components/         # Reusable components
│   │   ├── dashboard/     # Dashboard components
│   │   └── ...
│   ├── lib/               # Utility functions
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── prisma.ts      # Database client
│   │   └── ...
│   └── types/             # TypeScript types
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── migrations/        # Database migrations
└── public/                # Static assets
```

## User Roles

### Client
- Post projects with detailed requirements
- Browse and hire freelancers
- Manage contracts and payments
- Track project progress

### Freelancer
- Create professional profile
- Apply to projects
- Manage portfolio
- Track earnings and invoices

### Enterprise
- Post multiple projects
- Manage teams of freelancers
- Access advanced analytics
- Centralized billing and reporting

## API Routes

- `POST /api/auth/register` - User registration
- `GET /api/auth/[...nextauth]` - NextAuth handlers
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/freelancers` - List freelancers
- `POST /api/proposals` - Submit proposal

## Database Schema

The application uses the following main entities:

- **User**: Clients, freelancers, and enterprises
- **Project**: Job postings with requirements
- **Proposal**: Freelancer applications to projects
- **Contract**: Agreements between clients and freelancers
- **Payment**: Transaction records with escrow
- **Review**: Ratings and feedback
- **Message**: Real-time communication

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email support@freelancehub.com or join our Discord community.