.PHONY: up down build logs reset db-backup db-restore db-reset zap-baseline zap-full sonar-scan

COMPOSE = docker compose
MYSQL_CNT = demo-mysql
OPERATOR_CNT = demo-operator
DB_NAME = demo_lab
DB_USER = root
DB_PASS = rootpass
BACKUP_DIR = db/backups

up:
	$(COMPOSE) up --build -d
	@echo "Lab levantado. App: http://localhost:3000 | SonarQube: http://localhost:9000 | ZAP API: http://localhost:8090"

down:
	$(COMPOSE) down

build:
	$(COMPOSE) build --no-cache

logs:
	$(COMPOSE) logs -f app

reset: down
	$(COMPOSE) down -v
	$(MAKE) up

db-backup:
	@mkdir -p $(BACKUP_DIR)
	@TS=$$(date +%Y%m%d_%H%M%S); \
	docker exec $(MYSQL_CNT) mysqldump -u$(DB_USER) -p$(DB_PASS) $(DB_NAME) > $(BACKUP_DIR)/backup_$$TS.sql && \
	echo "Backup guardado en $(BACKUP_DIR)/backup_$$TS.sql"

db-restore:
	@LAST=$$(ls -t $(BACKUP_DIR)/*.sql 2>/dev/null | head -1); \
	if [ -z "$$LAST" ]; then echo "No hay backups en $(BACKUP_DIR)"; exit 1; fi; \
	echo "Restaurando $$LAST..."; \
	docker exec -i $(MYSQL_CNT) mysql -u$(DB_USER) -p$(DB_PASS) $(DB_NAME) < $$LAST && \
	echo "Restauración completa"

db-reset:
	$(COMPOSE) rm -sf mysql
	docker volume rm $$(docker volume ls -q | grep db_data) 2>/dev/null || true
	$(COMPOSE) up -d mysql
	@echo "MySQL reiniciado con seed inicial"

zap-baseline:
	docker exec $(OPERATOR_CNT) python3 /workspace/docker/operator/tools/zap-scan.py baseline http://app:3000
	@echo "Reporte ZAP baseline guardado en reports/zap/"

zap-full:
	docker exec $(OPERATOR_CNT) python3 /workspace/docker/operator/tools/zap-scan.py full http://app:3000
	@echo "Reporte ZAP full guardado en reports/zap/"

sonar-scan:
	@if [ -z "$(SONAR_TOKEN)" ]; then \
	  echo "Error: SONAR_TOKEN no definido."; \
	  echo "Uso: SONAR_TOKEN=<token> make sonar-scan"; \
	  echo "Generar token: SonarQube → Mi Cuenta → Seguridad → Generar Token"; \
	  exit 1; \
	fi
	docker exec -e SONAR_TOKEN=$(SONAR_TOKEN) $(OPERATOR_CNT) bash /workspace/docker/operator/tools/run-sonar-scan.sh
	@echo "Escaneo SonarQube completado"
