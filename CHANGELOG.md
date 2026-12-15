# CHANGELOG

## 42.4.3 (En cours)

### Fixes

- **[13963]** - Corrections sur les commentaires
  - Correction commentaire dupliqué en cas de réponse
  - Correction changement de nom non pris en compte

### Misc

- **[14520]** - Ajout cache pour useSharePlatforms
- **[14739]** - Suppression RssSection inaccessible

[13963]: https://trac.saooti.net/ticket/13963
[14520]: https://trac.saooti.net/ticket/14520
[14739]: https://trac.saooti.net/ticket/14739

## 42.4.2 (14/12/2026)

### Features

- **[15142]** - Ajout droits pour création/édition émissions importées
- Export style focus

### Fixes

- **[14899]** - Correction suppression de lives en cas d'API indisponible
- **[15188]** - Correction problèmes champs date
  - Correctifs comportement
  - Améliorations d'accessibilité
  - Mise à jour de `@vuepic/vue-datepicker` en 14.1.0 : le calendrier ne réagit
    plus aux clics après un changement d'heure
- **[15191]** - Correction mineure de refresh de token dupliqué
- Corrige une race condition sur la navigation

### Misc

- **[15184]** - Affichage indicateur de troncature du planning radio

[14899]: https://trac.saooti.net/ticket/14899
[15142]: https://trac.saooti.net/ticket/15142
[15184]: https://trac.saooti.net/ticket/15184
[15188]: https://trac.saooti.net/ticket/15188
[15191]: https://trac.saooti.net/ticket/15191

## 42.4.1 (03/12/2026)

### Features

- Variable CSS `--octopus-page-background` : fond des pages (`.page-box`),
  `--octopus-background` par défaut ; les blocs (`.module-box`, champs…)
  gardent `--octopus-background`
- Variables CSS `--octopus-h1-font-family` à `--octopus-h6-font-family`
  (police des titres, `--octopus-font-family` par défaut)
- Variables CSS `--octopus-h1-letter-spacing` à `--octopus-h6-letter-spacing`
  (espacement des lettres des titres, `-0.03em` par défaut)
- `PodcastInlineList` : prop `titleClass`, classe ajoutée au titre (ex : `h1`
  pour lui donner le style d'un `h1` sans changer sa balise)
- `RadioPlanning` : prop `labelledBy`, id d'un titre existant (ex : le `h1`
  de la page) qui remplace son propre `h2` ; les titres des périodes passent
  alors en `h2`

### Fixes

-  Correction appel API pour `LiveList`

### Accessibility

- `SnackBar` :
  - messages annoncés par les lecteurs d'écran (région `role="status"`, RGAA
    7.5)
  - les messages ne se ferment plus au clic (fermeture à la souris uniquement),
    seulement après `holdTime` ; leur fermeture est suspendue pendant leur
    survol

### Misc

- Export direct de `SnackBar` (en plus de `getSnackbar`)
- Mise à jour saooti-player en 0.3.1
- Affichage de la version du player dans le footer

## 42.4.0 (30/11/2026)

### Features

- **[14959]** - Intégration librairie saooti-player
- **[14510]** - Affichage du programme radio sur deux semaines

### Accessibility

- Amélioration retour visuel pour élément sélectionné
- Correction petit soucis d'accessibilité avec logo dans TopBar
- Ajout OctopusTabsList, un composant d'onglets accessible
- Suppression `vue3-lazyload` (génère du html non conforme RGAA 8.2)
- Activation au clavier (Espace) des boutons des menus déroulants de
  `CategoryList`, `CommentList`, `CommentMoreActions` et `ShareAnonymous`

### Fixes

- **[15153]** - Correction ajout émojis avec ClassicInputText
- Correction styles absents des notifications (`MessageModal`) en production
- Correction clic souris sur les boutons des menus `ClassicPopover` (dont
  « Déconnexion » du menu utilisateur)

[14959]: https://trac.saooti.net/ticket/14959
[14510]: https://trac.saooti.net/ticket/14510
[15153]: https://trac.saooti.net/ticket/15153

## 42.3.5 (26/11/2026)

### Features

- **[14991]** - Ajout nouveaux réseaux sociaux
- **[15093]** - Activation du mode strict
- `OctopusSelect` et `OctopusMultiselect` s'ouvrent vers le haut s'il n'y a pas
  assez de place vers le bas

### Fixes

- **[14985]** - - Correction filtrage sur contenu dans la portée des droits
- Correction fonctionnement de `ClassicEmojiPicker`
- Correction et amélioration a11y de OctopusSelect
- Désactivation risque XSS avec modales

### Misc

- **[14869]** - Infobulle pour expliquer option désactivée
- **[15111]** - Affichage d'un message quand la rubrique en focus n'a pas de
  contenu
- **[15116]** - Ajout d'un debounce sur la recherche ClassicMultiselect +
  OrganisationChooser
- `{a11y}` Amélioration affichage switch de `ClassicCheckbox`
- Ajoute de quoi afficher la version actuelle du front dans le footer

[14869]: https://trac.saooti.net/ticket/14869
[14985]: https://trac.saooti.net/ticket/14985
[14991]: https://trac.saooti.net/ticket/14991
[15093]: https://trac.saooti.net/ticket/15093
[15111]: https://trac.saooti.net/ticket/15111
[15116]: https://trac.saooti.net/ticket/15116

