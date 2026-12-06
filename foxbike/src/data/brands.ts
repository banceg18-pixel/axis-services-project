import type { Brand, Store } from "@/lib/types";

export const brands: Brand[] = [
  { name: "Cannondale", logo: "/images/brands/cannondale.png" },
  { name: "CUBE", logo: "/images/brands/cube.png" },
  { name: "Focus", logo: "/images/brands/focus.png" },
  { name: "Garmin", logo: "/images/brands/garmin.png" },
  { name: "KTM", logo: "/images/brands/ktm.png" },
  { name: "Kalkhoff", logo: "/images/brands/kalkhoff.png" },
  { name: "Orbea", logo: "/images/brands/orbea.png" },
  { name: "Trek", logo: "/images/brands/trek.png" },
];

export const stores: Store[] = [
  {
    name: "CUBE Store München-West",
    street: "Ria-Burkei-Straße 25",
    zip: "81249",
    city: "München",
    email: "freiham@foxbike.de",
  },
  {
    name: "CUBE Store Ainring-Hammerau",
    street: "Sägewerkstraße 11",
    zip: "83404",
    city: "Ainring",
    email: "ainring@foxbike.de",
  },
  {
    name: "Foxbike Wörth a.d. Donau",
    street: "Gewerbepark B 5",
    zip: "93086",
    city: "Wörth a.d. Donau",
    email: "woerth@foxbike.de",
  },
  {
    name: "CUBE Store München-Ost",
    street: "Münchner Str. 14a",
    zip: "85622",
    city: "Feldkirchen",
    email: "feldkirchen@foxbike.de",
  },
  {
    name: "Foxbike Gräfelfing",
    street: "Pasinger Straße 50",
    zip: "82166",
    city: "Gräfelfing",
    email: "graefelfing@foxbike.de",
  },
];
