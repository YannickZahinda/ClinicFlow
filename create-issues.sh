gh issue create --title "Repo setup with README and docker-compose config" \
  --body $'- Added `README.md`\n- Added `docker-compose.yml`\n- Configured backend + DB' \
  --label "setup","infrastructure"

gh issue create --title "Implement full user CRUD with JWT auth and profile endpoint" \
  --body $'- User entity & CRUD\n- JWT login/register\n- `/auth/profile` endpoint' \
  --label "auth","feature"

gh issue create --title "Add patient module and Swagger API docs" \
  --body $'- Patient entity & CRUD\n- Swagger setup (`/api` docs)' \
  --label "feature","docs"

gh issue create --title "Add visit feature for patient" \
  --body $'- Visit entity\n- CRUD endpoints under `/visits`' \
  --label "feature"

gh issue create --title "Add queue entity to monitor patient visits" \
  --body $'- Queue system to track visit order\n- Status & position logic' \
  --label "feature"

gh issue create --title "Add doctor module and implement visit & queue flow" \
  --body $'- Doctor entity & CRUD\n- Link doctors to visits\n- Queue tied to doctor schedule' \
  --label "feature"

gh issue create --title "Complete backend, scaffold frontend and integrate auth" \
  --body $'- Backend 100% done\n- Vite + React-TS frontend\n- Axios + JWT login integration' \
  --label "frontend","integration"
