#!/usr/bin/env bash
# Verificación de herramientas post-arranque del contenedor Kali
# Uso: docker exec demo-kali bash /workspace/docker/kali/setup.sh

echo "=== Verificación de herramientas del laboratorio ==="
echo ""

tools=(nmap ffuf gobuster nikto sqlmap hydra john whatweb curl wget jq python3)

all_ok=true
for tool in "${tools[@]}"; do
  if command -v "$tool" >/dev/null 2>&1; then
    echo "  [OK]  $tool"
  else
    echo "  [FALTA] $tool"
    all_ok=false
  fi
done

echo ""
echo "--- Wordlists ---"
if [ -f /usr/share/wordlists/rockyou.txt ]; then
  echo "  [OK]  rockyou.txt ($(wc -l < /usr/share/wordlists/rockyou.txt) líneas)"
else
  echo "  [FALTA] rockyou.txt — ejecuta: gunzip -k /usr/share/wordlists/rockyou.txt.gz"
fi

echo ""
if $all_ok; then
  echo "Lab Kali listo."
else
  echo "Algunas herramientas faltan — ejecuta: apt-get install <nombre>"
fi