## 42.3.4 (9/11/2026)

### Fixes

- `PodcastInlineList` : prise en compte de `requirePopularSort` et
  `lastThreeMonths` dès le premier chargement, la liste affichait les derniers
  épisodes alors que l'onglet "Les plus populaires" était actif

### Misc

- Ajout composant d'overlay de chargement
- `PodcastInlineList` : fusion avec `PodcastSwiperList`, qui est supprimé (non
  exporté, sans impact pour les projets utilisant `getPodcastInlineList`)
- `{a11y}` Ajustements de nombreux composants pour conformité RGAA
  - Suppression de l'autofocus sur la recherche dans les pages qui ne sont pas
    des pages de recherche
  - `ListPaginate` : correction critères 7.4 (changement de contexte et
    changement de focus en changeant la taille des éléments affichés), 7.5 (
    statut non remonté lors des chargements), et 12.8 (correction ordre de
    tabulation).
  - `PodcastList`/`PodcastFilterList` : suppression du focus auto
  - `PodcastList` : correction de la hierarchie des titres
  - `EmissionItem`/`PlaylistItem`/`PresentationItem`/`RadioItem` : ajout de
    titres (critère 9.1), lien limité au titre et étendu à la carte par CSS
    (critère 8.2, liens et boutons imbriqués), et images décoratives sans
    `title` (critère 1.2)
  - `ShareAnonymous`/`ClassicPopover` : correction navigation au clavier dans
    les menus
  - `AccessibilityModal`/`QrCode`/`ShareNewsletter`/`SharePlayerColors` :
    correction contrôle par clavier & contraste du toggle de format
  - `PodcastInlineListTemplate` : état des boutons de tri restitué aux
    technologies d'assistance (critère 7.1)
  - `ShareAnonymous`/`SubscribeButtons`/`PlayerSpeedButton`/`CommentList`/
    `CommentMoreActions` : menus utilisables sans feuilles de styles, avec
    l'API Popover (critère 10.3)
  - `SubscribeButtons` : pas de bouton "Voir plus" vide sans feuilles de styles
    (critère 10.3)
  - `EmissionPage`/`PlaylistPage` : images décoratives sans `title` (critère
    1.2)
- Ajout nouvelles icones réseaux sociaux

## 42.3.3 (04/10/2026)

### Fixes

- **[15065]** - Corrections problèmes commentaires
  - Correction réponses aux commentaires en mode websocket
  - Correction déconnexions aléatoires non visibles

### Misc

- Ajout option pour icones monochromes pour les plateformes
- `{a11y}` Ajustements conformité RGAA pour affichage de listes
- `{a11y}` Ajout composant pour ouvrir des liens externes
- `{a11y}` Ajustements de nombreux composants pour conformité RGAA
  - `ListPaginate`/`PaginateParams`/`ClassicSelect` : correction validité html
    généré
  - `AnimatorItem`/`SwiperList` : amélioration affichage en cas de CSS désactivé
  - `ClassicMultiselect`/`PlayerCompact` : ajustement CSS pour régler problème
    de contraste avec certaines chartes client
  - `PodcastImage`/`PodcastItem`/`PodcastPlayButton` : corrections pour critères
    7.x (interactivité des scripts) et meilleure compréhension des informations
  - `SwiperList` : adaptation pour compatibilité avec technologies d'assistance
  - `PlayerPlayButton`/`ListPaginate` : restitution des changements de statut
- Mise à jour dépendances

[15065]: https://trac.saooti.net/ticket/15065

## 42.3.2-fix2 (20/11/2026)

### Fixes

- **[14967]** - Correction téléchargement fichier avec pub
- **[15125]** - Correction problèmes de sécurité
  - Correction sécurité téléchargement fichiers
  - Correction risque sur la déconnexion
  - Correction retour à la page courante après connexion quand
    son URL contient des paramètres

[14967]: https://trac.saooti.net/ticket/14967
[15125]: https://trac.saooti.net/ticket/15125

## 42.3.2-fix (10/11/2026)

### Fixes

- Correction d'une erreur lors de la récupération de la portée des droits de
  l'utilisateur empêchant l'édition sur tout le contenu

## 42.3.2 (30/10/2026)

### Features

- Ajout d'un indicateur de status pour le module de commentaires

### Fixes

- **[14085]** - Correctif quand aucune publicité par défaut
- **[14985]** - Correction filtrage focus incorrect
- **[15012]** - Problème récupération rubrique restreinte quand trop de
  rubriques
- Correction connexion/reconnexion module de commentaires

### Misc

- Ajout titres sur pages émissions/épisodes pour conformité RGAA
- Amélioration de la conformité RGAA
- Amélioration performance tests unitaires
- Ajout règles eslint pour accessibilité
- Ajout option pour afficher titre d'émission dans PodcastItem

[14085]: https://trac.saooti.net/ticket/14085
[14985]: https://trac.saooti.net/ticket/14985
[15012]: https://trac.saooti.net/ticket/15012

## 42.3.1 (13/10/2026)

### Fixes

- **[14600]** - Correction lecture live sur chrome
- **[14831]** - Correction problème géneration traduction
- **[14942]** - Correction composant `QrCode` pour usage multiple
- Corrections erreurs dans `ClassicDatePicker` dues à la mise à jour de
  `vue-date-picker`
