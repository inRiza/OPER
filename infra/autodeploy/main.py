"""Oper autodeploy watcher.

Dipanggil Cloud Scheduler tiap 2 menit. Membandingkan commit terbaru branch
develop di GitHub (repo publik, tanpa token) dengan label `commit` di service
Cloud Run. Kalau beda dan belum ada build untuk commit itu, jalankan Cloud Build:
clone -> build image -> push -> deploy Cloud Run.

Dipakai karena repo milik akun lain (tidak bisa pasang webhook/GitHub App) dan
GitHub Actions di repo itu sedang terkunci.
"""
import json
import os
import urllib.request

import functions_framework
import google.auth
from google.auth.transport.requests import AuthorizedSession

PROJECT = os.environ.get("PROJECT", "oper-gdgoc-itb")
REGION = os.environ.get("REGION", "asia-southeast2")
SERVICE = os.environ.get("SERVICE", "oper-web")
REPO = os.environ.get("REPO", "inRiza/OPER")
BRANCH = os.environ.get("BRANCH", "develop")
BUILDER_SA = os.environ.get("BUILDER_SA", f"oper-builder@{PROJECT}.iam.gserviceaccount.com")
IMAGE = f"{REGION}-docker.pkg.dev/{PROJECT}/oper/{SERVICE}"


def latest_sha() -> str:
    req = urllib.request.Request(
        f"https://api.github.com/repos/{REPO}/commits/{BRANCH}",
        headers={"Accept": "application/vnd.github.sha", "User-Agent": "oper-autodeploy"},
    )
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.read().decode().strip()


def build_config(sha: str) -> dict:
    tag = f"{IMAGE}:{sha}"
    return {
        "steps": [
            {"name": "gcr.io/cloud-builders/git", "entrypoint": "bash",
             "args": ["-c", f"git clone https://github.com/{REPO}.git src && cd src && git checkout {sha}"]},
            {"name": "gcr.io/cloud-builders/docker", "dir": "src", "args": ["build", "-t", tag, "-t", f"{IMAGE}:latest", "."]},
            {"name": "gcr.io/cloud-builders/docker", "args": ["push", "--all-tags", IMAGE]},
            {"name": "gcr.io/google.com/cloudsdktool/cloud-sdk:slim", "entrypoint": "gcloud",
             "args": ["run", "deploy", SERVICE, "--image", tag, "--region", REGION, "--project", PROJECT,
                      "--update-labels", f"commit={sha}", "--quiet"]},
        ],
        "serviceAccount": f"projects/{PROJECT}/serviceAccounts/{BUILDER_SA}",
        "options": {"logging": "CLOUD_LOGGING_ONLY"},  # mesin default e2-standard-2 = masuk free tier Cloud Build
        "timeout": "1200s",
        "tags": ["oper-autodeploy", f"sha-{sha}"],
    }


@functions_framework.http
def watch(request):
    creds, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
    s = AuthorizedSession(creds)

    sha = latest_sha()
    svc = s.get(f"https://run.googleapis.com/v2/projects/{PROJECT}/locations/{REGION}/services/{SERVICE}").json()
    live = (svc.get("labels") or {}).get("commit", "")
    if live == sha:
        return {"status": "up-to-date", "commit": sha}

    builds = s.get(
        f"https://cloudbuild.googleapis.com/v1/projects/{PROJECT}/builds",
        params={"filter": f'tags="sha-{sha}"', "pageSize": 1},
    ).json()
    if builds.get("builds"):
        b = builds["builds"][0]
        return {"status": "already-built", "commit": sha, "build": b["id"], "state": b["status"]}

    r = s.post(f"https://cloudbuild.googleapis.com/v1/projects/{PROJECT}/builds", data=json.dumps(build_config(sha)),
               headers={"Content-Type": "application/json"})
    r.raise_for_status()
    op = r.json()
    print(json.dumps({"event": "deploy-triggered", "commit": sha, "live": live}))
    return {"status": "triggered", "commit": sha, "live": live, "build": op.get("metadata", {}).get("build", {}).get("id")}
