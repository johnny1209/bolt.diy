# Voix Kokoro pour RMV Studio

Cette proposition ajoute un panneau de génération MP3 au conducteur présent dans la branche main. Le Studio visible dans une capture Coolify ou navigateur peut provenir d’un déploiement différent. Comparer le commit déployé avant fusion.

## Connexion

Le service du portable écoute sur 127.0.0.1:8765 et expose POST /tts avec un corps JSON contenant text et un en-tête X-RMV-Token. Sur le VPS, configurer dans les variables secrètes du serveur :

- KOKORO_TTS_URL : URL HTTPS privée du relais vers /tts.
- KOKORO_TTS_TOKEN : jeton RMV_TTS_TOKEN du portable.
- RMV_STUDIO_PASSWORD : mot de passe fort réservé à ce panneau.

Le navigateur reçoit uniquement le mot de passe saisi par l’utilisateur. Le jeton du moteur reste côté serveur. Les paramètres doivent être disponibles au processus serveur à l’exécution. Le relais refuse les redirections et les URL HTTP hors boucle locale.

## Réseau

Mettre en place un réseau privé authentifié entre le VPS et le portable, avec une terminaison HTTPS privée devant le service local. Le port 8765 du portable reste lié à 127.0.0.1. Ne pas publier ce port sur Internet. Le portable et Docker doivent être allumés pour produire du son.

## Déploiement

Le code suppose que la route serveur React Router /api/rmv-kokoro est exécutée par le runtime de production. Vérifier ce point avec la configuration Dockerfile actuelle, qui utilise vite preview et le plugin Cloudflare. Adapter le runtime si nécessaire avant mise en production. La branche ne modifie pas le déploiement Coolify.

Le panneau est ajouté à /studio dans le code actuel de main. Il génère un MP3, propose une préécoute et un téléchargement. Le moteur conserve aussi une copie dans le dossier audio du portable. Les transferts vers OPEN RADIO et les scénarios n8n restent à configurer.

## Utilisation

Saisir le mot de passe du Studio et le texte à lire, puis lancer la génération. Écouter le résultat et vérifier notamment les noms de lieux de Mayotte avant diffusion. Pour les jingles musicaux, le montage reste à prévoir.
