#!/usr/bin/env python3
"""CLI para lanzar scans de ZAP vía API REST.

Uso:
    python3 zap-scan.py baseline http://app:3000
    python3 zap-scan.py full     http://app:3000 [minutos]
"""

import sys
import os
import subprocess
import time
import json
import urllib.parse

ZAP_CONTAINER = os.environ.get("ZAP_CONTAINER", "demo-zap")
ZAP_PORT = "8090"
REPORT_DIR = "/workspace/reports/zap"


def api(endpoint, params=None):
    url = f"http://localhost:{ZAP_PORT}/JSON/{endpoint}/"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    result = subprocess.run(
        ["docker", "exec", ZAP_CONTAINER, "curl", "-sf", url],
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode != 0 or not result.stdout:
        raise ConnectionError(f"ZAP API error: {result.stderr.strip()}")
    return json.loads(result.stdout)


def wait_ready(max_sec=60):
    for _ in range(max_sec // 3):
        try:
            api("core/view/version")
            print("ZAP lista.", flush=True)
            return True
        except Exception:
            print("Esperando ZAP...", flush=True)
            time.sleep(3)
    return False


def spider(target):
    print(f"Spider: {target}", flush=True)
    r = api("spider/action/scan", {"url": target, "recurse": "true"})
    scan_id = r.get("scan", "0")
    while True:
        pct = api("spider/view/status", {"scanId": scan_id}).get("status", "0")
        print(f"  spider {pct}%", flush=True)
        if pct == "100":
            break
        time.sleep(3)


def wait_passive():
    print("Passive scan...", flush=True)
    for _ in range(60):
        pending = api("pscan/view/recordsToScan").get("recordsToScan", "1")
        if pending == "0":
            break
        time.sleep(3)


def active_scan(target, minutes):
    print(f"Active scan: {target} (max {minutes} min)", flush=True)
    r = api("ascan/action/scan", {"url": target, "recurse": "true"})
    ascan_id = r.get("scan", "0")
    deadline = time.time() + minutes * 60
    while True:
        pct = api("ascan/view/status", {"scanId": ascan_id}).get("status", "0")
        print(f"  ascan {pct}%", flush=True)
        if pct == "100" or time.time() > deadline:
            break
        time.sleep(5)


def save_reports(scan_type, target):
    ts = time.strftime("%Y%m%d_%H%M%S")
    html_file = f"{scan_type}-{ts}.html"
    json_file = f"{scan_type}-{ts}.json"

    data = api("alert/view/alerts", {})
    alerts = data.get("alerts", [])
    with open(f"{REPORT_DIR}/{json_file}", "w") as f:
        json.dump(alerts, f, indent=2, ensure_ascii=False)

    try:
        api("reports/action/generate", {
            "title": f"ZAP {scan_type} — {target}",
            "template": "traditional-html",
            "reportDir": "/zap/wrk",
            "reportFileName": html_file,
        })
    except Exception:
        try:
            url = f"{ZAP_BASE}/OTHER/core/other/htmlreport/"
            with urllib.request.urlopen(url, timeout=30) as res:
                with open(f"{REPORT_DIR}/{html_file}", "wb") as f:
                    f.write(res.read())
        except Exception as e:
            print(f"  (sin HTML: {e})")

    high = sum(1 for a in alerts if a.get("risk") == "High")
    med  = sum(1 for a in alerts if a.get("risk") == "Medium")
    low  = sum(1 for a in alerts if a.get("risk") == "Low")
    print(f"Alertas: {len(alerts)} total — High:{high} Medium:{med} Low:{low}")
    print(f"JSON: {REPORT_DIR}/{json_file}")
    print(f"HTML: {REPORT_DIR}/{html_file}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Uso: zap-scan.py [baseline|full] <url> [minutos]")
        sys.exit(1)

    mode   = sys.argv[1]
    target = sys.argv[2]
    mins   = int(sys.argv[3]) if len(sys.argv) > 3 else 5

    if not wait_ready(60):
        print("ZAP no disponible en", ZAP_BASE)
        sys.exit(1)

    try:
        api("core/action/accessUrl", {"url": target, "followRedirects": "true"})
    except Exception:
        pass

    spider(target)
    wait_passive()

    if mode == "full":
        active_scan(target, mins)

    save_reports(mode, target)
