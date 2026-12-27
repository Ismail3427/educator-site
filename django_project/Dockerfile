FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    PORT=8000 \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

COPY pyproject.toml uv.lock README.md ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/ ./backend/
WORKDIR /app/backend

RUN DJANGO_SECRET_KEY=build-only-static-collection-key \
    uv run --project /app --no-sync python manage.py collectstatic --noinput

RUN useradd --system --uid 10001 --user-group --create-home django
USER django

EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate && exec gunicorn backend.wsgi:application --bind [::]:${PORT:-8000} --workers 3 --access-logfile - --error-logfile -"]
