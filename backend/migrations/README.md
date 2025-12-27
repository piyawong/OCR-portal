# Database Migrations

This directory contains SQL migration scripts for database schema changes.

## Running Migrations

### Option 1: Using psql (Recommended for existing data)

If you have existing data and want to preserve it, run the migration script manually:

```bash
# Connect to your PostgreSQL database
psql -h localhost -p 5432 -U your_username -d your_database_name -f migrations/001_folder_structure.sql
```

Or using Docker:

```bash
# If database is running in Docker
docker exec -i postgres_container_name psql -U your_username -d your_database_name < migrations/001_folder_structure.sql
```

### Option 2: Fresh Start (If no important data exists)

If you don't have important data, you can simply drop and recreate the database:

```bash
# Stop the backend
docker compose down

# Remove PostgreSQL volume (this will delete all data!)
docker volume rm ocr-portal_postgres_data

# Start services again (TypeORM will auto-create tables)
docker compose up -d
```

## Migration History

| Script                      | Date       | Description                                      |
|-----------------------------|------------|--------------------------------------------------|
| 001_folder_structure.sql    | 2024-12-10 | Add folder structure support to documents        |
| 002_add_district_office.sql | 2024-12-10 | Add districtOffice field to foundations table    |

## Notes

- This project uses TypeORM with `synchronize: true` in development mode
- Migrations are only necessary when preserving existing data
- In production, `synchronize` is disabled and migrations must be run manually
