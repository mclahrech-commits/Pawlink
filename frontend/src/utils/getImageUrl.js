const IMAGE_KEYS = [
  "url",
  "path",
  "src",
  "filename",
  "file",
  "image",
  "photo",
  "profilePhoto",
  "profilePicture",
  "profileImage",
  "avatar",
  "picture",
  "googleImage",
  "googlePhoto",
];

const USER_IMAGE_KEYS = [
  "image",
  "profilePhoto",
  "profilePicture",
  "profileImage",
  "avatar",
  "photo",
  "picture",
  "googleImage",
  "googlePhoto",
];

const resolveImageCandidate = (value) => {
  if (!value) return null;

  if (Array.isArray(value)) {
    return resolveImageCandidate(value[0]);
  }

  if (typeof value === "object") {
    for (const key of IMAGE_KEYS) {
      if (typeof value[key] === "string" && value[key].trim()) {
        return value[key].trim();
      }
    }

    if (Array.isArray(value.images) && value.images.length) {
      return resolveImageCandidate(value.images[0]);
    }

    if (Array.isArray(value.photos) && value.photos.length) {
      return resolveImageCandidate(value.photos[0]);
    }

    return null;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }

  return null;
};

const normalizeSource = (source) => {
  if (!source) return null;

  if (source.startsWith("http") || source.startsWith("blob:")) {
    return source;
  }

  const normalized = source.replaceAll("\\", "/");
  const uploadsIndex = normalized.toLowerCase().indexOf("/uploads/");
  if (uploadsIndex !== -1) {
    return `http://localhost:3000${normalized.slice(uploadsIndex)}`;
  }

  return `http://localhost:3000/${normalized.replace(/^\//, "")}`;
};

export const getImageUrl = (image, fallback = null) => {
  const source = resolveImageCandidate(image);
  return normalizeSource(source) || fallback;
};

export const getDefaultAvatarByRole = (role) => {
  const normalizedRole = String(role || "").toLowerCase();
  if (normalizedRole === "veterinarian" || normalizedRole === "vet") {
    return "/vet-default.jpg";
  }
  if (normalizedRole === "petshop") {
    return "/petshop-default.jpg";
  }
  if (normalizedRole === "admin") {
    return "/default-avatar.jpg";
  }
  return "/default-avatar.jpg";
};

export const getUserAvatar = (user, fallback = null) => {
  for (const key of USER_IMAGE_KEYS) {
    const resolved = getImageUrl(user?.[key]);
    if (resolved) return resolved;
  }

  return fallback || getDefaultAvatarByRole(user?.role);
};
