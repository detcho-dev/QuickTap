import { supabase } from "./supabase";

export async function uploadAvatar(file) {
  const { data: signData, error } = await supabase.functions.invoke(
    "cloudinary-sign",
    {
      body: { folder: "quicktap/avatars" },
    },
  );

  if (error) throw error;
  if (!signData?.signature) throw new Error("Failed to get upload signature");

  const { signature, timestamp, api_key, cloud_name, folder } = signData;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", api_key);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || "Upload failed");
  }

  return data.secure_url;
}