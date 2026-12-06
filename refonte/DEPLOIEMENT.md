# Mettre la version de test en ligne

La version de test tourne sur l'offre gratuite de Render, avec des clients et des devis fictifs. Aucun e-mail réel ne part. Seules les coordonnées de la société Simon Transit (nom, e-mail, téléphone, adresse) sont réelles et visibles en ligne.

## Étapes

1. Crée un compte sur [github.com](https://github.com), puis un dépôt **privé** vide nommé `quotes-generator`, sans README.
2. Envoie le projet depuis le dossier `backoffice`, en remplaçant `TON-COMPTE` :

   ```bash
   git remote add origin https://github.com/TON-COMPTE/quotes-generator.git
   ```

   ```bash
   git push -u origin main
   ```

3. Crée un compte sur [render.com](https://render.com) avec « Sign up with GitHub ».
4. Dans Render, clique sur **New**, puis **Blueprint**, choisis le dépôt `quotes-generator`, puis **Apply**.
5. Attends la fin de la construction, entre 5 et 10 minutes. L'adresse du site apparaît en haut de la page du service.
6. Ouvre l'onglet **Environment** du service et copie la valeur de `ADMIN_PASSWORD`.

## Connexion

- E-mail : `contacts@simontransit.fr`
- Mot de passe : la valeur de `ADMIN_PASSWORD`

## Limites de l'offre gratuite

- Le site s'endort après 15 minutes sans visite. La visite suivante le réveille en une minute environ.
- **Tout ce que tu modifies en ligne disparaît** à chaque réveil ou redéploiement : la base repart des données fictives.
- Les e-mails ne partent pas réellement. WooCommerce n'est pas connecté.
