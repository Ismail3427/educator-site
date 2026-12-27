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

For persistent conversation image uploads on Railway, reference its bucket
variables `BUCKET`, `REGION`, `ENDPOINT`, `ACCESS_KEY_ID`, and
`SECRET_ACCESS_KEY` in the Django service. The AWS-compatible aliases
(`AWS_S3_BUCKET_NAME`, `AWS_DEFAULT_REGION`, `AWS_ENDPOINT_URL`,
`AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY`) are also supported. Railway's
`AWS_S3_URL_STYLE` is respected; credentials can also use the corresponding
`AWS_S3_*` aliases. Uploaded images use private S3 objects with time-limited
URLs. Images are resized to at most 1024 pixels per side and JPEG-compressed
before being sent to the OpenAI vision model to reduce input tokens. Without a
bucket setting, Django uses local media storage (served only when `DEBUG=true`).

Run database migrations as a deployment step before starting the application:

```sh
docker run --rm --env-file /path/to/production.env educator-django python manage.py migrate
docker run --rm -p 8000:8000 --env-file /path/to/production.env educator-django
```

The image runs Gunicorn as an unprivileged user and serves collected static
files with WhiteNoise.