- Correction valeurs custom dans OctopusMultiselect

[14600]: https://trac.saooti.net/ticket/14600
[14831]: https://trac.saooti.net/ticket/14831
[14942]: https://trac.saooti.net/ticket/14942

## 42.3.0 (9/10/2026)

### Features

- **[14592]** - Option pour pavé de navigation en haut des listes
- **[14847]** - Ajout support pour transcription sur plusieurs lignes
- **[14923]** - Ajout sélecteur d'icônes
- Affichage des rubriques sur la page d'émission
- Ajout d'options pour configurer les barres de recherche
- Ajout de l'option de fermer les `ClassicAlert`

### Fixes

- **[14724]** - Correction liens dans `ClassicPopover`
- **[14788]** - Affichage d'un message quand écoute d'un épisode géobloqué dans
  SmartLink
- **[14937]** - Correction récupération scope hors organisation active

### Misc

- **[14810]** - Améliorations de parcours
  - Lien vers menu d'administration dans menu utilisateur
- Mise en place de Husky
- Mise en place de lint-staged
- Mise à jour des dépendances
- Identification de certaines routes par nom
- Ajout `src/style/_breakpoints.scss` pour simplifier la gestion des breakpoints

[14592]: https://trac.saooti.net/ticket/14592
[14724]: https://trac.saooti.net/ticket/14724
[14788]: https://trac.saooti.net/ticket/14788
[14810]: https://trac.saooti.net/ticket/14810
[14847]: https://trac.saooti.net/ticket/14847
[14923]: https://trac.saooti.net/ticket/14923
[14937]: https://trac.saooti.net/ticket/14937

## 42.2.2 (02/10/2026)

### Fixes

- Correction problème lecture radio sur organisation sécurisée

## 42.2.1 (01/10/2026)

### Misc

- Ajout paramétrage pour affichage header podcastmaker

## 42.2.0 (28/09/2026)

### Features

- **[14876]** - Ajout d'une option pour rechercher uniquement les épisodes de
  l'utilisateur courant
- **[14878]** - Utilitaires apple video + slot message erreur

### Fixes

- **[14799]** - Tri par ordre alphabétique dans menu "sous organisation"

### Misc

- **[14727]** - Export des classes liées aux adservers
- Ajustement texte pour sélecteur de focus

[14727]: https://trac.saooti.net/ticket/14727
[14799]: https://trac.saooti.net/ticket/14799
[14876]: https://trac.saooti.net/ticket/14876
[14878]: https://trac.saooti.net/ticket/14878

## 42.1.2 (24/09/2026)

### Features

- **[14358]** - Affichage d'un message en cas d'erreur de publication
  ApplePodcast

### Fixes

- La non publication d'un épisode ne vient plus masquer les erreurs

[14358]: https://trac.saooti.net/ticket/14358

## 42.1.1 (24/09/2026)

### Fixes

- Correction erreur ClassicWysiwyg

### Misc

- **[14825]** - Mise à jour date copyright

[14825]: https://trac.saooti.net/ticket/14825

## 42.1.0 (23/09/2026)

### Features

- **[14799]** - Sélecteur de "sous organisation"
  - Ajout d'un sélecteur dans le header
  - Auto sélection si l'utilisateur a une portée de droits
- **[14860]** - Ajout lien vers smartlink dans menu émission
- Ajout d'un helper pour vérifier l'activation des fonctionnalités
- Ajout de variables CSS pour configurer menus popover

### Misc

- **[14822]** - Changement nom pour plateforme apple
- Renommage de la page error en error-403

[14799]: https://trac.saooti.net/ticket/14799
[14822]: https://trac.saooti.net/ticket/14822
[14860]: https://trac.saooti.net/ticket/14860

## 42.0.5 (21/09/2026)

### Fixes

- Correction couleur player radio/pub
- Correction dun problème daffichage de PresentationLayout sur écrans > 960 &
  < 1550

### Misc

- Amélioration build de développement pour vue dev tools

## Misc

- Mise à jour de dépendances pour corriger des vulnérabilités

## 42.0.4 (07/09/2026)

### Misc

- Ajustement des éléments `PresentationItem` pour podcastmaker
- La non récupération du scope de l'utilisateur n'empêche plus la connexion

## 42.0.3 (31/08/2026)

### Fixes

- Correction CacheStore ne pouvant pas s'initialiser dans certaines
  circonstances

## 42.0.2 (28/08/2026)

### Fixes

- **14793** - Affichage message plus pertinent pour RightsIndicator

## 42.0.1 (28/08/2026)

### Misc

- Ajout de nouvelles variables CSS pour configuration des titres

## 42.0.0 (25/08/2026)

### Features

- **14594** - Implémentation des droits associés aux rubriques (anciennement
  sous-organisations)
  - Ajout support 'mode' pour rubriquage afin de préparer les sous organisations
  - Ajout endpoints gestion portée des droits utilisateur
  - Ajout droits création/édition rubriques/rubriquages
  - Récupération de la portée de droits des utilisateurs lors de leur
    connexion
  - Vérification des droits en fonction de la portée, et ajout de
    `RightsIndicator` sur les podcasts & émissions
  - Ajout fonction de test des droits pour le chapitrage
