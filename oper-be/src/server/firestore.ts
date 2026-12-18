import { Firestore } from "@google-cloud/firestore";

// Di Cloud Run kredensial datang dari service account bawaan; di lokal dari `gcloud auth application-default login`.
const g = globalThis as unknown as { __operDb?: Firestore };
export const db = () =>
  (g.__operDb ??= new Firestore({ projectId: process.env.GOOGLE_CLOUD_PROJECT || "oper-gdgoc-itb", ignoreUndefinedProperties: true }));

export const CONVS = "live_convs";
export const META = "live_meta";
