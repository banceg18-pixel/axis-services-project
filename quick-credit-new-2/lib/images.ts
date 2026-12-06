// Images locales (libres de droit, Unsplash). Voir public/assets/manifest.json.
export const img = (file: string) => `/assets/images/${file}`;

export const IMAGES = {
  aboutMain: img("about-main.jpg"),
  aboutSmall: img("about-small.jpg"),
  avatars: [
    img("person-lea.jpg"),
    img("person-karim.jpg"),
    img("person-manon.jpg"),
  ],
};