- **14670** - Affichage d'un message explicite en cas de contenu bloqué
- Refacto export et configuration de build pour résoudre problème import
  internes
- Ajout de nouvelles méthodes dans l'API de rubriques
- Passage des slots de ClassicRadioLabel vers ClassicRadio
- Correction build pour tests
- Extension du système RightsIndicator pour simplifier son usage dans d'autres
  cas (cf RightsWrapper)
- Ajout de 'restrictive-rubrique' pour les infos additionnelles des éléments de
  présentation

### Fixes

- **14747** - Récupération des animateurs pour conversion `SimplifiedPodcast`
  -> `Podcast`
- Correction chargement composants stub suite à changement build
- Correction affichage Octopus(Multi)Select dans ClassicPopover
- Correction style Footer non scopé

### Misc

- Ajout props utilitaires pour ClassicHelpButton et ClassicTabs
- Mise à jour des dépendances

## 41.12.1 (19/08/2026)

**Features**

- Ajout de nouvelles fonctions dans l'api `rubriqueApi`
- Option de `AdvancedSearch` pour ne pas afficher le filtre de groupe
- Ajout callback sur fermeture de notifications

**Fixes**

- Correction d'une anomalie de chargement du style de la modale utilisée par
  `ClassicNotifications`
- Ajout mode alternatif pour la récupération des épisodes dans
  `PodcastPresentationList`
- Affichage des infos additionelles dans PresentationItem même sans description
- Gestion des erreurs dans downloadHelper

**Misc**

- Suppression de la marge entre le titre et le contenu pour `PresentationLayout`
- Uniformisation espacement pour composants PM
- Mise à jour règles eslint
- Ajustement couleurs pour boutons secondaires

## 41.12.0 (13/07/2026)

**Features**

- Export de `colorFromString` pour usage hors du sdk
- Ajout d'un composable `useSticky` pour déterminer quand un élément sticky se
  déclenche
- Ajout de `@stylistic/eslint-plugin` et mise à jour des règles eslint
- Ajout d'un prop dans `ClassicPopover` pour modifier le z-index
- Ajout d'un slot `option` pour `ClassicSelect`
- Composants `Octopus`
  - Ajout de `OctopusSelect`, une version moderne de `ClassicSelect`
  - Mise en commun de code entre `OctopusSelect` & `OctopusMultiselect`
  - Ajustement de `OctopusMultiselect` pour fonctionner correctement avec des
    objets identiques avec références différentes
  - Ajout de nouvelles options à `OctopusMultiselect` pour permettre la saisie
    de données et avoir une meilleure UX en cas de longue liste
- Ajout de nouvelles classes utilitaires dans le css
- Ajout de nouvelles options d'apparence pour `ClassicButton`
- Changement propriété principale de `ClassicButtonGroup` pour plus de cohérence
- Ajout de variables CSS pour configurer l'aspect de divers boutons
- Ajout d'une propriété SDK permettant d'afficher des tags sur les éléments de
  type `PresentationItem`
- Ajout de l'api `rubriqueApi`

**Fixes**

- Correction d'une exception dans `deepEquals` si la comparaison est faite entre
  une variable primitive et un objet
- Correction du placement du header `PodcastmakerHeader`

**Misc**

- Mise à jour des règles eslint

## 41.11.1 (17/06/2026)

**Fixes**

- **14257** - Correction lecture radio depuis orga sécurisée
- **14587** - Correction détection de langue pour les sous-titres

## 41.11.0 (05/06/2026)

**Features**

- **14327** - Ajout droits pour éléments médiathèque
- **14494** - Ajout droits pour accès enregistrements
- Revue du système de droits
  - Propose maintenant des fonction `get*Right`, permettant d'obtenir la raison
    du rejet
  - Les anciennes fonctions `can*` existent toujours et sont dérivées des
    nouvelles
  - Ajout du composant `RightsIndicator` pour faciliter l'affichage des droits
    de l'utilisateur sur un élément particulier
- Ajout du composant `ClassicTabs` pour simplifier la gestion d'onglets
  - `ClassicNav` est déprécié en conséquence
- Ajout du composant `OctopusMultiselect`, un composant plus moderne pour les
  choix multiples
- Ajout de l'api `mediathequeApi`

**Fixes**

- **14549** - Suppression du fond de `ClassicAvatar` quand l'image est définie
- Correction des problèmes de placement de `ClassicPopover`
  - Les props `constraintHeight` & `relativeClass` sont maintenant dépréciés

**Misc**

- Mise à jour eslint
- Déplacement de diverses dépendances dans `peerDependencies`
- Suppression des propriétés liées aux media dans `FilterStore`

## 41.10.9 (01/06/2026)

**Fixes**

- **14539** - Ajout droits pour accès règles RSS

## 41.10.8 (29/05/2026)

**Fixes**

- **14524** - Accès aux aggrégateurs sans authentification

## 41.10.7 (28/05/2026)

**Fixes**

- **14534** - Correction affichage boutons de plateformes

**Misc**

- Mise à jour dépendances

## 41.10.6 (27/05/2026)

**Fixes**

- **144228** - Correction lecture épisodes non publiés sur orga sécurisée

## 41.10.5 (26/05/2026)

**Features**

- Possibilité de désactiver l'affichage des podcasts dans `EmissionPlayerItem`

