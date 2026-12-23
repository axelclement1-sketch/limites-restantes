# limites-restantes

Un mod pour Claude Code qui affiche en permanence, au-dessus de la barre de saisie, le pourcentage restant de la limite de cinq heures et de la limite hebdomadaire.

- La jauge est verte, orange à partir de 25 % restants et rouge à partir de 10 %.
- Les pourcentages sont arrondis vers le bas.
- Les chiffres viennent de la dernière réponse de Claude : un « — » s'affiche avant la première, ou si le compte n'a pas d'abonnement avec ces limites.
- Le bandeau s'efface le temps d'un sondage de Claude Code au même endroit.

## Installation

Dans une session Claude Code en terminal :

```
/plugin install limites-restantes --marketplace axelclement1-sketch/limites-restantes
```

Répondre `y` pour ajouter la marketplace, puis choisir la portée (« user » pour l'avoir dans toutes ses sessions).

Depuis un shell :

```bash
claude plugin install limites-restantes --marketplace axelclement1-sketch/limites-restantes
```

Dans l'application de bureau : **+** à côté de la barre de saisie, **Plugins**, **Add marketplace** avec `axelclement1-sketch/limites-restantes`, puis **Add plugin**.

## Développement

```bash
claude plugin validate .
```

```bash
claude plugin test .
```
