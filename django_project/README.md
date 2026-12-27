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

Conversation image uploads use `django-railway-storage`'s private media backend.
Connect a Railway bucket using its **Django (django-storages)** variable style,
which provides `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`,
`AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, and `AWS_S3_REGION_NAME`.
The Railway bucket variable aliases are also supported. Uploaded images use
private objects with time-limited URLs. Images are resized to at most 1024
pixels per side and JPEG-compressed before being sent to the OpenAI vision model
to reduce input tokens. Without a bucket setting, Django uses local media
storage (served only when `DEBUG=true`).

Run database migrations as a deployment step before starting the application:

```sh
docker run --rm --env-file /path/to/production.env educator-django python manage.py migrate
docker run --rm -p 8000:8000 --env-file /path/to/production.env educator-django
```

The image runs Gunicorn as an unprivileged user and serves collected static
files with WhiteNoise.