**Fixes**

- **14486** - Tri des saisons sur la page d'émission

## 41.10.4 (13/05/2026)

**Fixes**

- **14384** - Correctifs identification des plateformes
  - Envoi de l'organisationId correct quand non connecté
  - Correction taille des `ClassicAvatar`
- Imports de stores relatifs dans `EmissionList`
- Limitation de la largeur des messages de `ClassicHelpButton`

**Misc**

- Ajout de `ClassicButton`, un bouton intégrant des éléments d'accessibilité
- Ajustement style boutons désactivés avec `aria-disabled`

## 41.10.3 (04/05/2026)

**Fixes**

- Correction index invalide suite à 41.10.2

## 41.10.2 (04/05/2026)

**Misc**

- Suppression de RadioFrance des plateformes audio, afin d'utiliser la
  nouvelle fonctionnalité d'identification des plateformes audio

## 41.10.1 (04/05/2026)

**Fixes**

- **14469** - Correction récupération incorrecte de la configuration de
  traduction de l'organisation

## 41.10.0 (04/05/2026)

**Features**

- **14384** - Changements système d'aggregateurs
  - Mise en place de `aggregatorsApi` pour faciliter les requêtes
  - Ajout de fonctions utilitaires pour les droits
  - Intégration des plateformes personnalisées à `useSharePlatforms`
- Ajout d'un composant `ClassicAvatar` pour identifier des éléments avec une
  image ou lettre sur fond coloré
- Ajout event `blur` sur `ClassicInputText`
- Amélioration accessibilité `ClassicInputText`
- Ajout composant `ClassicButtonGroup`
- `ClassicRadio` calcule automatiquement un id si non défini
- Ajout `radioApi`
- Ajout d'un helper `gap-X` pour contrôler l'espacement des éléments flex
  - Fonctionne comme le helper de marges `mt-X`
- Utilisation d'un store à la place d'un composable pour la gestion des
  notifications

**Fixes**

- **14353** - Correction erreur sur page radio
- **14354** - Correction recherche par tag
- Correction timer dans `ClassicInputText` faisant échouer les tests de manière
  aléatoire

**Misc**

- Ajustement affichage bouton play de `RadioImage`
- Correction vulnérabilité xmidom
- Mise à jour dépendances

## 41.9.6 (20/04/2026)

**Features**

- Ajout `transcriptionApi.updateTranslation`

**Misc**

- Correction lien label avec checkbox/switch

## 41.9.5 (17/04/2026)

**Fixes**

- **14433** - Correction problème lecture vidéo

## 41.9.4 (16/04/2026)

**Features**

- Ajout fonction de formattage de date dans `useDayjs`
- Ajout props de configuration pour `SubscribeButtons`
- Ajout de définition de nouvelles annotations d'émission
- Ajout de variables CSS pour la configuration de l'aspect du player

**Fixes**

- **14433** - Rétablissement bouton play vidéo
- **14442** - Correction anomalie calcul langues
- **14445** - Correction appel génération transcription

**Misc**

- Mise à jour dépendances avec vulnérabilités

## 41.9.3 (10/04/2026)

**Features**

- Export de `useDayjs` pour un dayjs avec réactivité

**Fixes**

- Correction affichage compteur limite quand champ caché

## 41.9.2 (07/04/2026)

**Features**

- **12535** - Amélioration de la sélection de la langue utilisée
  - Prend maintenant en compte les langues alternatives du navigateur
  - Prend en compte les langue "de base" des variantes (par exemple "fr" sera
    utilisé pour un utilisateur "fr-CH")

**Fixes**

- Correction tests

## 41.9.1 (07/04/2026)

**Features**

- **12535** - Améliorations pour la traduction
  - La régénration de la transcription invalide les données de
    `PodcastRawTranscript`
- **14406** - Ajout de `useDayjs` qui permet d'avoir des dates réactives 
- Mise à jour des droits relatifs aux transcriptions/traductions
- Ajout de nouveaux endpoints à `transcriptionApi`
- Ajout nouveaux exports:
  - composable `useTranslation`
  - types `TranslationData`, `ModifyPodcastConfig`
  - énumération `TranslationState`
- Améliorations composants :
  - `ClassicInputText` en mode `textarea` scrolle en haut du contenu par défaut
  - `ClassicAlert` a maintenant un props `text` qui enlève le font et la bordure

**Fixes**

- **14330** - La page d'émission propose uniquement le dernier épisode
  **valide** à la lecture

## 41.9.0 (31/03/2026)

**Features**

- **12535** - Implémentation de la traduction des sous-titres
  - Mise en place de l'api `transcriptionApi` pour simplifier les appels
  - Ajout du composable `useTranslation` pour regrouper les opérations relatives
    aux traductions
  - `PodcastRawTranscript` permet maintenant de choisir la langue de la
    transcription
    - La langue la plus pertinente pour l'utilisateur est sélectionnée par
      défaut
  - La transcription affichée dans le player correspond à la langue la plus
    pertinente disponible
- **14357** - Affichage des sous-titres et résumés d'épisodes, et des
  sous-titres des émissions
  - Ajout de nouveaux paramètres pour contrôler cet affichage :
    - `hideSubtitle` dans `emissionPage` & `podcastPage`, pour cacher les
      sous-titres
    - `descriptionOrSummary` dans `emissionPage`, pour choisir quel élément
      afficher
