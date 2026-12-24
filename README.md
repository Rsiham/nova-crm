# NovaCRM

![CI](https://github.com/Rsiham/nova-crm/actions/workflows/ci.yml/badge.svg)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2.1-green)
![React](https://img.shields.io/badge/React-TypeScript-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)

## Overview

NovaCRM is a full-stack Customer Relationship Management
application designed for small businesses and digital agencies.

It provides a centralized workspace for managing customer
relationships, sales opportunities, daily tasks and business
performance.

This portfolio project demonstrates end-to-end software
development, from database design and REST API implementation
to frontend development, security, testing, containerization
and continuous integration.


## Live Demo

- Application: https://novacrm-frontend.onrender.com
- Demo email: demo@novacrm.example
- Password: Available upon request
- Access: Read-only recruiter account
- Hosting: Render and Neon PostgreSQL

Explore 68 fictional business records across all CRM modules.

Write operations are restricted by backend authorization.

Note: The initial request may take one to two minutes
because of Render's free-tier cold start.

## Application Preview

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Contacts

![Contacts](docs/screenshots/contacts.png)

### Companies

![Companies](docs/screenshots/companies.png)

### Sales Pipeline

![Sales Pipeline](docs/screenshots/pipeline.png)

### Tasks

![Tasks](docs/screenshots/tasks.png)

### Analytics

![Analytics](docs/screenshots/analytics.png)

### Settings

![Settings](docs/screenshots/settings.png)

### Authentication

![Authentication](docs/screenshots/login.png)

## Key Features

| Module | Features |
|---|---|
| Dashboard | Business KPIs, sales charts, recent activities and upcoming tasks |
| Contacts | CRUD operations, search, filtering and company relationships |
| Companies | Company management and associated customer records |
| Sales Pipeline | Kanban board, drag-and-drop, opportunity tracking and sales stages |
| Tasks | Priorities, deadlines, status tracking and linked business records |
| Analytics | Win rate, sales forecasts, performance indicators and CSV export |
| Settings | Workspace configuration and role-based access |
| Authentication | JWT authentication, BCrypt and protected routes |

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Recharts
- Lucide React
- CSS
- ESLint

### Backend

- Java 21 LTS
- Spring Boot 4.2.1
- Spring MVC
- Spring Security
- Spring Data JPA
- Hibernate
- Jakarta Bean Validation
- Maven Wrapper

### Database

- PostgreSQL 17
- Flyway database migrations
- Relational data modeling
- Foreign keys and integrity constraints

### DevOps and Quality

- Docker and Docker Compose
- Multi-stage Docker builds
- Nginx reverse proxy
- GitHub Actions
- JUnit and Mockito
- ESLint and TypeScript validation

## System Architecture

```mermaid
flowchart TD
    A[Web Browser] --> B[React and TypeScript]
    B --> C[Nginx Reverse Proxy]
    C -->|REST API / JSON / JWT| D[Spring Security]
    D --> E[REST Controllers]
    E --> F[Business Services]
    F --> G[Spring Data JPA / Hibernate]
    G --> H[(PostgreSQL 17)]
    I[Flyway] --> H
```

NovaCRM follows a layered monolithic backend architecture
with a separate React frontend.

The backend separates HTTP controllers, business logic,
data access, DTOs and exception handling.

Docker Compose orchestrates three services:

- Frontend: React application served by Nginx.
- Backend: Spring Boot REST API.
- Database: PostgreSQL with persistent storage.

## Data Model

```mermaid
erDiagram
    COMPANY ||--o{ CONTACT : has
    COMPANY o|--o{ OPPORTUNITY : associated_with
    CONTACT o|--o{ OPPORTUNITY : associated_with
    COMPANY o|--o{ TASK : associated_with
    CONTACT o|--o{ TASK : associated_with
    OPPORTUNITY o|--o{ TASK : associated_with
```

Business rules protect relationships between contacts,
companies, opportunities and tasks.

## REST API

| Endpoint | Purpose |
|---|---|
| POST /api/auth/login | Authenticate a user |
| GET /api/auth/me | Retrieve authenticated user |
| /api/contacts | Contact management |
| /api/companies | Company management |
| /api/opportunities | Sales opportunity management |
| /api/tasks | Task management |
| GET /api/dashboard | Dashboard metrics |
| GET /api/analytics | Business analytics |
| /api/settings | Workspace settings |

The API uses JSON, HTTP status codes, DTO validation
and centralized exception handling.

## Getting Started

### Prerequisites

- Git
- Docker
- Docker Compose
- OpenSSL
- Python 3

### 1. Clone the repository

```bash
git clone https://github.com/Rsiham/nova-crm.git
cd nova-crm
```

### 2. Configure environment variables

For a new installation, generate local secrets:

```bash
umask 077
printf 'DB_PASSWORD=%s\nJWT_SECRET=%s\n' \
  "$(openssl rand -hex 24)" \
  "$(openssl rand -hex 32)" > .env
```

The `.env.example` file documents the required variables.

Never commit the generated `.env` file.
Keep the same database password when restarting an existing
installation.

### 3. Build and start the application

```bash
docker compose up -d --build
docker compose ps
```

Flyway initializes the database schema automatically.

### 4. Create a local administrator

```bash
python3 scripts/bootstrap_admin.py
```

Enter your email and password when prompted.
Stop the temporary container with Ctrl+C after initialization.

### 5. Generate optional demo data

```bash
docker compose run --rm --no-deps \
  -e SPRING_PROFILES_ACTIVE=prod,demo \
  backend
```

Wait for the demo initialization message, then stop the
temporary container with Ctrl+C.

The initializer creates fictional business records only when
the business tables are empty.

### 6. Open the application

http://localhost:3000

Sign in using the administrator account created during
initialization.

### Stop the application

```bash
docker compose down
```

Database records are preserved in a Docker volume.

## Demo Dataset

The optional demo profile generates 68 fictional records.

| Entity | Count |
|---|---:|
| Companies | 8 |
| Contacts | 20 |
| Opportunities | 15 |
| Tasks | 25 |

The dataset includes:

- CAD 130,000 in open sales opportunities.
- CAD 47,500 in won opportunities.
- 9 open deals.
- 11 completed tasks.

All demo records are fictional and intended for
portfolio demonstrations.

## Security

- JWT-based stateless authentication.
- BCrypt password hashing.
- ADMIN, USER and DEMO roles.
- Read-only recruiter access.
- Protected frontend routes.
- Server-side request validation.
- Environment-based secret management.
- Configurable CORS policy.
- Separate local and production configurations.
- Explicit bootstrap and demo profiles.
- Database and backend ports are not published to the host
  in the Docker Compose configuration.

This project is publicly deployed for portfolio demonstration using fictional data.
Additional security hardening would be required before
public production deployment.

## Testing and Continuous Integration

The project includes targeted automated backend tests
covering business services, authentication, JWT handling
and API security.

Run the targeted backend tests:

```bash
cd backend
./mvnw '-Dtest=*ServiceTest,SecurityIntegrationTest' test
```

Run frontend quality checks:

```bash
cd frontend
npm ci
npm run lint
npm run build
```

GitHub Actions automatically runs:

1. Backend tests and Maven build.
2. Frontend linting and production build.
3. Docker image builds.

## Project Structure

```text
nova-crm/
├── backend/
│   ├── src/main/java/
│   ├── src/main/resources/
│   ├── src/test/
│   └── Dockerfile
├── frontend/
│   ├── src/components/
│   ├── src/context/
│   ├── src/pages/
│   ├── src/services/
│   ├── src/types/
│   ├── nginx.conf
│   └── Dockerfile
├── docs/
├── .github/workflows/
├── .env.example
├── compose.yaml
└── README.md
```

## Engineering Decisions

- Layered architecture for separation of concerns.
- DTOs to separate API contracts from persistence entities.
- Flyway for version-controlled database migrations.
- Lazy-loaded React pages to reduce the initial bundle size.
- Docker Compose for reproducible local environments.
- In-memory JWT storage instead of persistent browser storage.
- Automated quality checks on every push to the main branch.

## Current Scope and Future Improvements

The core CRM features are deployed on Render with Neon PostgreSQL.

Potential improvements include:

- PostgreSQL integration tests.
- Frontend automated tests.
- API documentation with OpenAPI.
- Refresh token management.
- Login rate limiting.
- Audit logging.
- Production monitoring and operational hardening.

## Author

**Siham Rafai**

Software Developer | Mobile & Full-Stack

Montreal, Quebec, Canada

GitHub: https://github.com/Rsiham

Personal portfolio project developed to demonstrate
full-stack engineering and software development practices.
