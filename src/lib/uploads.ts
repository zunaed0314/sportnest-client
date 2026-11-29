import { syncExpressAuthCookie } from "@/lib/express-auth-sync";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5006"
).replace(/\/+$/, "");

export type UploadedImage = {
  url: string;
  public_id: string;
  width: number;
  height: number;
};

async function postFormData(files: File[]): Promise<Response> {
  const form = new FormData();
  for (const file of files) form.append("files", file);

  return fetch(`${API_URL}/uploads`, {
    method: "POST",
    body: form,
    credentials: "include",
  });
}

export async function uploadImages(files: File[]): Promise<UploadedImage[]> {
  if (files.length === 0) return [];
  if (files.length > 6) throw new Error("Max 6 images per upload.");

  let response = await postFormData(files);

  if (response.status === 401) {
    const synced = await syncExpressAuthCookie();
    if (synced) {
      response = await postFormData(files);
    }
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || "Upload failed.");
  }

  return payload.data as UploadedImage[];
}

export async function deleteUploadedImage(publicId: string): Promise<void> {
  if (!publicId) return;

  const url = `${API_URL}/uploads?publicId=${encodeURIComponent(publicId)}`;

  try {
    const res = await fetch(url, {
      method: "DELETE",
      credentials: "include",
    });

    if (res.status === 401) {
      const synced = await syncExpressAuthCookie();
      if (synced) {
        await fetch(url, {
          method: "DELETE",
          credentials: "include",
        });
      }
    }
  } catch {
    // Best-effort cleanup
  }
}
