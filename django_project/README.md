# Django backend

## Production Docker image

Build the image from the repository root:

```sh
docker build -t educator-django ./django_project
```

Provide `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` (comma-separated),
`JWT_SECRET`, and the PostgreSQL settings (`PGDATABASE`, `PGUSER`,
`PGPASSWORD`, and `PGHOST`) as runtime environment variables. Set
`WEBHOOK_SECRET` to enable Clerk webhook verification. Production defaults to
`DEBUG=false` and requires `DJANGO_SECRET_KEY`. For HTTPS deployments, configure
`SECURE_SSL_REDIRECT=true` and `SECURE_HSTS_SECONDS` only when the TLS/proxy
configuration is verified. Do not pass secrets as Docker build arguments or
copy an environment file into the image.

Run database migrations as a deployment step before starting the application:

```sh
docker run --rm --env-file /path/to/production.env educator-django python manage.py migrate
docker run --rm -p 8000:8000 --env-file /path/to/production.env educator-django
```

The image runs Gunicorn as an unprivileged user and serves collected static
files with WhiteNoise.
