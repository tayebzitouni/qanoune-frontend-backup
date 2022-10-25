# Qanoune frontend

- React
- Node 16.x

### Outils

Installer [pre-commit](https://pre-commit.com/#install)
Installer [commitizen](https://commitizen-tools.github.io/commitizen/)

### Installation

Cloner le repositoire

```shell
git clone git@github.com:Qanoune-platefome/frontend.git
cd frontend
```

Installer les dépendances

```shell
pre-commit install
yarn install
```

### Demarrer le site en dev

Créer un fichier `.env` à la racine du projet.

```
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_DASH_URL="http://localhost:4000"
NEXT_PUBLIC_STRIPE_PUBLIC_KEY="my_stripe_key"
FAST_REFRESH=false
NODE_ENV=dev
```

```shell
npm run frontend
```

### Deployer le site en production

Creer une release sur Github.
Le CD se chargera de mettre automatiquement la production à jour.

## Conventions

Pour faciliter l'organisation du code, quelques conventions sont à mettre en
place et respecter tout au long du code. Elles concernent, la structure et le
contenu des répertoires, le style de code et le workflow de code.

## Répertoires

#### components

Le répertoire `components` contient les composants statiques et fonctionels.
Tous les composants créés ici doivent être "dumb" et n'avoir aucune dépendance
logique.

#### pages

Le répertoire `Pages` contient les pages et le routage interne. Il ne doit pas
y avoir de logique dans ces pages, juste de l'assemblage de widgets.

#### stores

Le répertoire `stores` contient toute la logique Redux, groupée par feature.

#### widgets

Le répertoire `widgets` contient des [HoC](https://reactjs.org/docs/higher-order-components.html)
qui associent des composants et de la logique (redux ou autre).
Ces widgets sont ensuite utilisables par les pages.

## Style de code

- La langue de travail est l'anglais.
- Préférer les composants arrow fonctions.
- Créer (beaucoup) de petits composants et combiner les composants dans des
  widgets.
- Utiliser des constantes pour les chaines de caractères.
- Ne jamais stocker de data dans le frontend. Le backend est la seule source de
  vérité
- utiliser des noms de variable et fonction explicite plutot que mettre des
  commentaires.
- Supprimer systématiquement tout code inutilisé.

## Workflow

- Ne pas commencer un ticket si on n'a pas validé le livrable du ticket (e.g: ce
  qui fera qu'on considère le ticket comme résolu)
- Une PR par ticket. Ne pas combiner plusieurs tickets dans la même PR. Si des
  tickets sont liés, alors il faut combiner les tickets plutôt.
- Ne pas faire d'autres taches dans une PR que celle qui est prévue dans le ticket.
  Si il y a une amélioration à faire qui est hors-contexte, il faut lui faire un
  ticket, pour la programmer.
- Une PR qui contient un test, même sommaire, prendra toujours la priorité sur
  une PR sans test.
- Ne jamais travailler/committer directement dans `main`, _jamais_.
  Non, vraiment. **JAMAIS**!!.
- Ne jamais merger une PR/branche qui ne passe pas les tests, _jamais_.
  Non, vraiment. **JAMAIS**!!.
