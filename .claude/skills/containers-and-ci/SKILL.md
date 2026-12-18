---
name: containers-and-ci
description: Use before writing or reviewing a Containerfile, a compose file, a GitHub Actions workflow or a deployment for this repo. Covers image stages, pinning, secrets, health checks, the traps in this engine's startup and shutdown, and which checks CI runs. Not for running the app by hand.
---

# Containers and CI

The registry, the host and the deployment target are the user's decisions.

## Traps in this repo

Check each one against the code first, because a fix may have landed:

- `TCP_ADDR` and `WEBSOCKET_ADDR` default to `127.0.0.1`. Inside a container that
  address is unreachable from outside, so set both to `0.0.0.0` there. Publish the
  ports on the host's `127.0.0.1`: the control endpoints have no login, and CORS
  allows every origin.
- The frontend calls `http://localhost:3000`, written into the hooks. A deployed
  page needs a setting for the address.
- The engine exits when `DATABASE_URL` is missing, yet runs without a reachable
  database.
- The engine stops on Ctrl-C only. `podman stop` sends SIGTERM, so without a
  handler the container waits for the timeout and is killed.
- `/health` always says healthy. A useful health check says whether the book task
  still runs and how old the last message is.
- The root `.gitignore` file ignores `Cargo.lock`. CI and images need the lock
  file for a repeatable build, so committing the file comes first.
- The DBN file is never in the image or the repo. Mount the file read-only.

## Images

- Build in stages: dependencies, build, then a small runtime image with only the
  binary or the `dist` folder.
- Copy the manifests and the lock file before the source, so a code change reuses
  the dependency layer.
- Pin each base image to an exact version, never `latest`.
- Run as a user without root rights. Keep the root filesystem read-only where
  possible, and drop all capabilities.
- Write a `.containerignore` file: `.git`, `target`, `node_modules`, `dist`,
  `.env`, `*.dbn`, `.claude`, `graphify-out`, `ignored`.
- No secret in a layer, a build argument or a compose file. `.env` stays out of
  git.

## Compose

- The machine has podman and podman-compose, not docker. Keep the files valid for
  both.
- podman drops a `HEALTHCHECK` line from an image in its default format. Put the
  health check in the compose file instead.
- Give the database a named volume, a health check and the schema as an init
  script. Start the engine after the database is healthy.
- Only the engine reaches the database. Publish the database port on `127.0.0.1`,
  or not at all.

## CI

- Run the backend job and the frontend job side by side. Each check is a command
  from the Commands table in `CLAUDE.md`, word for word.
- Get the existing code to pass before CI blocks a merge. Never add
  `continue-on-error` to hide a red check.
- Pin every action to a full commit hash, with the version in a comment.
- Set `permissions: contents: read` at the top, and add more only to the job that
  needs more. Never use `pull_request_target` to run code from a pull request.
- Cache by lock file. Cancel an older run of the same branch.
- Use fake data only. A CI job never needs the DBN file, a paid feed or a real
  password.
- Add `cargo audit` and `npm audit` as a separate job, so a new advisory doesn't
  block unrelated work.
- Publish an image from `main` only after every check passes, tagged with the
  commit.

## Check

Build the image from a clean checkout, start the stack, call `/health`, open the
page, stop the stack and time the stop. Report each command and its result.
