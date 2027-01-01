#!/usr/bin/env bash
# Writes the GitHub contribution calendar (the last 12 months, the same numbers as the profile page) as a
# small JSON for the activity grid on the home page (#github-activity, GitHubActivity in script.js).
#
# pages.yml runs it at every deploy and once a day (schedule), into _site/, so the file is never committed.
# Locally (needs `gh auth login`):  bash .github/scripts/github-contributions.sh assets/data/github-contributions.json
#
# Order: GitHub GraphQL API -> the copy already live on the domain -> nothing. It never fails the deploy:
# without the file the section stays hidden (script.js shows it only after the data has loaded).
set -uo pipefail

out=${1:?usage: github-contributions.sh <output.json>}
login=${GH_LOGIN:-karolpolikarp}
live=${LIVE_URL:-https://karolwilczynski.com/assets/data/github-contributions.json}
mkdir -p "$(dirname "$out")"
tmp="$out.tmp"

query='query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}'

# start = first day, counts/levels = one entry per day from there (levels 0-4 as on GitHub).
# The error() guards make gh exit non-zero on an unexpected answer instead of writing a broken file.
shape='.data.user.contributionsCollection.contributionCalendar as $c
  | [$c.weeks[].contributionDays[]] as $d
  | if ($d | length) < 300 then error("only \($d | length) days") else . end
  | {
      user: "'"$login"'",
      updated: (now | todate),
      total: $c.totalContributions,
      start: $d[0].date,
      counts: [$d[].contributionCount],
      levels: [$d[].contributionLevel
        | {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}[.]
        | if . == null then error("unknown contributionLevel") else . end]
    }'

usable() { grep -q '"counts":\[' "$1" && grep -q '"levels":\[' "$1" && grep -q '"start":"' "$1"; }

if gh api graphql -F login="$login" -f query="$query" --jq "$shape" > "$tmp" && usable "$tmp"; then
  mv "$tmp" "$out"
  echo "GitHub activity: fresh data for $login -> $out"
  exit 0
fi

echo "::warning::GitHub activity: the API did not answer, reusing the copy from $live"
if curl -fsS --max-time 20 "$live" -o "$tmp" && usable "$tmp"; then
  mv "$tmp" "$out"
  echo "GitHub activity: live copy kept -> $out"
  exit 0
fi

rm -f "$tmp"
echo "::warning::GitHub activity: no data, the section stays hidden on the site"
exit 0
