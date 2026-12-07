import { supabaseAdmin } from "@/lib/supabase-admin"

const SIGNED_URL_LIFETIME_SECONDS = 300

export function getStorageObjectPath(value: string | null, bucket: string) {
  if (!value) {
    return null
  }

  if (!/^https?:\/\//i.test(value)) {
    return value
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured")
  }

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }

  if (url.origin !== new URL(supabaseUrl).origin) {
    return null
  }

  const prefixes = [
    `/storage/v1/object/public/${bucket}/`,
    `/storage/v1/object/sign/${bucket}/`,
    `/storage/v1/object/authenticated/${bucket}/`,
  ]
  const prefix = prefixes.find((candidate) => url.pathname.startsWith(candidate))
  if (!prefix) {
    return null
  }

  try {
    return decodeURIComponent(url.pathname.slice(prefix.length))
  } catch {
    return null
  }
}

export async function createSignedStorageUrl(
  bucket: string,
  storedPath: string | null,
  expiresIn = SIGNED_URL_LIFETIME_SECONDS,
) {
  const objectPath = getStorageObjectPath(storedPath, bucket)
  if (!objectPath) {
    throw new Error(`Invalid object path for storage bucket "${bucket}"`)
  }

  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUrl(objectPath, expiresIn)

  if (error) {
    throw error
  }

  return data.signedUrl
}
