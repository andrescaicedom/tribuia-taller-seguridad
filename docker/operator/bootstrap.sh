#!/usr/bin/env bash
# Bootstrap del contenedor operator — valida entorno y guía el login de Claude Code
set -uo pipefail

echo "=== Bootstrap del operador lab-demo ==="

# Persistir /root/.claude.json dentro del volumen claude_home.
# Claude Code guarda auth y MCP servers en /root/.claude.json (fuera del volumen).
# Redirigimos con un symlink para que sobreviva a recreates del contenedor.
mkdir -p /root/.claude
if [ ! -L /root/.claude.json ]; then
  if [ -f /root/.claude.json ]; then
    # Mover archivo existente al volumen
    cp /root/.claude.json /root/.claude/.claude.json
  elif [ ! -f /root/.claude/.claude.json ]; then
    echo '{}' > /root/.claude/.claude.json
  fi
  ln -sf /root/.claude/.claude.json /root/.claude.json
  echo "  [OK] /root/.claude.json persistido en volumen claude_home"
else
  echo "  [OK] /root/.claude.json ya enlazado al volumen"
fi

# Claude Code CLI (pre-instalado en la imagen)
if command -v claude >/dev/null 2>&1; then
  echo "  [OK] claude $(claude --version 2>/dev/null | head -1)"
else
  echo "  [WARN] claude no encontrado — reinstalando..."
  npm install -g @anthropic-ai/claude-code --loglevel=error
fi

# Verificar sonar-scanner
if command -v sonar-scanner >/dev/null 2>&1; then
  echo "  [OK] sonar-scanner"
else
  echo "  [WARN] sonar-scanner no encontrado"
fi

# Verificar trivy
if command -v trivy >/dev/null 2>&1; then
  echo "  [OK] trivy $(trivy --version 2>/dev/null | head -1)"
else
  echo "  [WARN] trivy no encontrado"
fi

# Verificar mysql client
if command -v mysql >/dev/null 2>&1; then
  echo "  [OK] mysql client"
fi

# Verificar docker CLI (para que los MCP servers puedan llamar a Kali)
if command -v docker >/dev/null 2>&1; then
  echo "  [OK] docker CLI"
  docker ps --format "  contenedor: {{.Names}} ({{.Status}})" 2>/dev/null | grep -E "demo-kali|demo-zap|demo-app|demo-mysql" || true
else
  echo "  [WARN] docker CLI no encontrado"
fi

# Verificar Python3 + MCP SDK (para los servidores MCP)
if python3 -c "import mcp" 2>/dev/null; then
  echo "  [OK] Python3 + MCP SDK"
else
  echo "  [WARN] MCP SDK no encontrado — reinstalando..."
  pip3 install --break-system-packages mcp
fi

# Registrar MCP servers en la config de Claude Code (usa el CLI oficial)
# Claude Code 2.x guarda la config en /root/.claude.json
_mcp_registered() {
  claude mcp list 2>/dev/null | grep -q "$1"
}
if ! _mcp_registered "kali-lab"; then
  claude mcp add -s user -e KALI_CONTAINER=demo-kali -- \
    kali-lab python3 /workspace/docker/operator/tools/mcp-kali.py 2>/dev/null && \
    echo "  [OK] MCP kali-lab registrado" || echo "  [WARN] No se pudo registrar kali-lab"
else
  echo "  [OK] MCP kali-lab ya registrado"
fi
if ! _mcp_registered "zap-lab"; then
  claude mcp add -s user -e ZAP_BASE_URL=http://zap:8090 -- \
    zap-lab python3 /workspace/docker/operator/tools/mcp-zap.py 2>/dev/null && \
    echo "  [OK] MCP zap-lab registrado" || echo "  [WARN] No se pudo registrar zap-lab"
else
  echo "  [OK] MCP zap-lab ya registrado"
fi

# Gemini CLI
if command -v gemini >/dev/null 2>&1; then
  echo "  [OK] gemini $(gemini --version 2>/dev/null || echo '?')"
else
  echo "  [WARN] gemini no encontrado — reinstalando..."
  npm install -g @google/gemini-cli --loglevel=error
fi

# Configurar MCP servers en Gemini CLI (~/.gemini/settings.json)
# El volumen gemini_home persiste este directorio entre recreates.
GEMINI_CFG="/root/.gemini/settings.json"
mkdir -p /root/.gemini
if ! python3 -c "
import json, sys
try:
    cfg = json.load(open('$GEMINI_CFG'))
except: cfg = {}
if 'kali-lab' in cfg.get('mcpServers', {}):
    sys.exit(0)
sys.exit(1)
" 2>/dev/null; then
  python3 - <<'PYEOF'
import json
path = "/root/.gemini/settings.json"
try:
    cfg = json.load(open(path))
except Exception:
    cfg = {}
cfg.setdefault("mcpServers", {})
cfg["mcpServers"]["kali-lab"] = {
    "command": "python3",
    "args": ["/workspace/docker/operator/tools/mcp-kali.py"],
    "env": {"KALI_CONTAINER": "demo-kali"},
    "trust": True
}
cfg["mcpServers"]["zap-lab"] = {
    "command": "python3",
    "args": ["/workspace/docker/operator/tools/mcp-zap.py"],
    "env": {"ZAP_BASE_URL": "http://zap:8090"},
    "trust": True
}
json.dump(cfg, open(path, "w"), indent=2)
print("  [OK] MCP servers registrados en Gemini CLI")
PYEOF
else
  echo "  [OK] Gemini MCP servers ya configurados"
fi

echo ""
echo "=== Autenticación ==="
echo ""
echo "  Claude Code (suscripción Pro — sin API key):"
echo "    claude → /login → código en https://claude.ai/code"
echo ""
echo "  Gemini CLI (cuenta Google o API key gratuita):"
echo "    gemini              ← inicia Gemini CLI (OAuth automático)"
echo "    export GEMINI_API_KEY=<key>  ← alternativa con API key de ai.google.dev"
echo "  Las credenciales quedan en /root/.gemini (volumen persistente)."
echo ""
echo "=== MCP Servers (kali-lab + zap-lab) disponibles en ambos CLIs ==="
echo ""
echo "  Claude Code: claude mcp list"
echo "  Gemini CLI:  gemini /mcp  (o referenciados automáticamente)"
echo ""
echo "=== Workspace: /workspace ==="
echo ""
echo "Comandos útiles:"
echo "  claude                                         — Claude Code CLI"
echo "  gemini                                         — Gemini CLI"
echo "  bash docker/operator/tools/run-sonar-scan.sh  — SAST con SonarQube"
echo "  trivy image demo-app:latest                   — escanear imagen"
echo "  make db-backup                                — backup de la BD"
echo ""
