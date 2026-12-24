#!/usr/bin/env bash
# Move one issue to a pipeline stage: sets its stage:* label and its column on
# the "farm" GitHub Project board (user project 6).
#
#   scripts/board-set-stage.sh <issue-number> <Backlog|Spec|Build|Review|Deploy|Testing|Hold|Done>
#
# Hold: an issue on Hold (label stage:hold, or its card in the Hold column) is
# left where it is by automatic moves (AUTO=1: issue opened, PR events, post-deploy
# check). Adding another stage:* label by hand, or closing the issue, takes it off Hold.
#
# Env:
#   REPO_TOKEN     token that can edit this repo's issue labels (GITHUB_TOKEN in Actions)
#   PROJECT_TOKEN  classic token with the `project` scope (repo secret PROJECT_TOKEN).
#                  If it is empty, only the label moves and the board card does not.
#   AUTO           set to 1 for automatic moves, which skip issues on Hold
#   BOARD_TITLE    board to use, by title (default "farm", any case)
#   GITHUB_REPOSITORY, BOARD_OWNER, BOARD_NUMBER  optional overrides
set -euo pipefail

ISSUE="$1"
STAGE="$2"
REPO="${GITHUB_REPOSITORY:-ramjawade/my-farm}"
# "@me" = the PROJECT_TOKEN's own account, which owns the board. Naming the user
# ("ramjawade") makes gh look up whether the owner is a user or an organization,
# and that lookup fails with "unknown owner type" for a token with only the
# `project` scope.
OWNER="${BOARD_OWNER:-@me}"
BOARD_TITLE="${BOARD_TITLE:-farm}"
NUMBER="${BOARD_NUMBER:-}"
STAGES="Backlog Spec Build Review Deploy Testing Hold Done"

case " $STAGES " in
  *" $STAGE "*) ;;
  *) echo "::error::Unknown stage '$STAGE' (expected one of: $STAGES)"; exit 1 ;;
esac

lower() { echo "$1" | tr '[:upper:]' '[:lower:]'; }
want="stage:$(lower "$STAGE")"

# 0a. A closed issue only ever goes to Done (avoids a merged "Fixes #N" PR
#     racing the close and leaving the card in Deploy).
if [ "$STAGE" != "Done" ]; then
  state=$(GH_TOKEN="$REPO_TOKEN" gh api "repos/$REPO/issues/$ISSUE" --jq .state)
  if [ "$state" = "closed" ]; then
    echo "Issue #$ISSUE is closed: not moved to $STAGE."
    exit 0
  fi
fi

# 0b. Automatic moves leave issues on Hold alone (label check; board check below).
if [ "${AUTO:-}" = "1" ] && [ "$STAGE" != "Done" ]; then
  if GH_TOKEN="$REPO_TOKEN" gh api "repos/$REPO/issues/$ISSUE/labels" --jq '.[].name' | grep -qx 'stage:hold'; then
    echo "Issue #$ISSUE is on Hold (label): not moved to $STAGE."
    exit 0
  fi
  if [ -n "${PROJECT_TOKEN:-}" ]; then
    current=$(GH_TOKEN="$PROJECT_TOKEN" gh project item-list "$NUMBER" --owner "$OWNER" --limit 1000 --format json \
      --jq ".items[] | select(.content.number == $ISSUE and .content.repository == \"$REPO\") | .status" || true)
    if [ "$current" = "Hold" ]; then
      echo "Issue #$ISSUE is in the Hold column: not moved to $STAGE."
      exit 0
    fi
  fi
fi

# 1. Labels: exactly one stage:* label; none once the issue is Done (closed).
for s in $STAGES; do
  label="stage:$(lower "$s")"
  if [ "$label" != "$want" ] || [ "$STAGE" = "Done" ]; then
    GH_TOKEN="$REPO_TOKEN" gh api -X DELETE "repos/$REPO/issues/$ISSUE/labels/$label" >/dev/null 2>&1 || true
  fi
done
if [ "$STAGE" != "Done" ]; then
  GH_TOKEN="$REPO_TOKEN" gh api "repos/$REPO/issues/$ISSUE/labels" -f "labels[]=$want" >/dev/null
fi

# 2. Board column.
if [ -z "${PROJECT_TOKEN:-}" ]; then
  echo "::warning::PROJECT_TOKEN is not set: issue #$ISSUE labels set for $STAGE, board card not moved."
  exit 0
fi
export GH_TOKEN="$PROJECT_TOKEN"
# Find the board by its title ("farm"), not a fixed number: the owner has more
# than one project, and number 6 was not the "farm" board.
projects=$(gh project list --owner "$OWNER" --closed --format json --limit 100)
echo "Projects: $(echo "$projects" | jq -r '[.projects[] | "#\(.number) \(.title)\(if .closed then " (closed)" else "" end)"] | join(", ")')"
# Where the issue sits now, for the log (any board, any owner the token can see).
gh api graphql -F owner="${REPO%%/*}" -F name="${REPO##*/}" -F n="$ISSUE" -f query='
  query($owner: String!, $name: String!, $n: Int!) {
    repository(owner: $owner, name: $name) { issue(number: $n) { projectItems(first: 20) { nodes {
      project { number title closed owner { ... on User { login } ... on Organization { login } } }
      fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
    } } } }
  }' --jq '.data.repository.issue.projectItems.nodes[] | "Issue is on: #\(.project.number) \(.project.title) (owner \(.project.owner.login), closed \(.project.closed)), Status: \(.fieldValueByName.name // "none")"' || true
projects=$(echo "$projects" | jq '{projects: [.projects[] | select(.closed | not)]}')
if [ -z "$NUMBER" ]; then
  NUMBER=$(echo "$projects" | jq -r --arg t "$BOARD_TITLE" '[.projects[] | select((.title | ascii_downcase) == ($t | ascii_downcase))][0].number // empty')
fi
if [ -z "$NUMBER" ]; then
  echo "::error::No project titled '$BOARD_TITLE' for this token. Set BOARD_NUMBER or rename the board."
  exit 1
fi
echo "Board: #$NUMBER ($BOARD_TITLE)"
project_id=$(gh project view "$NUMBER" --owner "$OWNER" --format json --jq .id)
item_id=$(gh project item-add "$NUMBER" --owner "$OWNER" \
  --url "https://github.com/$REPO/issues/$ISSUE" --format json --jq .id)
fields=$(gh project field-list "$NUMBER" --owner "$OWNER" --format json)
field_id=$(echo "$fields" | jq -r '.fields[] | select(.name == "Status") | .id')
option_id=$(echo "$fields" | jq -r --arg s "$STAGE" \
  '.fields[] | select(.name == "Status") | .options[] | select(.name == $s) | .id')
if [ -z "$option_id" ]; then
  echo "::error::The board's Status field has no '$STAGE' column. Add it on the board (see CLAUDE.md, Pipeline)."
  exit 1
fi
gh project item-edit --id "$item_id" --project-id "$project_id" \
  --field-id "$field_id" --single-select-option-id "$option_id" >/dev/null
echo "Issue #$ISSUE -> $STAGE"
