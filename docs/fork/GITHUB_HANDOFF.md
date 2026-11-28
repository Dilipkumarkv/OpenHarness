# GitHub Commit, Push & Next-Agent Handoff Guide

This repository has been prepared for clean GitHub version control and seamless handoff to your next AI coding agent session under `FORK_MASTER_PLAN.md` (v3.0).

## 1. Pre-Commit Safety Checklist (Section 7)

Verified before handoff:
- [x] `FORK_MASTER_PLAN.md` (v3.0) placed at repository root.
- [x] `AGENTS.md` placed at repository root pointing to `FORK_MASTER_PLAN.md` and `docs/fork/NOTES.md`.
- [x] `.gitignore` hardened to exclude `node_modules/`, `dist/`, `.env*` (except `.env.example`), `local.properties`, keystores (`*.jks`, `*.keystore`, `*.p12`, `*.pem`, `*.key`), `.gradle/`, `*.apk`, `*.aab`, and model weight binaries.
- [x] No API keys, tokens, signing material, or private workspace data present in tracked files.
- [x] `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) both verified `PASS`.

## 2. Commit and Push to GitHub

Run these commands from the project root after creating an empty repository on GitHub (replace `<YOUR_GITHUB_REPO_URL>` with your actual repo URL):

```bash
# 1. Initialize git on main (skip if already initialized)
git init -b main

# 2. Review untracked files and whitespace issues before staging
git status --short
git diff --check

# 3. Stage all files (respecting .gitignore) and verify nothing sensitive is staged
git add .
git status --short

# 4. Create the initial commit
git commit -m "chore: initialize FORK_MASTER_PLAN v3.0, governance workbench, and handoff docs"

# 5. Add your GitHub remote and push
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## 3. Recommended Remote Setup for Your Local AndroidHarness Fork

Per `FORK_MASTER_PLAN.md` Phase 0 (ask/confirm before changing existing remotes):

```bash
# Inside your local Sanuu7/AndroidHarness fork checkout:
git remote -v
# Recommended convention:
#   origin   -> your GitHub fork URL
#   upstream -> https://github.com/Sanuu7/AndroidHarness.git
```

Copy these files into the root of your local AndroidHarness fork checkout if you keep the fork and workbench in separate repositories:
- `FORK_MASTER_PLAN.md`
- `AGENTS.md`
- `docs/fork/` (all files)

## 4. Starting the Next AI Coding Agent Session (Phase 0)

Give your local coding agent (running inside the `Sanuu7/AndroidHarness` fork checkout) **Prompt 12.1** from `FORK_MASTER_PLAN.md`:

> Read Sections 0–3 and Phase 0 of `FORK_MASTER_PLAN.md`, `AGENTS.md`, and `docs/fork/NOTES.md`. Perform Phase 0 read-only reconnaissance, run the Gradle baseline commands, map real Android source paths/symbols, start the preserve-by-default feature inventory, update `docs/fork/NOTES.md` with the mandatory `HANDOFF` block, and stop to report evidence before Phase 1.
