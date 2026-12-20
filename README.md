# Gestion des comptes et transactions — React + Apollo GraphQL

Application pédagogique en français pour gérer des comptes bancaires et leurs opérations. Les données affichées proviennent du backend Spring Boot et de la base H2 en mémoire ; aucune donnée simulée n'est utilisée par l'interface.

## Prérequis

- Node.js 16 ou supérieur (Node.js 20/22 LTS conseillé), npm.
- JDK 17 ou supérieur, Maven 3.9+ ou le Maven Wrapper fourni.
- Navigateur web moderne.

## Lancement local

L'archive contient **le frontend React** à la racine et **le backend Spring Boot GraphQL** dans `backend/`.

1. Extraire l'archive et ouvrir le dossier `gestion-comptes` dans VS Code ou IntelliJ.

2. Démarrer le backend dans un premier terminal :

   Windows PowerShell :

   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```

   Linux/macOS :

   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

   Si Maven est installé, `mvn spring-boot:run` convient également.

   Le backend écoute sur le port 8082. Il crée deux comptes de démonstration au démarrage. GraphiQL : http://localhost:8082/graphiql. Console H2 : http://localhost:8082/h2-console (URL JDBC `jdbc:h2:mem:banque`, utilisateur `sa`, mot de passe vide).

3. Dans un deuxième terminal, depuis la racine du projet :

   ```bash
   npm ci
   npm start
   ```

   Ouvrir http://localhost:3000. Le proxy de développement défini dans `src/setupProxy.js` redirige les requêtes `/graphql` vers http://localhost:8082/graphql. Il évite les problèmes CORS en développement. Ne lancez pas simultanément l'ancien backend sur le même port.

## Fonctionnalités

- Nouveau compte : solde initial, type, date ; liste automatiquement actualisée.
- Liste, filtre Courant / Épargne (requête côté serveur), détails par identifiant et historique du compte.
- Suppression confirmée : refusée si le compte possède des transactions (préservation de l'historique).
- Dépôt et retrait : mise à jour atomique côté serveur ; refus d'un retrait supérieur au solde.
- Historique global ou filtré par compte ; statistiques du solde et des transactions.
- États de chargement, erreurs GraphQL et confirmations visibles.
- Interface responsive Tailwind CSS, en français, devise EUR conformément aux exemples du TP.

## Organisation

```text
gestion-comptes/
├── package.json / package-lock.json
├── public/index.html
├── tailwind.config.js / postcss.config.js
├── src/
│   ├── apollo/client.js
│   ├── graphql/
│   │   ├── queries.js
│   │   ├── mutations.js
│   │   ├── types.js
│   │   └── interfaces.js
│   ├── components/
│   │   ├── CompteList.js
│   │   ├── CreateCompte.js
│   │   ├── TransactionForm.js
│   │   ├── TransactionList.js
│   │   ├── CompteDetails.js
│   │   └── Feedback.js
│   ├── App.js / App.css
│   ├── index.js / index.css / setupProxy.js
│   └── format.js
├── backend/          API Spring Boot 3.5.0 + Spring GraphQL + JPA + H2
├── captures/         captures réelles du test de l'interface
└── validation/       scénario de vérification (Playwright)
```

## Choix de compatibilité

- React 18, Apollo Client 3 et Tailwind CSS 3 sont épinglés pour conserver les API de l'énoncé et la configuration Create React App. CRA est un outil ancien, choisi ici pour suivre le TP.
- Le backend du TP précédent définit `dateCreation: String!` et `date: String!` : les formulaires incluent ces champs.
- La mutation réelle s'écrit `addTransaction(transaction: $transactionRequest)`. La variable peut s'appeler `transactionRequest` mais le nom d'argument GraphQL demeure `transaction`.
- `findCompteByType` et `deleteCompte` ont été ajoutés dans la copie de backend incluse. Le projet précédent n'a pas été modifié.
- Les interfaces JavaScript sont documentées en JSDoc ; une syntaxe TypeScript `export interface` n'est pas valide dans un fichier JS.
- Une mutation réussie déclenche le rechargement des requêtes Apollo actives.

## Tests et compilation

Backend :

```bash
cd backend
mvn test
```

Frontend :

```bash
npm run build
```

Test end-to-end (facultatif) : installer Python Playwright et son navigateur (`pip install playwright`, `playwright install chromium`), démarrer les deux services avec une base H2 fraîche puis lancer `python validation/test_interface.py`. Ce script utilise les vrais formulaires et requêtes de l'application et crée des captures PNG dans `captures/`. Il ajoute un compte de test, réalise un dépôt/retrait, vérifie l'historique, le refus d'un retrait invalide, le filtre et la suppression d'un compte sans opérations. Redémarrer le backend avant de relancer le scénario.

## Note importante

Il s'agit d'une application de TP sans authentification ni autorisations bancaires, non destinée à une utilisation réelle. H2 est volatile : les modifications sont perdues à l'arrêt du serveur. Pour un déploiement de production, configurer un proxy HTTPS vers l'API et une sécurité adaptée ; le proxy de CRA n'existe que pendant le développement.
