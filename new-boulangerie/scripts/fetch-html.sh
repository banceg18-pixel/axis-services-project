#!/usr/bin/env bash
# Étape A — raw HTML of every route (+404)
set -e
B=https://sweet-morels.framer.website
OUT=reference/html
declare -A R=( [home]=/ [about]=/about [contact]=/contact [shop]=/framer-commerce
 [style-soft-baked]=/style/soft-baked [style-cream-filled]=/style/cream-filled [style-extra-glazed]=/style/extra-glazed
 [legal-term]=/legal/term [404]=/this-page-does-not-exist-xyz )
for s in creamy-blossom cocoa-dreamer velvet-sprinkle caramel-drizzle sugared-delight sugar-cloud; do R[product-$s]=/framer-commerce/$s; done
for k in "${!R[@]}"; do curl -sL -w "$k %{http_code} %{size_download}\n" "$B${R[$k]}" -o "$OUT/$k.html"; done
