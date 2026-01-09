# ERP System

A comprehensive Enterprise Resource Planning (ERP) system built with modern web technologies. 

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/UI
- **Database**: PostgreSQL
- **ORM**: Prisma ORM
- **Authentication**: Session-based with cookies

## Features

- **User Management**: Role-based access control (Super Admin, Sub Admin, Normal User)
- **Client Management**: Client groups, statements, work orders
- **Supplier Management**: Supplier payments, product tracking
- **Product & Inventory**: Categories, brands, stock management
- **Purchase Orders**: Create and track purchase orders
- **Invoicing**: Cash and credit sales, payment tracking
- **Staff/HR**: Attendance, salary payments, departments
- **Dashboard**: Real-time statistics and analytics

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd erp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database - PostgreSQL connection string
   DATABASE_URL="postgresql://postgres:password@localhost:5432/erp_db?schema=public"
   
   # Session secret for authentication
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   
   # Node environment
   NODE_ENV="development"
   ```

4. **Setup the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed the database with initial data
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

### Default Login Credentials

- **Email**: admin@erp.com
- **Password**: admin123

## Database Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema changes to database |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:seed` | Seed database with initial data |
| `npm run db:studio` | Open Prisma Studio GUI |

## Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Protected dashboard pages
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── layout/            # Layout components (Sidebar, Header)
│   │   ├── providers/         # Context providers
│   │   └── ui/                # Shadcn/UI components
│   ├── actions/               # Server actions
│   ├── lib/                   # Utilities and helpers
│   │   ├── auth.ts           # Authentication utilities
│   │   ├── db.ts             # Prisma client
│   │   ├── constants.ts      # App constants
│   │   └── validations/      # Zod schemas
│   └── types/                 # TypeScript types
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed script
└── public/                    # Static assets
```

## Role Permissions

| Feature | Super Admin | Sub Admin | Normal User |
|---------|-------------|-----------|-------------|
| Dashboard | ✅ | ✅ | ✅ |
| Clients | Full | Full | View + Create |
| Suppliers | Full | Full | View only |
| Products | Full | Full | View only |
| Stock | Full | Full | View only |
| Invoices | Full | Full | View + Create |
| Purchases | Full | Full | ❌ |
| Expenses | Full | Full | ❌ |
| Staff | Full | Limited | ❌ |
| Settings | Full | View only | ❌ |
| Users | Full | View only | ❌ |

## Development

```bash
# Run development server
npm run dev

# Run linting
npm run lint

# Build for production
npm run build

# Start production server
npm run start
```

## License

Private - All rights reserved.
