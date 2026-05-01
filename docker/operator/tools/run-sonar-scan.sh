#!/usr/bin/env bash
# Ejecuta el análisis SAST con SonarQube desde el contenedor operator
# Requiere que sonarqube esté arriba en http://sonarqube:9000

set -euo pipefail

SONAR_URL="${SONAR_URL:-http://sonarqube:9000}"
# Token preferido sobre usuario/contraseña (más seguro)
# Pasar como: SONAR_TOKEN=<token> make sonar-scan
SONAR_TOKEN="${SONAR_TOKEN:-}"
SONAR_LOGIN="${SONAR_LOGIN:-admin}"
SONAR_PASSWORD="${SONAR_PASSWORD:-admin}"
PROJECT_DIR="${PROJECT_DIR:-/workspace/app}"
REPORT_DIR="${REPORT_DIR:-/workspace/reports/sonar}"

echo "=== SonarQube SAST Scan ==="
echo "  URL: $SONAR_URL"
echo "  Proyecto: /workspace/app"
echo ""

# Esperar a que SonarQube esté disponible
echo "Esperando SonarQube..."
for i in $(seq 1 30); do
  if curl -sf "$SONAR_URL/api/system/status" | grep -q '"status":"UP"' 2>/dev/null; then
    echo "  [OK] SonarQube disponible"
    break
  fi
  sleep 5
  if [ "$i" -eq 30 ]; then
    echo "  [ERROR] SonarQube no disponible tras 150s"
    exit 1
  fi
done

mkdir -p "$REPORT_DIR"

cd "$PROJECT_DIR"
# Autenticación: token si está disponible, sino usuario/contraseña
if [ -n "$SONAR_TOKEN" ]; then
  AUTH_ARGS="-Dsonar.token=$SONAR_TOKEN"
else
  AUTH_ARGS="-Dsonar.login=$SONAR_LOGIN -Dsonar.password=$SONAR_PASSWORD"
fi

sonar-scanner \
  -Dsonar.host.url="$SONAR_URL" \
  $AUTH_ARGS \
  -Dsonar.projectKey=lead-lab-demo \
  -Dsonar.sources=. \
  -Dsonar.exclusions="node_modules/**,.next/**,public/**" \
  -Dsonar.javascript.file.suffixes=.ts,.tsx,.js,.jsx 2>&1 | tee "$REPORT_DIR/scan-$(date +%Y%m%d_%H%M%S).log"

echo ""
echo "Scan completo. Abre $SONAR_URL para ver los issues."
echo "Exporta los issues con:"
echo "  curl '$SONAR_URL/api/issues/search?projectKeys=lead-lab-demo&resolved=false' -u admin:admin | jq . > $REPORT_DIR/issues.json"
