#!/usr/bin/env bash
# Backup de la BD del laboratorio desde el contenedor operator
# Uso: bash db/backup.sh  (desde el host, con el lab corriendo)
# O bien: make db-backup

set -euo pipefail

MYSQL_CNT="demo-mysql"
DB_NAME="demo_lab"
DB_USER="root"
DB_PASS="rootpass"
BACKUP_DIR="$(dirname "$0")/backups"

mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d_%H%M%S)
OUT="$BACKUP_DIR/backup_${TS}.sql"

docker exec "$MYSQL_CNT" mysqldump \
  -u"$DB_USER" -p"$DB_PASS" \
  --single-transaction \
  --routines \
  --triggers \
  "$DB_NAME" > "$OUT"

echo "Backup guardado en $OUT ($(du -h "$OUT" | cut -f1))"
