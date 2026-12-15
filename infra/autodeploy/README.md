# Autodeploy Oper ke Cloud Run

Push ke `develop` otomatis tayang di https://oper-web-125052299089.asia-southeast2.run.app
dalam ±2 menit + lama build (±5 menit).

Cara kerja (semua di project GCP `oper-gdgoc-itb`):

1. Cloud Scheduler `oper-autodeploy` memanggil fungsi `oper-watcher` tiap 2 menit.
2. Fungsi membaca commit terbaru `develop` dari GitHub dan label `commit` di Cloud Run.
3. Kalau beda, fungsi menjalankan Cloud Build: clone, `docker build` pakai `Dockerfile` di akar repo, push, deploy.

Satu commit hanya dibuild sekali (ditandai tag `sha-<commit>`). Kalau build gagal, perbaiki lalu push commit baru.

Cek status / log:

```
gcloud builds list --project oper-gdgoc-itb --filter='tags=oper-autodeploy' --limit 5
gcloud scheduler jobs run oper-autodeploy --location asia-southeast2 --project oper-gdgoc-itb   # picu sekarang
```

Deploy fungsi ulang (dari folder ini):

```
gcloud functions deploy oper-watcher --gen2 --runtime python312 --region asia-southeast2 \
  --source . --entry-point watch --trigger-http --no-allow-unauthenticated \
  --service-account oper-watcher@oper-gdgoc-itb.iam.gserviceaccount.com --project oper-gdgoc-itb
```
