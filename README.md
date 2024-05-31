[![CI](https://github.com/Qanoune-platefome/frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Qanoune-platefome/frontend/actions/workflows/ci.yml)
[![Deploy](https://github.com/Qanoune-platefome/frontend/actions/workflows/production.yml/badge.svg)](https://github.com/Qanoune-platefome/frontend/actions/workflows/production.yml)
[![Coverage](https://github.com/Qanoune-platefome/frontend/coverage-badge.svg)]

# Qanoune frontend

- Next.js
- React
- NodeJS

## Setup

### Recommendations

- [NVM](https://github.com/nvm-sh/nvm) est un outil fait pour gérer plusieurs
  versions de `NodeJS`.
- [Visual Studio Code](https://code.visualstudio.com/) est un excellent IDE pour le développement Typescript.

### Installation

Cloner le repositoire

```shell
git clone git@github.com:Qanoune-platefome/frontend.git
cd frontend
```

La version de `NodeJS` requise est définie dans le fichier `.nvmrc`.

Installer les dépendances

```shell
yarn install
```

### Demarrer le site en dev

Créer un fichier `.env` à la racine du projet.
Vous pouvez utiliser le fichier `.env.example` comme base et modifier à votre guise

> **Note**
> Le frontend devrait rouler sur le port 3000 par défault.
> Vous pouvez modifier le port en exportant la variable d'environnement `PORT`

Pour lancer le serveur en mode developpement,

```shell
yarn dev
```

### API

Le frontend peut utiliser une API de démo, pour rendre le développement autonome.
Cette option est activée avec la variable d'environnement `NEXT_PUBLIC_USE_MOCK_API`
dans le fichier `.env`.

```sh
NEXT_PUBLIC_USE_MOCK_API=true
```

Si cette variable n'est pas présente, le serveur backend doit être défini dans
la variable `NEXT_PUBLIC_BACKEND_URL` et accessible, sinon l'application va
crasher.

### Tests unitaires

Le code utilise [vitest](https://vitest.dev/) et [React Testing Library](https://www.npmjs.com/package/@testing-library/react) pour les tests unitaires.

Pour rouler les tests, lancer

```
yarn test:unit
```

ou

```
yarn test:unit:tddTDD
```

Si on veut travailler en [TDD](https://www.ionos.fr/digitalguide/sites-internet/developpement-web/quest-ce-que-le-test-driven-development/) (Fortement recommandé!!)

#### Comment écrire de bons tests unitaires

La fonction d'un bon test unitaire est de valider que le code en test fait bien le travail pour lequel
il a été conçu. De plus, un bon test unitaire protege le code contre les régressions (code qui marchait avant mais ne marche plus à cause d'un changement récent).

Pour écrire des tests unitaires utiles, appliquez les principes suivants

- Ne testez pas les librairies, testez uniquement votre propre logique
- Testez/inspectez le DOM, pas les props (utilisez les principes fondateur de React)
- Appliquez le principe AAA: [Arrange-Act-Assert](https://www.hubvisory.com/fr/blog/le-aaa-cest-quoi)
- Simulez les dépendances tant que possible

Voir [cet article](https://medium.com/@lou.augey/faire-des-tests-unitaires-dans-les-applications-react-avec-jest-et-testing-library-cf6009401872) pour plus de contexte sur comment bien

## Conventions

Pour faciliter l'organisation du code, quelques conventions sont à mettre en
place et respecter tout au long du code. Elles concernent, la structure et le
contenu des répertoires, le style de code et le workflow de code.

### Répertoires

#### components

Le répertoire `components` contient les composants statiques et fonctionels.
Tous les composants créés ici doivent être "dumb" et n'avoir aucune dépendance
logique.

### `tests`

Pour rajouter des tests pour des composants, vous pouvez

- créer un dossier `__tests__` dans le dossier qui contient les composants, et mettre les tests dedans, ou
- mettre les tests dans le dossier `src/__tests__`.

Un fichier de test doit porter l'extension `.spec.tsx` pour être reconnu par la suite de test.

> [!WARNING] Ne mettez pas de fichiers de tests dans le dossier `pages`. Il est réservé aux fichiers de NextJS.

#### api

Le répertoire `api` contient toute la logique de connexion au backend.
Il y a actuellement 2 clients

- `LegacyAPI` qui se connecte à la version `v1` du backend
- `MockAPI` qui simule les requêtes API avec de la donnée de `fakerJS`.
  En fonction de la variable d'environnement (`NEXT_PUBLIC_USE_MOCK_API`), le système va automatiquement
  utiliser l'un ou l'autre.

#### widgets

Le répertoire `widgets` contient des [HoC](https://reactjs.org/docs/higher-order-components.html)
qui associent des composants et de la logique (généralement des requêtes API).

#### pages

Le répertoire `pages` contient les pages et le routage interne.
Les pages dynamiques vont utiliser `getServerSideProps` pour récuperer
la donnée coté serveur en mode `SSR` en utilisant le client API.

## Style de code

- La langue de travail est l'anglais (y compris pour les commentaires à
  l'intérieur du code).
- Préférer les composants `arrow functions` aux classes.
- Créer (beaucoup) de petits composants et combiner les composants dans des
  widgets.
- Utiliser des constantes pour les chaines de caractères.
- utiliser des noms de variable et fonction explicite plutot que mettre des
  commentaires.

## Pull Requests

Pour livrer du code, voici les étapes à suivre:

1. dans le projet associé, changer le status du ticket à `En cours`
2. créer une nouvelle branche locale pour le livrable
3. faire le développement dans la branche
4. tester localement les changements
5. faire un push vers Github
6. créer [une PR](https://docs.github.com/fr/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) pour la nouvelle branche
7. mettre un texte de description du travail fait
8. attendre que les test automatiques passent
9. envoyer une [demande de revue](https://docs.github.com/fr/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/requesting-a-pull-request-review)
10. effectuer et faire un push des corrections demandées, s'il y en a (sinon chapeau! :tada:)
11. Si la PR est validé, fusionner la PR. Mission accomplie! Sinon, retour à l'étape `10`.

Voici les procédures à respecter par rapport aux PR:

- Toutes les PR qui passent en revue doivent être basée sur `main`, ou `next`.
  Vous pouvez créer des PR temporaires pendant le developpement, mais faites en
  sorte de faire un `rebase` sur la branche de destination _avant_ de demander
  une revue.
- Les branches de **correctifs** doivent être basées sur la branche `main`.
- Les branches de **nouvelles fonctionnalités** sont à baser sur la branche `next`.
- Une PR par ticket. Ne pas combiner plusieurs tickets dans la même PR. Si des
  tickets sont liés, alors il faut combiner les tickets plutôt.
- Ne pas faire d'autres taches dans une PR que celle qui est prévue dans le ticket.
  Si il y a une amélioration à faire qui est hors-contexte, il faut lui faire un
  ticket, pour la programmer.
- Une PR qui contient un test, même sommaire, prendra toujours la priorité sur
  une PR sans test. **_Un test bien écrit qui passe a plus de valeur que 1000 commentaires_**
- Ne jamais travailler/committer directement dans `main`, `staging`, `next` ou
  `production`, _jamais_. Non, vraiment. **JAMAIS**!!
- Ne jamais merger une PR/branche qui ne passe pas les tests, _jamais_.
  Non, vraiment. **JAMAIS**!!

## Recommendations

- Ecrivez des tests
- De préférence, utilisez la fonction `create a branch` sous la section
  `Development` dans la barre de menu à droite des tickets. Cela permettra de lier
  la PR au ticket correspondant, et de le fermer automatiquement au merge de la PR.
- Ecrivez des tests
- Ne commencez pas un ticket sans avoir validé le livrable du ticket (e.g: ce
  qui fera qu'on considère le ticket comme résolu).
- Ecrivez des tests
- N'hésitez pas à faire des commits dans vos branches. En fait, je recommande
  de committer à chaque fois que vous allez passer à une autre fonction. Vos
  commits vous serviront d'historique, même dans la PR; et ils seront compressés
  en un seul commit au moment du merge de toute façon, donc allez-y.
- Ecrivez des tests
- Travaillez de façon itérative. N'essayez pas de faire du code parfait du premier
  coup. Commencez d'abord par régler le problème, _ensuite_ analysez comment
  améliorer votre code.
- Ecrivez des tests
- Ne faite pas d'abstraction prématurée. Le même code dans deux modules est un
  hasard. C'est à partir de **trois** modules que ça devient un pattern qu'il faut
  songer à réutiliser.
- Ecrivez des tests
- Ne stockez jamais de data dans le frontend. Le backend est la
  **seule source de vérité**.
- Ecrivez des tests
- Supprimez systématiquement tout code inutilisé (code commenté aussi).
- Ecrivez des tests
