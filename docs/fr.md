# Proximus

Surveillez votre Internet Box et votre décodeur TV Proximus (Belgique) depuis Gladys.

## Ce que fait l'intégration

Elle vérifie, depuis votre réseau local, que l'**Internet Box** et le **décodeur TV** répondent. Rien ne sort de chez vous : ni compte, ni cloud. Elle ouvre une connexion TCP vers chaque appareil et mesure le temps de réponse. Proximus ne propose pas d'API publique pour ces appareils : la télécommande du décodeur (chaînes, volume) n'est **pas** prise en charge.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Proximus** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

- **Adresse / port de l'Internet Box** : `192.168.1.1` et `80` par défaut.
- **Adresse / port du décodeur TV** : l'IP du décodeur (voir la liste des appareils de la box ; réservez-la dans la box pour qu'elle ne change pas). Le port `6466` est le service télécommande Android TV. Un décodeur en veille profonde peut apparaître hors ligne.
- **Délai d'attente** et **intervalle de vérification** (une minute minimum).

Le bouton **Tester la connexion** vérifie vos réglages.

## Appareils

Chaque appareil surveillé a un capteur **en ligne** et un capteur de **latence** (ms), avec historique.

## Scènes et tableaux de bord

- Déclencheurs : **Appareil hors ligne** et **Appareil de retour en ligne** (filtre par appareil ; variables `name` et `device`). Rien n'est déclenché au démarrage.
- Action : **Vérifier la connexion maintenant** (sorties `online` et `latency_ms`).
- Widget **État Proximus** : état, latence et bouton _Vérifier maintenant_.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/issues).
