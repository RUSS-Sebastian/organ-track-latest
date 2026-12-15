#!/usr/bin/env bash
set -euo pipefail

cd /var/www/html

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache

# Ensure public/storage symlink exists without failing if already present.
php artisan storage:link >/dev/null 2>&1 || true

# Clear any build-time config/route cache, run migrations, and seed reference data only.
php artisan config:clear
php artisan route:clear
php artisan migrate --force
php artisan db:seed --class=OrganSeeder --force
php artisan db:seed --class=QuestionSeeder --force
php artisan db:seed --class=CheckInQuestionSeeder --force

# Cache configuration, routes, and views for faster cold starts.
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Keep the database queue worker running in the background inside this container
# so daily AI notes finish on free single-service hosts (no separate worker billing needed).
(
  while true; do
    php artisan queue:work --sleep=3 --tries=3 --timeout=280 --max-time=3600 || true
    sleep 2
  done
) &

# Serve HTTP on Render's dynamic $PORT with multiple PHP CLI workers.
export PHP_CLI_SERVER_WORKERS="${PHP_CLI_SERVER_WORKERS:-4}"
exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"
