#!/usr/bin/env bash
# Deploys dist/ and the Firestore rules to staging, then checks that the new version is served.
set -euo pipefail

if [[ -z "${SERVICE_ACCOUNT:-}" ]]; then
  # TODO: make this an error once the staging project exists.
  echo "::warning::FIREBASE_SERVICE_ACCOUNT_STAGING is not configured; nothing was deployed."
  exit 0
fi

key_file="$(mktemp)"
trap 'rm -f "$key_file"' EXIT
printf '%s' "$SERVICE_ACCOUNT" > "$key_file"
export GOOGLE_APPLICATION_CREDENTIALS="$key_file"
project="$(jq -r .project_id "$key_file")"
firebase() { npx --no-install firebase "$@" --project "$project" --non-interactive; }

# Hosting only serves /__/firebase/init.json when the project has a web app.
apps="$(firebase apps:list WEB --json)"
if jq -e '.result | length == 0' <<< "$apps" > /dev/null; then
  firebase apps:create WEB hojas
fi

firebase deploy --only firestore:rules,hosting --message "$VERSION"

url="https://$project.web.app"
curl -fsS --retry 5 --retry-all-errors "$url/__/firebase/init.json" | jq -e '.apiKey and .projectId' > /dev/null
for _ in {1..10}; do
  if curl -fsS "$url/?check=$VERSION" | grep -q "$VERSION"; then
    echo "Deployed $VERSION to $url" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
    exit 0
  fi
  sleep 5
done
echo "::error::$url does not serve version $VERSION"
exit 1
