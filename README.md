# User Role Management System with RBAC

A comprehensive fullstack application for managing users, roles, and permissions with Role-Based Access Control (RBAC). Built with Node.js, Express, PostgreSQL, Sequelize, and SvelteKit.

## Features

- ✅ Complete user authentication (login, register, JWT tokens)
- ✅ Role-Based Access Control (RBAC) with granular permissions
- ✅ User management (CRUD operations, activate/deactivate)
- ✅ Role management with permission assignment
- ✅ Permission management grouped by modules
- ✅ Comprehensive audit logging for all actions
- ✅ Soft delete support for users
- ✅ Complete Swagger API documentation
- ✅ Database migrations and seeders with Sequelize
- ✅ Secure password hashing with bcrypt
- ✅ Input validation on frontend and backend
- ✅ Responsive UI with TailwindCSS
- ✅ Real-time token refresh mechanism

## Tech Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Database**: PostgreSQL 15+
- **ORM**: Sequelize with Sequelize CLI
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Documentation**: Swagger (swagger-ui-express, swagger-jsdoc)
- **Security**: helmet, cors

### Frontend
- **Framework**: SvelteKit (latest)
- **Styling**: TailwindCSS
- **HTTP Client**: Axios
- **Routing**: SvelteKit built-in routing

## Project Structure

```
svelte-user-role-management/
├── backend/
│   ├── config/              # Configuration files
│   ├── models/              # Sequelize models
│   ├── migrations/          # Database migrations (8 files)
│   ├── seeders/             # Database seeders (4 files)
│   ├── controllers/         # Request handlers
│   ├── services/            # Business logic
│   ├── middlewares/         # Express middlewares
│   ├── routes/              # API routes
│   ├── utils/               # Utility functions
│   ├── docs/                # Swagger documentation
│   ├── .sequelizerc         # Sequelize CLI configuration
│   ├── .env.example         # Environment variables template
│   ├── app.js               # Express app setup
│   ├── server.js            # Server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api/         # API client functions
│   │   │   ├── stores/      # Svelte stores
│   │   │   ├── utils/       # Utility functions
│   │   │   └── components/  # Reusable components
│   │   └── routes/          # SvelteKit routes
│   ├── static/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Database Schema

### Tables
1. **users** - User accounts with soft delete support
2. **roles** - User roles (Super Admin, Admin, Manager, User)
3. **permissions** - Granular permissions grouped by modules
4. **user_roles** - Many-to-many relationship between users and roles
5. **role_permissions** - Many-to-many relationship between roles and permissions
6. **audit_logs** - Complete audit trail of all system actions

## Prerequisites

- Node.js v18 or higher
- PostgreSQL 15 or higher
- npm or yarn

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd svelte-user-role-management
```

### 2. Database Setup

Create a PostgreSQL database:

```bash
createdb user_role_management
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
# Update database credentials, JWT secrets, etc.
nano .env
```

#### Environment Variables (.env)

```env
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=user_role_management
DB_USER=postgres
DB_PASSWORD=your_password
DB_DIALECT=postgres

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Other
BCRYPT_ROUNDS=12

# Swagger
SWAGGER_ENABLED=true
```

### 4. Run Database Migrations

```bash
npm run migrate
```

This will create all database tables with proper constraints and indexes.

### 5. Seed the Database

```bash
npm run seed
```

This will:
- Create all default permissions
- Create 4 default roles (Super Admin, Admin, Manager, User)
- Assign permissions to roles
- Create a super admin user

**Default Super Admin Credentials:**
- Username: `superadmin`
- Email: `superadmin@example.com`
- Password: `SuperAdmin123!`

### 6. Start the Backend Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The backend API will be available at `http://localhost:5000`

### 7. Access Swagger API Documentation

Open your browser and navigate to:
```
http://localhost:5000/api-docs
```

### 8. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env if needed
nano .env
```

### 9. Start the Frontend

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Database Commands

### Migrations

```bash
# Run all pending migrations
npm run migrate

# Check migration status
npm run migrate:status

# Undo last migration
npm run migrate:undo

# Undo all migrations
npm run migrate:undo:all
```

### Seeders

```bash
# Run all seeders
npm run seed

# Undo all seeders
npm run seed:undo

# Reset database (undo all migrations and seeders, then rerun)
npm run db:reset
```

## Default Roles and Permissions

### Roles

1. **Super Admin** - Full system access with all permissions
2. **Admin** - Access to most features except permission management
3. **Manager** - Limited administrative capabilities
4. **User** - Basic user access

### Permission Modules

- **users** - User management (create, read, update, delete, activate, deactivate, assign-role)
- **roles** - Role management (create, read, update, delete, assign-permission)
- **permissions** - Permission management (create, read, update, delete)
- **audit** - Audit log access (read, export)
- **dashboard** - Dashboard access (view, stats)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/change-password` - Change password

### Users Management
- `GET /api/users` - Get all users (with pagination and filters)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Soft delete user
- `PUT /api/users/:id/activate` - Activate user
- `PUT /api/users/:id/deactivate` - Deactivate user
- `POST /api/users/:id/assign-role` - Assign role to user
- `DELETE /api/users/:id/remove-role/:roleId` - Remove role from user
- `GET /api/users/:id/roles` - Get user's roles
- `GET /api/users/:id/permissions` - Get user's effective permissions

### Roles Management
- `GET /api/roles` - Get all roles
- `GET /api/roles/:id` - Get role by ID
- `POST /api/roles` - Create new role
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role
- `POST /api/roles/:id/assign-permission` - Assign permission to role
- `DELETE /api/roles/:id/remove-permission/:permissionId` - Remove permission
- `GET /api/roles/:id/permissions` - Get role's permissions
- `GET /api/roles/:id/users` - Get users with this role

### Permissions Management
- `GET /api/permissions` - Get all permissions
- `GET /api/permissions/:id` - Get permission by ID
- `POST /api/permissions` - Create new permission
- `PUT /api/permissions/:id` - Update permission
- `DELETE /api/permissions/:id` - Delete permission

### Audit Logs
- `GET /api/audit-logs` - Get audit logs with filters
- `GET /api/audit-logs/:id` - Get specific audit log

## Security Features

- **Password Hashing**: Bcrypt with cost factor 12
- **JWT Authentication**: Secure token-based authentication
- **SQL Injection Prevention**: Sequelize parameterized queries
- **XSS Prevention**: Input sanitization
- **CORS Protection**: Configured CORS policies
- **Security Headers**: Helmet.js integration
- **Input Validation**: Both frontend and backend validation
- **Soft Deletes**: User data preserved with paranoid mode

## Development

### Creating New Migrations

```bash
npx sequelize-cli migration:generate --name your-migration-name
```

### Creating New Seeders

```bash
npx sequelize-cli seed:generate --name your-seeder-name
```

## Production Deployment

### Backend Deployment

Recommended platforms:
- Railway
- Render
- Heroku
- AWS/Google Cloud/Azure VPS

Steps:
1. Set all environment variables on the platform
2. Run migrations: `npm run migrate`
3. Run seeders: `npm run seed`
4. Start the application: `npm start`

### Frontend Deployment

Recommended platforms:
- Vercel
- Netlify
- Cloudflare Pages

### Database

Recommended managed PostgreSQL services:
- Supabase
- Neon
- AWS RDS
- Railway PostgreSQL

## License

MIT

## Support

For issues and questions, please open an issue on the GitHub repository.

---

Built with ❤️ using Node.js, Express, PostgreSQL, Sequelize, and SvelteKit
