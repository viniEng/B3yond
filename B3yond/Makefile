up:
	docker compose up -d --build

down:
	docker compose down -v

logs:
	docker compose logs -f backend

migrate:
	docker compose exec backend npm run db:migrate

seed:
	docker compose exec backend npm run db:seed

test:
	docker compose exec backend npm test
