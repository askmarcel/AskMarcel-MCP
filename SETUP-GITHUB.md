# How to publish this repo to GitHub

This folder is a complete, ready-to-push public repo for the AskMarcel MCP server.
Run these from **your own Terminal** (your GitHub login lives there — I don't have GitHub access from here).

## 0. Open the folder

```bash
cd ~/Documents/AskMarcel-APP/askmarcel-mcp
```

## 1. Reset git (a partial, locked .git was left by the sandbox — remove it)

```bash
rm -rf .git
git init
git add -A
git commit -m "AskMarcel HVAC Technical Knowledge — public MCP server repo"
git branch -M main
```

## 2. Create the public repo on GitHub and push

### Option A — with the GitHub CLI (`gh`), one command

```bash
gh repo create askmarcel/askmarcel-mcp \
  --public \
  --source=. \
  --description "HVAC technical docs for AI agents: search, diagnostics, error codes, 126 brands, 905 models." \
  --push
```

(If `gh` isn't installed: `brew install gh` then `gh auth login`.)

### Option B — manually

1. Create an **empty public** repo at https://github.com/new named **`askmarcel-mcp`** (owner `askmarcel`). Don't add a README/License — this folder already has them.
2. Then:

```bash
git remote add origin https://github.com/askmarcel/askmarcel-mcp.git
git push -u origin main
```

## 3. Verify

Repo should be live at **https://github.com/askmarcel/askmarcel-mcp** with the README rendered.

```bash
curl -s https://mcp.askmarcel.app | head   # sanity-check the live server
```

## 4. Point the registry + directories at the new repo

`server.json` in this repo already uses the correct URL (`github.com/askmarcel/askmarcel-mcp`).
Re-publish so the official registry entry stops pointing at your private monorepo:

```bash
# from this repo, where server.json lives
mcp-publisher publish
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.askmarcel/mcphvac"
```

Then, wherever a directory asks for "GitHub repo", give it:
**`https://github.com/askmarcel/askmarcel-mcp`**

Update these in your submissions doc (they currently point to the private `AskMarcel-WebApp-NextJS`):
- Smithery README backlink / badge
- awesome-mcp-servers PR entry
- mcpservers.org, mcp.so, MCP Market forms
