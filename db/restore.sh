#!/usr/bin/env bash
# Restaura el último backup de la BD del laboratorio
# Uso: bash db/restore.sh [archivo.sql]
# O bien: make db-restore

set -euo pipefail

MYSQL_CNT="demo-mysql"
DB_NAME="demo_lab"
DB_USER="root"
DB_PASS="rootpass"
BACKUP_DIR="$(dirname "$0")/backups"

if [ -n "${1:-}" ]; then
  TARGET="$1"
else
  TARGET=$(ls -t "$BACKUP_DIR"/*.sql 2>/dev/null | head -1)
fi

if [ -z "$TARGET" ] || [ ! -f "$TARGET" ]; then
  echo "ERROR: no se encontró ningún backup en $BACKUP_DIR"
  echo "Ejecuta 'make db-backup' primero."
  exit 1
fi

echo "Restaurando $(basename "$TARGET")..."
docker exec -i "$MYSQL_CNT" mysql \
  -u"$DB_USER" -p"$DB_PASS" \
  "$DB_NAME" < "$TARGET"

echo "Restauración completada."
