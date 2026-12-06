import type { NavCategory } from "@/lib/types";

export const navigation: NavCategory[] = [
  {
    label: "E-Bike",
    slug: "e-bike",
    tagline: "Environmentally-friendly cycling with motor support.",
    subcategories: [
      { label: "E-Mountainbike", slug: "e-mountainbike" },
      { label: "E-Trekking", slug: "e-trekking" },
      { label: "E-Road / E-Gravel", slug: "e-road-gravel" },
      { label: "E-City", slug: "e-city" },
      { label: "E-Cargo", slug: "e-cargo" },
    ],
  },
  {
    label: "Mountain Bike",
    slug: "mountain-bike",
    tagline: "You have the choice! With up to 5000 bikes in stock at 7 locations.",
    subcategories: [
      { label: "Hardtail", slug: "hardtail" },
      { label: "Full Suspension", slug: "full-suspension" },
      { label: "Cross Country", slug: "cross-country" },
      { label: "Touring MTB", slug: "touring-mtb" },
      { label: "Trail Bike", slug: "trail-bike" },
      { label: "Enduro", slug: "enduro" },
    ],
  },
  {
    label: "Road / Gravel Bike",
    slug: "road-gravel-bike",
    tagline: "From race-ready road bikes to all-road gravel adventures.",
    subcategories: [
      { label: "Road Bike", slug: "road-bike" },
      { label: "Gravel Bike", slug: "gravel-bike" },
      { label: "Cyclocross", slug: "cyclocross" },
      { label: "Triathlon", slug: "triathlon" },
    ],
  },
  {
    label: "Trekking",
    slug: "trekking",
    tagline: "Leisure and city tours in comfort.",
    subcategories: [
      { label: "Trekking Bike", slug: "trekking-bike" },
      { label: "City Bike", slug: "city-bike" },
      { label: "Touring Bike", slug: "touring-bike" },
    ],
  },
  {
    label: "Kids",
    slug: "kids",
    tagline: "The right bike for every age.",
    subcategories: [
      { label: "Kids Bike", slug: "kids-bike" },
      { label: "Balance Bike", slug: "balance-bike" },
      { label: "Youth MTB", slug: "youth-mtb" },
    ],
  },
  {
    label: "Accessories",
    slug: "accessories",
    tagline: "Everything you need to ride further.",
    subcategories: [
      { label: "Helmets", slug: "helmets" },
      { label: "Clothing", slug: "clothing" },
      { label: "Locks", slug: "locks" },
      { label: "Bags", slug: "bags" },
      { label: "Garmin", slug: "garmin" },
    ],
  },
  {
    label: "SALE",
    slug: "sale",
    highlight: true,
    tagline: "Our best offers, while stock lasts.",
    subcategories: [],
  },
];

export const brandsNav = { label: "Brands", href: "/en/brands" };
