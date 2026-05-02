.PHONY: dev seed reset-db stop logs shell-backend shell-db

dev:
	docker compose up --build

dev-detach:
	docker compose up --build -d

seed:
	docker compose exec backend npx ts-node src/seeds/index.ts

reset-db:
	docker compose exec backend npx ts-node src/seeds/index.ts --reset

stop:
	docker compose down

logs:
	docker compose logs -f

shell-backend:
	docker compose exec backend sh

shell-db:
	docker compose exec postgres psql -U stemuser -d stemdb

# For running without Docker (requires local postgres + mailhog)
local-install:
	cd backend && npm install
	cd frontend && npm install

local-backend:
	cd backend && npm run dev

local-frontend:
	cd frontend && npm run dev
