// utils/getImageUrl.js
export const getImageUrl = (image) => {
  if (!image) return null;

  if (image.startsWith("http") || image.startsWith("blob:")) {
    return image;
  }

  return `http://localhost:3000/${image}`;
};