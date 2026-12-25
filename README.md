# Chief of staff

A private page for anyone tired of explaining their situation to Claude in every new chat. It keeps your tasks, limits, notes and decisions, and sends them along with each question you ask.

![Tasks grouped by urgency beside the Ask panel, with sample data](docs/screenshot.png)

## What you can do

- See tasks grouped by urgency, and filter them by project.
- Ask a chief of staff for one recommendation, or a board of four advisers for competing views. You choose who the advisers are.
- Run a weekly review of what's done, late and next.
- Turn the next steps in an answer into tasks with one click.
- Reopen past answers. They save themselves.
- Copy your brief and matching instructions into a Claude Project.
- Back up everything to a file, and restore it later.

## Try it with sample data

You need [Node.js](https://nodejs.org) and Edge or Chrome. The test runner looks for the browser in its usual Windows folders. There's nothing to install.

```powershell
node test/run.mjs
start test/index.html
```

The first command runs the checks and builds a demo page. The second opens it. Storage and answers are fake there, so nothing is saved and Claude isn't called.

## Use it for real

The page needs Claude's artifact storage, so opening `index.html` from your disk only shows a message. In Claude Code, with the Claude artifacts tools connected:

1. Ask Claude to create an artifact from `index.html`.
2. Ask it to declare these capabilities:

   ```json
   {"db": {"rules": [{"path": "", "read": "owner", "write": "owner"}]}, "sample": {}, "downloads": true}
   ```

3. Open the link while signed in to Claude.

Don't leave out the `rules`. Without them, anyone you share the page with could read your saved items.

A good first question, once you've added a few tasks: "What should I work on today?"

## Back up and restore

Open **Back up your workspace** at the bottom of the page and press **Download backup**. You get a JSON file with every item, answer and custom adviser. It isn't encrypted, so don't share it or commit it. `.gitignore` skips files with the default name.

**Restore from a file** adds back whatever is missing. It never changes an item you still have, which means it won't roll back an edit. Things you deleted after the backup will return. If the connection drops partway, choose the same file again and it carries on.

## How it works

Everything is in `index.html`: plain HTML, CSS and JavaScript, with no build step.

| Stored at | Holds |
|---|---|
| `items/<id>` | One task, constraint, note or decision |
| `answers/<id>` | One question and its answer |
| `settings/advisers` | Your four advisers |

When you ask something, the page writes a brief from your constraints, active tasks, notes, decisions and the last 7 days of completed tasks. Claude gets that brief, your question and up to four earlier exchanges on screen. The board is a single request that plays all four roles.

## Tests

`node test/run.mjs` drives the page in a headless browser. `test/mock.js` stands in for Claude's storage and answers, and `test/checks.js` holds the checks. They don't cover the live service, so ask one real question after you update the artifact.

## Limits

- No reminders, and no access to your calendar or email.
- Past answers aren't part of the brief. Save what matters as a note or decision.
- The history lists your latest 50 answers.
- Backups are manual. Deleting the artifact deletes your data, so download one now and then.
- Questions count towards your Claude usage.
