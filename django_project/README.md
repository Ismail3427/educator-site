# Django backend

## Run with Docker

Build from the repository root:

```sh
docker build -t educator-django ./django_project
```

Run the container with the backend's database and auth settings provided through
environment variables (`PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGHOST`,
`DJANGO_SECRET_KEY`, and `JWT_SECRET`). Set `WEBHOOK_SECRET` to enable Clerk
webhook verification.

```sh
docker run --rm -p 8000:8000 \
  -e PGDATABASE -e PGUSER -e PGPASSWORD -e PGHOST \
  -e DJANGO_SECRET_KEY -e JWT_SECRET -e WEBHOOK_SECRET \
  educator-django
```

The container serves Django through Gunicorn using `backend.wsgi:application`.
