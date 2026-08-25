/**
 * Input sanitization utilities to prevent XSS and enforce length limits.
 */

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
};

/**
 * Escape HTML special characters to prevent XSS.
 */
export function sanitizeHtml(input: string): string {
  return input.replace(/[&<>"'/]/g, (char) => HTML_ENTITIES[char]);
}

/**
 * Sanitize and trim user text input with an optional max length.
 */
export function sanitizeInput(input: string, maxLength = 2000): string {
  return sanitizeHtml(input.trim().slice(0, maxLength));
}

/**
 * Allowed hostnames for user-uploaded image URLs.
 */
const ALLOWED_IMAGE_HOSTS = [
  "utfs.io",
  "lh3.googleusercontent.com",
  "res.cloudinary.com",
  "avatars.githubusercontent.com",
  "uploadthing.com",
  // UploadThing CDN variants
  "ufs.sh",
];

/**
 * Validate that an image URL belongs to an allowed domain.
 * Returns true if valid, false otherwise.
 */
export function isAllowedImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ALLOWED_IMAGE_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}
