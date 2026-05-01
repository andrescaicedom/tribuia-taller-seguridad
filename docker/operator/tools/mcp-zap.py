#!/usr/bin/env python3
"""Servidor MCP para OWASP ZAP — expone herramientas de DAST a Claude Code.

ZAP corre en modo daemon (API REST en http://zap:8090).
Todas las llamadas a la API se hacen via 'docker exec demo-zap curl' para que
lleguen como 127.0.0.1 (dirección siempre permitida por ZAP).
Ejecutar: python3 mcp-zap.py  (Claude Code lo lanza automáticamente)
"""

import os
import subprocess
import time
import urllib.parse
import json

from mcp.server.fastmcp import FastMCP

ZAP_CONTAINER = os.environ.get("ZAP_CONTAINER", "demo-zap")
ZAP_PORT = "8090"
REPORT_DIR = "/workspace/reports/zap"

mcp = FastMCP("zap-lab", instructions="Herramientas DAST de OWASP ZAP para el laboratorio TribuIA")


# ---------------------------------------------------------------------------
# Helpers internos
# ---------------------------------------------------------------------------

def _zap_api(endpoint: str, params: dict | None = None) -> dict:
    """Llama a la ZAP API desde dentro del contenedor ZAP (127.0.0.1 siempre permitido)."""
    url = f"http://localhost:{ZAP_PORT}/JSON/{endpoint}/"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    result = subprocess.run(
        ["docker", "exec", ZAP_CONTAINER, "curl", "-sf", url],
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode != 0 or not result.stdout:
        raise ConnectionError(f"ZAP API no respondió: {result.stderr.strip()}")
    return json.loads(result.stdout)


def _wait_zap_ready(max_seconds: int = 60) -> bool:
    for _ in range(max_seconds // 3):
        try:
            _zap_api("core/view/version")
            return True
        except Exception:
            time.sleep(3)
    return False


def _save_reports(target: str, scan_type: str) -> str:
    ts = time.strftime("%Y%m%d_%H%M%S")
    html_file = f"{scan_type}-{ts}.html"
    json_file = f"{scan_type}-{ts}.json"
    json_path = f"{REPORT_DIR}/{json_file}"
    html_path = f"{REPORT_DIR}/{html_file}"

    data = _zap_api("alert/view/alerts", {})
    alerts = data.get("alerts", [])
    with open(json_path, "w") as f:
        json.dump(alerts, f, indent=2, ensure_ascii=False)

    try:
        _zap_api("reports/action/generate", {
            "title": f"ZAP {scan_type} — {target}",
            "template": "traditional-html",
            "reportDir": "/zap/wrk",
            "reportFileName": html_file,
        })
    except Exception:
        try:
            url = f"http://localhost:{ZAP_PORT}/OTHER/core/other/htmlreport/"
            result = subprocess.run(
                ["docker", "exec", ZAP_CONTAINER, "curl", "-sf", url],
                capture_output=True, timeout=30,
            )
            with open(html_path, "wb") as f:
                f.write(result.stdout)
        except Exception as e:
            html_path = f"(sin HTML: {e})"

    high = sum(1 for a in alerts if a.get("risk") == "High")
    med  = sum(1 for a in alerts if a.get("risk") == "Medium")
    low  = sum(1 for a in alerts if a.get("risk") == "Low")
    info = sum(1 for a in alerts if a.get("risk") == "Informational")

    return (
        f"Alertas: {len(alerts)} — High:{high} Medium:{med} Low:{low} Info:{info}\n"
        f"HTML: {html_path}\n"
        f"JSON: {json_path}"
    )


# ---------------------------------------------------------------------------
# Herramientas MCP
# ---------------------------------------------------------------------------

@mcp.tool()
def zap_baseline_scan(target: str) -> str:
    """Spider + passive scan (sin ataques activos). ~2-3 min.
    Detecta: headers faltantes, cookies inseguras, info disclosure.

    Args:
        target: URL objetivo (ej. http://app:3000)
    """
    if not _wait_zap_ready(60):
        return "ZAP no disponible — verifica: docker logs demo-zap"

    try:
        _zap_api("core/action/accessUrl", {"url": target, "followRedirects": "true"})
    except Exception:
        pass

    r = _zap_api("spider/action/scan", {"url": target, "recurse": "true"})
    scan_id = r.get("scan", "0")
    for _ in range(60):
        if _zap_api("spider/view/status", {"scanId": scan_id}).get("status") == "100":
            break
        time.sleep(3)

    for _ in range(60):
        if _zap_api("pscan/view/recordsToScan").get("recordsToScan", "1") == "0":
            break
        time.sleep(3)

    summary = _save_reports(target, "baseline")
    return f"Baseline scan completado contra {target}\n{summary}"


@mcp.tool()
def zap_full_scan(target: str, minutes: int = 5) -> str:
    """Spider + passive + active scan. ~5-20 min.

    Args:
        target:  URL objetivo (ej. http://app:3000)
        minutes: minutos máximos por fase (default: 5)
    """
    if not _wait_zap_ready(60):
        return "ZAP no disponible — verifica: docker logs demo-zap"

    try:
        _zap_api("core/action/accessUrl", {"url": target, "followRedirects": "true"})
    except Exception:
        pass

    r = _zap_api("spider/action/scan", {"url": target, "recurse": "true"})
    scan_id = r.get("scan", "0")
    deadline = time.time() + minutes * 60
    for _ in range(120):
        if _zap_api("spider/view/status", {"scanId": scan_id}).get("status") == "100":
            break
        if time.time() > deadline:
            break
        time.sleep(3)

    r = _zap_api("ascan/action/scan", {"url": target, "recurse": "true"})
    ascan_id = r.get("scan", "0")
    deadline = time.time() + minutes * 60 * 2
    for _ in range(300):
        if _zap_api("ascan/view/status", {"scanId": ascan_id}).get("status") == "100":
            break
        if time.time() > deadline:
            break
        time.sleep(5)

    summary = _save_reports(target, "full")
    return f"Full scan completado contra {target}\n{summary}"


@mcp.tool()
def zap_list_alerts(base_url: str = "", risk: str = "") -> str:
    """Lista alertas de seguridad de la sesión ZAP actual.

    Args:
        base_url: filtrar por URL base (vacío = todas)
        risk:     High | Medium | Low | Informational (vacío = todos)
    """
    if not _wait_zap_ready(30):
        return "ZAP API no disponible. Ejecuta primero un scan."

    try:
        params = {}
        if base_url:
            params["baseurl"] = base_url
        data = _zap_api("alert/view/alerts", params)
        alerts = data.get("alerts", [])

        if risk:
            alerts = [a for a in alerts if a.get("risk", "").lower() == risk.lower()]

        if not alerts:
            return "No se encontraron alertas" + (f" con riesgo {risk}" if risk else "") + "."

        order = ["High", "Medium", "Low", "Informational"]
        alerts.sort(key=lambda a: order.index(a["risk"]) if a.get("risk") in order else 9)

        lines = [f"Total: {len(alerts)} alertas\n"]
        for a in alerts:
            lines.append(
                f"[{a.get('risk','?'):13}] {a.get('alert','?')}\n"
                f"               URL: {a.get('url','?')}\n"
                f"               CWE: {a.get('cweid','?')} | WASC: {a.get('wascid','?')}"
            )
        return "\n".join(lines)
    except Exception as e:
        return f"Error al obtener alertas: {e}"


@mcp.tool()
def zap_spider(target: str) -> str:
    """Spider de ZAP — descubre URLs y endpoints.

    Args:
        target: URL objetivo (ej. http://app:3000)
    """
    if not _wait_zap_ready(30):
        return "ZAP API no disponible."

    try:
        r = _zap_api("spider/action/scan", {"url": target, "recurse": "true"})
        scan_id = r.get("scan", "0")
        for _ in range(60):
            if _zap_api("spider/view/status", {"scanId": scan_id}).get("status") == "100":
                break
            time.sleep(3)
        urls = _zap_api("spider/view/results", {"scanId": scan_id})
        found = urls.get("results", [])
        return f"Spider completado. {len(found)} URLs encontradas:\n" + "\n".join(found[:50])
    except Exception as e:
        return f"Error en spider: {e}"


@mcp.tool()
def zap_export_report(format: str = "json") -> str:
    """Exporta el reporte de la sesión ZAP actual.

    Args:
        format: json o html (default: json)
    """
    if not _wait_zap_ready(30):
        return "ZAP API no disponible."

    ts = time.strftime("%Y%m%d_%H%M%S")
    ext = format.lower()
    out_path = f"{REPORT_DIR}/export-{ts}.{ext}"

    try:
        if ext == "html":
            _zap_api("reports/action/generate", {
                "title": "Lab Export",
                "template": "traditional-html",
                "reportDir": "/zap/wrk",
                "reportFileName": f"export-{ts}.html",
            })
        else:
            data = _zap_api("alert/view/alerts", {})
            with open(out_path, "w") as f:
                json.dump(data.get("alerts", []), f, indent=2, ensure_ascii=False)
        return f"Reporte exportado: {out_path}"
    except Exception as e:
        return f"Error al exportar: {e}"


if __name__ == "__main__":
    mcp.run()
