import { apiPost } from "@/lib/core/apiClient";

/**
 * Uploads an image File to Express -> Cloudinary (`POST /api/v1/client/uploads`).
 * Returns `{ url, publicId }` where `url` is a permanent https://res.cloudinary.com/... link.
 */
export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiPost("/client/uploads", formData);
};