- **14387** - Affichage du numéro de saison et d'épisode, ainsi que du type
  d'épisode dans les `PodcastItemInfo`
- La configuration eslint est maintenant exportée, elle peut donc être intégrée
  telle quelle dans les projets se basant sur le SDK
- Ajout d'options de configuration pour `ClassicLoading` et `ClassicSpinner`

**Fix**

- **14404** - Correction affichage de la transcription dans le cas de preroll/
  postrolls multiples
- Correction `z-index` des boutons de `SwiperList`
- La propriété `focus` de `ClassicInputText` est à `false` par défaut

**Misc**

- Correction warning avec les icônes de `useSharePlatforms`
- Ajustement composants pour les podcastmakers
- Mise à jour des dépendances
- Les exports d'organisation viennent du SDK et non plus du package parent

## 41.8.4 (24/03/2026)

**Fix**

- **14291** - Correction vérification sur droits de transcription

## 41.8.3 (23/03/2026)

**Fix**

- **14083** - Correction affichage saisons sur page émission s'il y a un creux
  (par exemple saisons 2, 3, et pas de 1)
- **14373** - Correction taille icone Radio France

## 41.8.2 (23/03/2026)

**Fix**

- **14083** - Ajustements système de saison
  - Le bon dernier épisode est récupéré sur les pages d'émissions
  - Les saisons sont correctement énumérées sur les pages d'émissions

## 41.8.1 (20/03/2026)

**Fix**

- Correction `EmissionPlayerItem` ne permettant pas de lire un épisode

## 41.8.0 (18/03/2026)

**Features**

- **14083** - Ajout des fonctionnalités de saisons et types d'épisodes
  - Ajout des propriétés relatives aux saisons sur les émissions et les épisodes
  - `PodcastFilterList` permet de regrouper les épisodes en saisons
  - `EmissionPage` affiche ses épisodes en saisons si définies
  - `PodcastModuleBox` affiche le numéro de saison et d'épisode du podcast si
    définis et que le `seasonMode` permet leur affichage
- Ajout d'une classe `required` pour afficher une asterisque sur les champs
  requis

**Fix**

- **14291** - Activation du bouton de génération de la transcription suite à
  correction des droits

## 41.7.3 (11/03/2026)

**Features**

- Intégration du composable de vérification des droits

**Fix**

- Correction affichage épisodes à valider pour `PODCAST_VALIDATION`.

## 41.7.2 (10/03/2026)

**Fix**

- Correction tri épisodes dans `PodcastPresentationList`

## 41.7.1 (10/03/2026)

**Fix**

- Correction lecture épisodes sur organisations sécurisées
- Correction prise en compte paramètres SDK smartlink

## 41.7.0 (09/03/2026)

**Features**

- **14298** - Les épisodes à valider sont visibles par défaut quand
  l'utilisateur a les droits nécessaires
- **14299** - Ajout de la plateforme 'Radio France'
- **14301** - Ajout option `smartLink.showOnlyFirstParagraphInDescription` pour
  tronquer la description à un paragraphe dans le SmartLink

**Fix**

- **14235** - Correction affichage images avec caractères spéciaux dans leur nom
- Correctifs visuels smartlink :
  - Force le style du titre pour éviter overrides involontaires
  - Amélioration de l'affichage si le contenu est long
- Ajout du paramètre de recherche `validity`/`vl` dans les props de route

**Misc**

- Mise à jour des dépéndances

## 41.6.1 (04/03/2026)

**Fix**

- Correction code généré de newsletter

## 41.6.0 (03/03/2026)

**Features**

- Le smartlink affiche le lien vers saooti play si le podcastmaker n'est pas
  défini

**Fix**

- Correction écoute épisodes non validés quand connecté

**Misc**

- Ajout utilitaire pour les plateformes de partage

## 41.5.10 (02/03/2026)

**Misc**

- Mise à jour des dépendances

## 41.5.9 (25/02/2026)

**Fix**

- Autorise les utilisateurs `PODCAST_VALIDATION` à voir les épisodes à valider

## 41.5.8 (24/02/2026)

**Fix**

- Correction "Tout sélectionner" du `ClassicMultiselect`

## 41.5.7 (20/02/2026)

**Fix**

- Correction affichage composants utilisant `swiper`

## 41.5.6 (20/02/2026)

**Misc**

- Ajout d'un props pour ajouter une entrée permettant de sélectionner toutes les
  entrées dans `ClassicMultiselect`

## 41.5.5 (16/02/2026)

**Fix**

- Correctif pour la lecture de lives/radio sur Organisation sécurisée sous
  chrome
- Correction affichage critère de filtrage pour épisodes à valider

**Misc**

- Ajout de `frameborder="0"` dans les iframes miniplayer
- Ajustements de composants génériques

## 41.5.4 (12/02/2026)

**Misc**

- Ajouts d'options pour customiser les éléments de `TopBar`
- Ajout d'un slot `bottom` pour `PlaylistPage`

## 41.5.3 (09/02/2026)

**Fix**

- Enregistrement stats d'écoutes pour vidéos Digiteka

**Misc**

- Correction double slash dans sharePath

## 41.5.2 (06/02/2026)

**Misc**

