/**
 * Tiny blurred previews of the photos (12px wide WebP, generated from
 * public/images/axis — regenerate when a photo is added or replaced), shown
 * by next/image while the real photo loads. See `blurProps`.
 */
const blurs: Record<string, string> = {
  '/images/axis/about-developpeur.jpg': 'data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAABQBACdASoMABIAPt1apkyopSOiMAgBEBuJZwDGfYvW7bR+keO33jhlPXoQAP7ybLImrx9jc0ZI5UcpxHt7NFnOPhuQUf1H215DPhOMmwjcjA+GShuuv1bBCP4AcMr+zz+IVEOYkoZffgp3Q4Fx+JO5JgUssVEoB05BALWgAAA=',
  '/images/axis/case1-avatar.jpg': 'data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAAAQAgCdASoMAAgAAwBSJYwCdADdZgO9fp+wAP5n2/0AlsvaCe6QZ8iSKoGXwdw5s+LT2XEBp6zgMcc8JEBvIu/EyJRqnS/NI8OJqu5vAAA=',
  '/images/axis/case1-mid.jpg': 'data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADQAQCdASoMAAgAAwBSJQBOgBuxuSQgAADeYY9hJDxvfZVkHkwtRbQA0Zy2BFEPXTaOCWnJ6GYwTjTMAAA=',
  '/images/axis/case1-suivi-production.jpg': 'data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoMAAgAAwBSJYwCdADdkZ1zAAD8GwHdnt7giSAiaG+bt+4elEMU54xa/LNvgAROdiL9/Ew8fanRshZOXlBFGlAA',
  '/images/axis/case2-avatar.jpg': 'data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAADwAQCdASoMABAAAwBSJZgCdADcYRbtlIAA/oUGe12EBNuhz1G3uTjugQtggGrNxKKh4TCpoGDWrwYpoc2HnIzdTo3nz3nNZh25SDzNrvumNMQyX0Xlt4mwIXEBU48/99AAAA==',
  '/images/axis/case2-cabinet-conseil.jpg': 'data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAAAwAgCdASoMAAgAAwBSJQBOgMVpuhWpioM6AAD+QThKka3zXpwT+1Z42tHabhTlBMYZIhs+h/IuUEE8/3nTRQIsCAAp70Le5XQdUdU0HnuLnNc/YOBYAA==',
  '/images/axis/case2-mid.jpg': 'data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoMAAgAAwBSJYwCdAEQXKeZfqAAAPzsyko1Mqk91XZXrfMijAPfnLCAkzP4pbMaxbfXFrkxFLr0GJRjacxUWQAA',
  '/images/axis/case3-avatar.jpg': 'data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADQAQCdASoMAAgAAwBSJQBOgBwvhj04AAD+7k/SjN7/LXS8Ye/Z36JPXFXEq689lD8oLENCtf+haARsMvGPSAAA',
  '/images/axis/case3-distribution.jpg': 'data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAQCdASoMAAgAAwBSJYwCdAEDfdLfUAD+5e/kzCkBaz2YM6Bxn9lOP2BDlwvXAAYZo9NywreVO5TS6/qkT3B2EPAX/OgfGwTlwAAA',
  '/images/axis/case3-mid.jpg': 'data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAAAwAgCdASoMAAgAAwBSJagCdAEXtldB1/IyAAD+1/k3JOzMDTDQMX8PHNWoc93xtgzEbwYzw2kHZeuIzS2T/1QRlClkkRYL+m0QBbRgAAA=',
  '/images/axis/exp-apps-metiers.jpg': 'data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoMAAgAAwBSJZQAD45NaiLRWUAA/tD2ni+g8Pyh0t8dpO6ovjUlPZ2SLzuzwoyLwCKFxkkzHZ6PDcFJadewcdLMAAA=',
  '/images/axis/exp-automatisation.jpg': 'data:image/webp;base64,UklGRjgAAABXRUJQVlA4ICwAAADQAQCdASoMAAgAAwBSJZQCdADwtRmUAAD++ckTtatkqkAy5IMCMd8U6z4AAA==',
  '/images/axis/exp-ia.jpg': 'data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAACwAQCdASoMAAoAAwBSJZwAAlLJ/FlAAMsILpueBefIsDx4VpjaCeAYKPbBi8yQjmzwtcUMqMjhuopGyKhcWGlPo1eIQAAA',
  '/images/axis/exp-pilotage-data.jpg': 'data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoMAAgAAwBSJZQAAueBQnw/SAD+8SN4yc1mZNrOBOoS8Gf5Wvng4Zv0ADgC/Pf34wsnuJx9mVoqlgIAAAA=',
  '/images/axis/hero-bureau-crepuscule.jpg': 'data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAACQAwCdASoMABIAPt1apkyopSOiMAgBEBuJZwAAV+BLP93WDJPAAP5bgOscn3UvbttKQ0HH6SGGc5lRHMIvAh1wIVeNzjHEGqCjcsnun9gyW08BcbjHrnOl4AA=',
  '/images/axis/ind-conseil.jpg': 'data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAAAwAgCdASoMAAgAAwBSJQBOgMVpuhWpioM6AAD+QThKka3zXpwT+1Z42tHabhTlBMYZIhs+h/IuUEE8/3nTRQIsCAAp70Le5XQdUdU0HnuLnNc/YOBYAA==',
  '/images/axis/ind-distribution.jpg': 'data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAQCdASoMAAgAAwBSJYwCdAEDfdLfUAD+5e/kzCkBaz2YM6Bxn9lOP2BDlwvXAAYZo9NywreVO5TS6/qkT3B2EPAX/OgfGwTlwAAA',
  '/images/axis/ind-industrie.jpg': 'data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAQCdASoMAAgAAwBSJYwAAxYSCVjjBQAA/tD+9kKdvlqD6rVxheRUNxEj+DNKUr/xFvTNleK2PweZI97JyMvY2fL8y/aCO0YAAA==',
  '/images/axis/ind-sante.jpg': 'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAAAQBACdASoMABIAPt1apkyopSOiMAgBEBuJYwC7AYua1ODddOHZfi2/cAD5XryGDGgWmZMY0D5xgl8fdIhxk6v2vNGijNgGwUP2w4FXz6ZyRHiFxyiTBhPxlm+1COrg3xHbR3yh8vGxtXyT+gFk+BRRJUqaFFNzAKvaPe1wQejOT984yXFD6nNUSYrQAA==',
  '/images/axis/milestone-aujourdhui.jpg': 'data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAAAQAgCdASoMAAcAAwBSJZQCdAEYGc3LiQYoAP7iG9vxAhzWds5a6jAR54dt4sGXw8YJlRw4I3wMD3Z3WTvzKwyP+gkwAA==',
  '/images/axis/milestone-constat.jpg': 'data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAACwAQCdASoMAAgAAwBSJZwAAugwPW2AAP72+p2FiR4IjDlLMSCMpz4voW3IKvDiFHeOE2wx5JyUGa6gBQAAAA==',
  '/images/axis/milestone-expertise.jpg': 'data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAADwAQCdASoMAAgAAwBSJZwC7AD0pehMeAAA/vbByRSt4X6n3e6sTc+bMlUrIIqIGitkF9W4wHAAAA==',
  '/images/axis/milestone-methode.jpg': 'data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADQAQCdASoMAAgAAwBSJYwC7AEO9acIIAD70/CvsYfFsgObdBNWoxNj+iybflIbwBNWWeSD33nAxt04h+AAAA==',
  '/images/axis/pillar-mesurable.jpg': 'data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAACwAQCdASoMAAgAAwBSJZwAAp1Sel7QAP74unQA1O6pzPyxDUUtpadMdTkQrmV+iSPKWp9ZZwb+sAAA',
  '/images/axis/pillar-scalable.jpg': 'data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADwAgCdASoMABIAPt1apkyopSOiMAgBEBuJZwDG9DBsAAD+8MiShJLPlntUAxggzZiqTVSboAA=',
  '/images/axis/pillar-strategie.jpg': 'data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoMAAgAAwBSJYwCdADdYdPxxAAA+WHSmv3tvricwcXchMZWu7GYE4GdE/5g7CQIMfQg5Sz3GLhCV0bTPmkAAA==',
};

/** next/image props for an instant blurred preview of `src`, when one exists. */
export function blurProps(src: string) {
  const blurDataURL = blurs[src];
  return blurDataURL ? ({ placeholder: 'blur', blurDataURL } as const) : {};
}
