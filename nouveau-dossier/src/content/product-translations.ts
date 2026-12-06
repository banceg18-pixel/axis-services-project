// Product descriptions the source shop only had in Dutch, in French. Applied
// when the catalogue loads (server/data.ts); the imported data stays as is.
// Only the coin's facts and history are kept: the source business's network,
// delivery terms and cash rules do not apply to this shop.

export const PRODUCT_TRANSLATIONS: Record<string, { description: string; metaDescription: string }> = {
  "/boutique/achat-or/pieces/krugerrand-en-or-1-2-once-troy-annees-differentes/": {
    metaDescription:
      "Krugerrand en or 1/2 once troy, années diverses : le petit frère de la plus célèbre pièce d’investissement en or au monde, exonéré de TVA.",
    description: `<h2>Krugerrand en or 1/2 once troy, années diverses</h2>
<p>Le Krugerrand en or d’une demi-once troy est un excellent complément à votre collection de pièces d’or. Petit frère de la pièce d’investissement en or la plus célèbre au monde, il est apprécié pour son dessin caractéristique, sa couleur, sa pureté, sa notoriété et son origine. Comme toute pièce d’investissement en or, il est exonéré de TVA.</p>
<h3>Le demi-Krugerrand</h3>
<p>Le Krugerrand d’une demi-once convient à l’investisseur ou au collectionneur qui souhaite investir par plus petites quantités. Il permet de constituer une réserve d’or progressivement, puis de la répartir ou de l’offrir plus facilement.</p>
<h3>L’histoire du Krugerrand</h3>
<p>Le Krugerrand est la toute première pièce d’investissement en or au monde. Il a été frappé pour la première fois en 1967 à la demande du gouvernement sud-africain, avec exactement une once troy d’or, l’unité dans laquelle se négociait déjà le métal. Son succès fut rapide, mais le boycott économique de nombreux pays occidentaux contre l’Afrique du Sud en a freiné la vente hors du pays. D’autres pays, dont le Canada, la Chine, l’Australie et les États-Unis, ont alors créé leurs propres pièces d’investissement. En 1980, l’Afrique du Sud a lancé des coupures plus petites : 1/2, 1/4 et 1/10 d’once troy.</p>
<h3>Une composition unique</h3>
<p>Comme les autres pièces de la série, le Krugerrand d’une demi-once est allié à 91,6 % d’or et 8,4 % de cuivre. Il pèse 16,97 grammes, dont 15,55 grammes d’or pur ; le cuivre lui donne son éclat rouge orangé.</p>
<h3>Le dessin</h3>
<p>Le Krugerrand doit son nom à Paul Kruger, président de la République sud-africaine, et à la région du Witwatersrand, d’où provient une grande part de l’or extrait dans le monde. L’avers montre le buste de Paul Kruger entouré de l’inscription SUID-AFRIKA · SOUTH AFRICA, d’après un dessin d’Otto Schultz. Le revers représente un springbok, l’un des symboles nationaux de l’Afrique du Sud, avec les mentions KRUGERRAND et FYNGOUD 1/2 OZ FINE GOLD et le millésime, d’après un dessin de Coert Steynberg. Ce dessin n’a pas changé depuis le premier Krugerrand de 1967.</p>`,
  },
};
