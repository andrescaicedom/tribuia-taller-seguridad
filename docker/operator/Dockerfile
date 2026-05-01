FROM node:20-slim

ENV DEBIAN_FRONTEND=noninteractive

# Dependencias base + docker CLI + mysql-client + python3
RUN apt-get update && apt-get install -y \
      curl wget git jq unzip ca-certificates gnupg lsb-release \
      default-mysql-client python3 python3-pip python3-venv \
      docker.io && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# Python: MCP SDK para los servidores ZAP y Kali
RUN pip3 install --break-system-packages mcp

# Sonar Scanner CLI
ARG SONAR_SCANNER_VERSION=6.2.1.4610
RUN curl -sSL \
      "https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-${SONAR_SCANNER_VERSION}-linux-x64.zip" \
      -o /tmp/sonar-scanner.zip && \
    unzip -q /tmp/sonar-scanner.zip -d /opt && \
    mv /opt/sonar-scanner-${SONAR_SCANNER_VERSION}-linux-x64 /opt/sonar-scanner && \
    ln -sf /opt/sonar-scanner/bin/sonar-scanner /usr/local/bin/sonar-scanner && \
    rm /tmp/sonar-scanner.zip

# Trivy
RUN curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin

# Claude Code CLI + Gemini CLI (pre-instalados en imagen)
RUN npm install -g @anthropic-ai/claude-code @google/gemini-cli --loglevel=error

WORKDIR /workspace

COPY bootstrap.sh /usr/local/bin/bootstrap.sh
RUN chmod +x /usr/local/bin/bootstrap.sh

CMD ["/bin/bash", "-lc", "sleep infinity"]
