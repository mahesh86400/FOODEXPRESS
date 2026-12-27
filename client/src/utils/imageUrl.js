export function getImageUrl(imagePath, fallbackImage = '') {
  if (!imagePath) {
    return fallbackImage;
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const serverUrl =
    import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

  return `${serverUrl}${imagePath}`;
}

