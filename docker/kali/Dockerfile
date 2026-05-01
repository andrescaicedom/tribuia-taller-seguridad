FROM kalilinux/kali-rolling

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get -y install \
      kali-linux-headless \
      nmap ffuf gobuster nikto whatweb wafw00f sqlmap hydra john \
      wordlists seclists \
      tcpdump tshark httpie \
      curl wget jq netcat-traditional dnsutils \
      iputils-ping iproute2 procps lsof less vim \
      git python3 python3-pip ca-certificates && \
    gunzip -k /usr/share/wordlists/rockyou.txt.gz 2>/dev/null || true && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace
