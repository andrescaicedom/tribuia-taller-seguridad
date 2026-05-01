#!/usr/bin/env python3
"""Wrapper ligero para la API REST de OWASP ZAP.

Uso:
    python3 zap-wrapper.py baseline  http://app:3000
    python3 zap-wrapper.py fullscan  http://app:3000
    python3 zap-wrapper.py alerts    http://app:3000
    python3 zap-wrapper.py export    /zap/wrk/report.json

MCP: se puede exponer como servidor MCP para Claude Code.
"""

import json
import os
import sys
import time
import urllib.request
import urllib.parse

ZAP_BASE = os.environ.get("ZAP_BASE_URL", "http://zap:8090")
ZAP_API_KEY = os.environ.get("ZAP_API_KEY", "")


def zap_get(endpoint: str, params: dict | None = None) -> dict:
    url = f"{ZAP_BASE}/JSON/{endpoint}/"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=30) as res:
        return json.loads(res.read())


def spider(target: str) -> str:
    print(f"Iniciando spider: {target}")
    r = zap_get("spider/action/scan", {"url": target, "maxChildren": 5})
    scan_id = r.get("scan", "0")
    for _ in range(60):
        status = zap_get("spider/view/status", {"scanId": scan_id})
        pct = status.get("status", "0")
        print(f"  Spider: {pct}%")
        if pct == "100":
            break
        time.sleep(3)
    return scan_id


def active_scan(target: str) -> str:
    print(f"Iniciando active scan: {target}")
    r = zap_get("ascan/action/scan", {"url": target})
    scan_id = r.get("scan", "0")
    for _ in range(120):
        status = zap_get("ascan/view/status", {"scanId": scan_id})
        pct = status.get("status", "0")
        print(f"  Active scan: {pct}%")
        if pct == "100":
            break
        time.sleep(5)
    return scan_id


def list_alerts(base_url: str) -> list:
    r = zap_get("alert/view/alerts", {"baseurl": base_url})
    return r.get("alerts", [])


def export_report(output_path: str) -> None:
    alerts = zap_get("alert/view/alerts", {})
    with open(output_path, "w") as f:
        json.dump(alerts, f, indent=2)
    print(f"Reporte exportado: {output_path}")


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    cmd = sys.argv[1]
    target = sys.argv[2] if len(sys.argv) > 2 else "http://app:3000"

    if cmd == "baseline":
        spider(target)
        alerts = list_alerts(target)
        print(f"\nHallazgos pasivos: {len(alerts)}")
        for a in alerts:
            print(f"  [{a.get('risk','?')}] {a.get('alert','?')} — {a.get('url','?')}")

    elif cmd == "fullscan":
        spider(target)
        active_scan(target)
        alerts = list_alerts(target)
        print(f"\nHallazgos totales: {len(alerts)}")
        for a in sorted(alerts, key=lambda x: x.get("risk", ""), reverse=True):
            print(f"  [{a.get('risk','?')}] {a.get('alert','?')} — {a.get('url','?')}")

    elif cmd == "alerts":
        alerts = list_alerts(target)
        print(json.dumps(alerts, indent=2))

    elif cmd == "export":
        export_report(target)

    else:
        print(f"Comando desconocido: {cmd}")
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    main()