- Remise en place du style correct pour la plupart des boutons boutons
- Export de `PodcastList` de playlists

## 41.5.1 (04/02/2026)

**Fixes**

- Correction d'un problème de lecture des lives sous chrome

## 41.5.0 (02/02/2026)

**Features**

- Paramètres SDK
  - Il est maintenant possible de changer le critère de tri dans les résultats
    de recherche

**Fixes**

- `ClassicPopover` se ferme correctement après perte de focus

**Misc**

- Mise à jour du système de tests pour mieux fonctionner avec pinia

## 41.4.2 (28/01/2026)

**Misc**

- Ajout export de composants jusque là non accessibles

## 41.4.1 (26/01/2026)

**Fixes**

- Corrige une anomalie sur les podcastmakers due à une mise à jour de
  l'organisation trop aggressive

## 41.4.0 (26/01/2026)

**Features**

- Paramètres SDK
  - Il est maintenant possible de forcer le filtrage par plusieurs rubrique, et
    non plus seulement une
  - Il est maintenant possible de forcer le filtrage sur des rubriquages exclus
  - Option de configuration pour afficher l'heure de publication des podcasts
    en plus de la date
  - Option de configuration pour limiter le nombre de tags affichés sur les
    pages d'émission et de podcast
  - Option de configuration pour les players en haut de page
  - Option de configuration pour ouvrir le player en grand par défaut
  - Option de configuration pour afficher un message informatif sur l'IA pour
    la transcription dans le player
  - Option de configuration pour ne pas fermer le player à la fin de la lecture
- La page de playlist des podcastmakers affiche maintenant les boutons pour
  s'abonner sur les différentes plateformes

**Fixes**

- Correction affichage bouton play des `PodcastPresentationList` sur mobile

**Misc**

- Ajustements affichage SmartLink
- Ajout de quelques textes localisés

## 42.3.3 (23/01/2026)

**Fixes**

- Correction anomalie pagination sur épisodes

## 42.3.2 (14/01/2026)

**Misc**

- Amélioration du système de plateformes de distribution
  - Les plateformes affichées en bas de page d'émission sont maintenant gérées
    par le frontoffice, et non le sdk
  - Suppression de la localisation des noms, cela empêchait l'usage du
    composable à différents endroits, et n'était pas pertinent (ce sont des
    marques, il n'y a pas de localisation)
- Les erreurs de récupération des commentaires ne renvoient plus sur une page
  d'erreur

## 41.3.1 (09/01/2026)

**Features**

- Recherche avancée
  - Ajout du filtrage par groupe sur les émissions
  - Ajustement filtrage par groupe sur les podcasts
- Miniplayer
  - Ajout d'une option de hauteur automatique
- Les liens dans les descriptions s'ouvrent maintenant dans un nouvel onglet

**Fixes**

- Suppression d'un lien SmartLink oublié sur les playlists.
- Correction d'affichage des descriptions html dans les SmartLinks

**Misc**

- Producteur mis à jour lors de la consultation d'une émission/playlist/podcast
  quand non connecté

## 41.3.0 (09/01/2026)

**Features**

- Affichage des flux RSS définis sur les playlists
- Ajout d'une page de smartlink pour les émissions et les playlists
  - Affiche les informations de base de l'émission/la playlist
  - Affiche les liens vers les différents diffuseurs définis
  - Affiche un bouton de lecture du dernier épisode
  - Affiche un lien vers le podcastmaker, si défini
- Mise en place d'un système de layouts (cf [documentation](./doc/routing.md))
- Plateformes de distribution
  - Factorisation du code pour simplifier la réutilisation
  - Mise en place du composable `useSharePlatforms`
  - Ajout de PodBean, Podcast Republic, et Castbox
- Ajout du composable `useSharePath`
  - Regroupe la logique pour le calcul des paths pour les liens partagés

**Misc**

- Début de [doc](./doc/README.md)
- Début mise en place de tests unitaires

## 41.2.1 (05/01/2026)

**Fixes**

- Recherche avancée
  - Correction chargements groupes & ayants-droits depuis routing
  - Filtrage des groupes par organisation

**Misc**

- Export des routes principales pour réutilisation dans projets incluant le SDK

## 41.2.0 (05/01/2026)

**Features**

- Ajout d'un système de notifications
  - Intégrez `ClassicNotification` dans la vue principale pour afficher les
    notifications
  - Utilisez le composable `useNotifications` pour contrôler l'affichage des
    notification depuis n'importe quel composant
- Ajout du composant `ClassicDataTable` pour afficher des tableaux de données
  facilement
- Ajout du composant `ActionButton` pour faire un bouton déclenchant une action,
  avec confirmation optionnelle
- Ajout du composant `ClassicBigChip` pour afficher des éléments simples
- Ajout du composant `EmissionGroupChooser` pour sélectionner un groupe
  d'émissions parmis ceux définis
- Ajout de la bibliothèque d'icones `src/components/icons.ts` pour uniformiser
  les icones au sein des différents projets
- Ajout de l'API groupes
- Ajout du filtrage par groupe sur les podcasts

**Fixes**

- Les mots-clés définis à la fois sur une émission et sur un épisode de cette
  émissions ne s'affichent qu'une seule fois lors de la consultation de cet
  épisode
