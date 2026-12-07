#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="/opt/todo-devops-project"
CONTAINER_NAME="todo-container"
HEALTH_URL="http://127.0.0.1:3000/health"
IMAGE_NAME="ghcr.io/mohamedarshad-alt/todo-devops-project/todo-app"

NEW_TAG="${1:-}"

if [[ ! "$NEW_TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "ERROR: Invalid image version: $NEW_TAG"
    exit 1
fi

cd "$APP_DIR"

CURRENT_IMAGE=$(docker inspect \
    --format='{{.Config.Image}}' "$CONTAINER_NAME")

if [[ "$CURRENT_IMAGE" != "$IMAGE_NAME:"* ]]; then
    echo "ERROR: Unexpected current image: $CURRENT_IMAGE"
    exit 1
fi

OLD_TAG="${CURRENT_IMAGE##*:}"

if [[ ! "$OLD_TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "ERROR: Could not identify previous image version."
    exit 1
fi

echo "Previous version: $OLD_TAG"
echo "New version: $NEW_TAG"

health_check() {
    for attempt in {1..12}; do
        if curl -fsS "$HEALTH_URL" >/dev/null; then
            echo "Application health check passed."
            return 0
        fi

        echo "Health check attempt $attempt failed."
        if [[ "$attempt" -lt 12 ]]; then
            sleep 5
        fi
    done

    return 1
}

rollback() {
    echo "Rolling back to $OLD_TAG..."

    if ! IMAGE_TAG="$OLD_TAG" docker compose pull; then
        echo "CRITICAL: Could not pull previous image."
        return 1
    fi

    if ! IMAGE_TAG="$OLD_TAG" docker compose up -d --no-build; then
        echo "WARNING: Rollback deployment command failed."
    fi

    if health_check; then
        echo "Rollback successful: $OLD_TAG"
        return 0
    fi

    echo "CRITICAL: Rollback health check failed."
    return 1
}

echo "Pulling new image..."
if ! IMAGE_TAG="$NEW_TAG" docker compose pull; then
    echo "ERROR: Could not pull new image. Existing deployment was not changed."
    exit 1
fi

echo "Deploying new version..."
if ! IMAGE_TAG="$NEW_TAG" docker compose up -d --no-build; then
    echo "ERROR: New deployment command failed."
    rollback || true
    exit 1
fi

if health_check; then
    echo "Deployment successful: $NEW_TAG"
    exit 0
fi

echo "ERROR: New deployment health check failed."
rollback || true
exit 1
