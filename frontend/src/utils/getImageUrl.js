// utils/getImageUrl.js
export const getImageUrl = (image) => {
  if (!image) return null;

  if (Array.isArray(image)) {
    image = image[0];
  }

  if (typeof image === "object") {
    if (
      image.url ||
      image.path ||
      image.src ||
      image.filename ||
      image.file ||
      image.image
    ) {
      image =
        image.url ||
        image.path ||
        image.src ||
        image.filename ||
        image.file ||
        image.image;
    } else if (Array.isArray(image.images) && image.images.length) {
      image = image.images[0];
    } else if (Array.isArray(image.photos) && image.photos.length) {
      image = image.photos[0];
    } else {
      return null;
    }
  }

  if (!image || typeof image !== "string") return null;

  if (image.startsWith("http") || image.startsWith("blob:")) {
    return image;
  }

  const normalized = image.replaceAll("\\", "/");
  const uploadsIndex = normalized.toLowerCase().indexOf("/uploads/");
  if (uploadsIndex !== -1) {
    return `http://localhost:3000${normalized.slice(uploadsIndex)}`;
  }

  return `http://localhost:3000/${normalized}`;
};
