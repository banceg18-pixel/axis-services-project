// Central map of local image paths. All images live under /public/assets/images.
// Scene photos are royalty-free (Unsplash) and the portraits are reused brand
// assets — see public/assets/manifest.json for sources.
export const img = (file: string) => `/assets/images/${file}`;

export const IMAGES = {
  heroBg: img("hero-home.jpg"),
  trustAvatars: [
    img("person-camille.jpg"),
    img("person-thomas.jpg"),
    img("person-sarah.jpg"),
  ],
  aboutRow: [img("about-1.jpg"), img("about-2.jpg"), img("about-3.jpg")],
  aboutLarge: img("about-large.jpg"),
};
