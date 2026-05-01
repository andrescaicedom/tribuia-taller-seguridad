#!/usr/bin/env bash
# Genera un resumen rápido del estado del laboratorio y los hallazgos disponibles

set -euo pipefail

WORKSPACE="${WORKSPACE:-/workspace}"
REPORT_DIR="$WORKSPACE/reports"

echo "========================================================"
echo " Lead Lab Demo — Estado del laboratorio"
echo "========================================================"
echo ""

# Estado de servicios
echo "--- Servicios ---"
services=(demo-app demo-mysql demo-sonarqube demo-sonar-db demo-zap demo-kali demo-operator)
for svc in "${services[@]}"; do
  status=$(docker inspect --format='{{.State.Status}}' "$svc" 2>/dev/null || echo "no encontrado")
  echo "  $svc: $status"
done

echo ""
echo "--- Reportes disponibles ---"
for dir in zap sonar manual findings; do
  count=$(find "$REPORT_DIR/$dir" -type f ! -name ".gitkeep" 2>/dev/null | wc -l)
  echo "  reports/$dir: $count archivos"
done

echo ""
echo "--- Endpoints del lab ---"
echo "  App:        http://localhost:3000"
echo "  Admin:      http://localhost:3000/admin/login"
echo "  ZAP UI:     http://localhost:8080"
echo "  SonarQube:  http://localhost:9000"

echo ""
echo "--- Comandos rápidos ---"
echo "  make db-backup     — respaldar BD"
echo "  make db-restore    — restaurar BD"
echo "  make zap-baseline  — scan pasivo ZAP"
echo "  make sonar-scan    — análisis SAST"
echo ""