- Le bouton de lecture vidéo ne disparait plus quand on lit une autre vidéo
- Correction des épisodes avec vidéos n'apparaissant plus lors de la
  consultation des émissions
- `ClassicHelpButton` utilise le string `relative-class` au lieu du booléen
  `relative` pour déterminer l'élément parent.

## 41.1.15 (19/12/2025)

**Fixes**

- Correction de l'affichage de certaines émission sur iPhone

**Misc**

- Troncature des descriptions d'émissions sur mobile

## 41.1.14 (18/12/2025)

**Misc**

- Ajustements affichage pour smartphones

## 41.1.13 (18/12/2025)

**Misc**

- Ajustements affichage pour smartphones

## 41.1.12 (18/12/2025)

**Feature**

- Ajout option de configuration dans `SdkParam` pour désactiver l'affichage des
  mots-clés.

## 41.1.11 (16/12/2025)

**Misc**

- Export de `ClassicWysiwyg`

## 41.1.10 (15/12/2025)

**Misc**

- Les pages d'émissions et d'épisodes peuvent afficher le titre de l'émission
  en header
- Ajustement pour assurer l'affichage d'épisodes d'émissions différentes dans
  `PodcastPresentationList`.

**Fixes**

- Correction d'un problème de lecture des lives sous Firefox

## 41.1.9 (11/12/2025)

**Fixes**

- Correction recherche dans `PodcastList`

## 41.1.8 (10/12/2025)

**Fixes**

- Correction recherche dans `PodcastList`

## 41.1.7 (10/12/2025)

**Misc**

- Ajout API podcast
- Utilisation search V2 pour les podcasts

## 41.1.6 (10/12/2025)

**Fixes**

- `playlistApi.getContentFull` ne récupère chaque émission & organisation qu'une
  seule fois

## 41.1.5 (10/12/2025)

**Misc**

- Ajout API playlist, emission, et organisation
- Utilisation content V2 pour la récupération du contenu des playlist

## 41.1.4 (04/12/2025)

**Misc**

- Passage de `pinia` à version `>=2.3.0`
  - *Podcastmaker* utilise la version `^2.3.0`
  - *Frontoffice* utilise la version `^3.0.3`

## 41.1.3 (04/12/2025)

**Misc**

- Les épisodes peuvent être écoutés dès qu'ils ne sont plus au statut "Planned"

## 41.1.2 (03/12/2025)

**Fixes**

- Correction lien de `EmissionPresentationItem`

## 41.1.1 (01/12/2025)

**Fixes**

- Passage de `pinia` en *peerDependency*

## 41.1.0 (01/12/2025)

**Features**

- Accélération `selectOrganisation`
- Ajout d'options de personnalisation à `EmissionInlineList`
- Ajout d'options de personnalisation à `EmissionPresentationItem`
- Ajout des composants `PresentationLayout` & `PresentationItem`
  - `PresentationLayout` permet de simplement disposer quelques éléments
  - `PresentationItem` permet de simplement afficher une image avec description
- Ajout de `PodcastPresentationList`, pendant podcast de `EmissionPresentationList`

**Fixes**

- Correction taille variable de `EmissionItem`

**Misc**

- Réécriture de `EmissionPresentationItem` & `EmissionPresentationList` pour
  utiliser `PresentationItem` & `PresentationLayout`

## 41.0.21 (25/11/2025)

**Fixes**

- Correction affichage durée quand il n'y a pas de décimales

**Misc**

- Amélioration affichage bouton PlayPodcast

## 41.0.20 (21/11/2025)

**Features**

- `durationHelper.convertTimestamptoString` accepte les nanosecondes

**Fixes**

- Bannière 'en cours de traitement' ne s'affiche que pour la consultation d'épisode

**Misc**

- Ajout de slots sur `ClassicRadio`
- Correction d'un warning sur `SwiperList`
- Mise à jour des dépendances

## 41.0.19 (13/11/2025)

**Features**

- Ajout recherche par référence ayant-droit sur les émissions et épisodes
- Ajout du composant `ClassicTagInput` pour simplifier la saisie de tags
- Affichage des mots-clés lors de la consultation d'une émission

**Misc**

- Amélioration affichage des crédits dans les épisodes

## 41.0.18 (12/11/2025)

**Features**

- Changements pour les émissions non publiées (`visible = false`) :
  - La recherche permet de les afficher quand on affiche les épisodes non
    publiés
  - Un bandeau s'affiche pour indiquer que l'émission n'est pas disponible aux
    auditeurs

**Misc**

- Ajout d'une propriété `relative` pour faire fonctionner les
  `ClassicHelpButton` quand un parent a une position relative.
- Correction alignement du texte dans `ClassicAlert`
- Ajout d'un slot `after-label` sur `ClassicCheckbox`

## 41.0.17 (07/11/2025)

**Features**

- Ajout options de configuration sur `ClassicHelpButton`

**Fixes**

- Correction anomalie fermeture `ClassicPopover`

**Misc**

- Ajout du `CHANGELOG`
- Ajustements configuration typescript pour analyse de code
- Nouvelles règles eslint

## 41.0.16 (04/11/2025)

- Bannière 'en cours de traitement' ne s'affiche plus dans les listes
- Ajustements sur `ClassicSelect` & `ClassicHelpButton`
- Ajout de `ClassicAlert`, pour l'affichage de message
