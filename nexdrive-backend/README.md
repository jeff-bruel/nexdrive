# NEXDRIVE — Backend PHP

API REST en PHP (PDO / MySQL) pour l'application de covoiturage NEXDRIVE.
Authentification **par numéro de téléphone**.

## Arborescence

```
nexdrive-backend/
├── database.sql            # Schéma de la base (à importer dans phpMyAdmin)
├── config/
│   ├── database.php        # Connexion PDO  ← À CONFIGURER
│   └── cors.php            # En-têtes CORS + JSON
├── helpers/
│   └── response.php        # Réponses JSON + lecture des entrées
└── api/
    ├── auth/       register.php · login.php
    ├── rides/      publish.php · search.php · list.php
    ├── bookings/   create.php
    ├── requests/   create.php · list.php · accept.php
    ├── messages/   send.php · list.php · conversations.php
    ├── reviews/    create.php · list.php
    ├── emergency/  list.php · create.php · delete.php
    └── documents/  upload.php · list.php
uploads/documents/          # fichiers KYC téléversés (créé automatiquement)
admin/                      # Espace super-administrateur web (PHP natif)
    ├── setup.php           # crée le 1er super-admin (à ouvrir une seule fois)
    ├── login.php · logout.php
    ├── index.php           # tableau de bord + statistiques
    ├── users.php · rides.php · documents.php · reviews.php
    ├── admin_schema.sql    # table `admins` (créée aussi par setup.php)
    └── assets/style.css
```

## Déploiement sur cPanel

1. **Base de données** : cPanel → *MySQL Databases* → crée une base (ex. `electroe_nexdrive`)
   et un utilisateur, associe l'utilisateur à la base avec tous les privilèges.
2. **Import du schéma** : cPanel → *phpMyAdmin* → sélectionne la base → onglet *Importer*
   → choisis `database.sql` → *Exécuter*.
3. **Configuration** : édite `config/database.php` et renseigne `DB_NAME`, `DB_USER`, `DB_PASS`.
4. **Téléversement** : place **le contenu** de `nexdrive-backend/` dans le dossier
   `nexdrive` de ton cPanel (via *Gestionnaire de fichiers* ou FTP).
   Les fichiers doivent être accessibles à l'adresse `https://TON_DOMAINE/nexdrive/api/...`.
5. **Côté application** : dans `src/api/config.js`, remplace `API_BASE_URL` par
   `https://TON_DOMAINE/nexdrive`.

## Endpoints

| Méthode | URL                          | Description                        |
|---------|------------------------------|------------------------------------|
| POST    | `/api/auth/register.php`     | Inscription (phone + mot de passe) |
| POST    | `/api/auth/login.php`        | Connexion par téléphone            |
| POST    | `/api/rides/publish.php`     | Publier un trajet (conducteur)     |
| GET     | `/api/rides/search.php`      | Rechercher des trajets             |
| GET     | `/api/rides/list.php`        | Trajets d'un conducteur            |
| POST    | `/api/bookings/create.php`   | Réserver une place                 |
| POST    | `/api/requests/create.php`   | Créer une demande (passager)       |
| GET     | `/api/requests/list.php`     | Demandes en attente (conducteur)   |
| POST    | `/api/requests/accept.php`   | Accepter une demande               |
| POST    | `/api/messages/send.php`     | Envoyer un message (modéré)        |
| GET     | `/api/messages/list.php`     | Fil d'une conversation             |
| GET     | `/api/messages/conversations.php` | Liste des conversations       |
| POST    | `/api/reviews/create.php`    | Déposer un avis (note 1-5)         |
| GET     | `/api/reviews/list.php`      | Avis reçus + note moyenne          |
| GET     | `/api/emergency/list.php`    | Contacts d'urgence d'un utilisateur|
| POST    | `/api/emergency/create.php`  | Ajouter un contact d'urgence       |
| POST    | `/api/emergency/delete.php`  | Supprimer un contact d'urgence     |
| POST    | `/api/documents/upload.php`  | Téléverser un document KYC (multipart) |
| GET     | `/api/documents/list.php`    | Documents d'un utilisateur + statut|

> Recherche avancée : `GET /api/rides/search.php` accepte aussi `max_price`,
> `min_seats`, `min_rating` et `sort` (`date` \| `price` \| `rating`).

Réponse type : `{ "success": true, ... }` ou `{ "success": false, "message": "..." }`.

## Sécurité

- Mots de passe hachés avec `password_hash()` (bcrypt).
- Requêtes préparées PDO (anti-injection SQL).
- ⚠️ Ne jamais committer `config/database.php` avec de vrais identifiants.
- Prévoir HTTPS (certificat SSL cPanel/AutoSSL) — obligatoire pour les données personnelles (RGPD).
- **Modération messagerie** : `send.php` bloque automatiquement le partage de
  numéros de téléphone et d'e-mails (tentative de contournement de la plateforme).
- **Documents KYC** : le dossier `uploads/` doit être **accessible en écriture**
  (chmod 755 en général sur cPanel). Un `.htaccess` y interdit l'exécution de
  scripts (les fichiers téléversés sont des données personnelles sensibles :
  ils ne doivent jamais pouvoir être exécutés). `upload.php` vérifie le type MIME
  réel et limite à 5 Mo (JPEG, PNG, WebP, PDF).

## Espace super-administrateur (web)

Interface web PHP native (sessions + CSRF + `password_hash`) dans `admin/`.

1. **Téléverser** le dossier `admin/` dans `nexdrive/` sur le cPanel
   (accessible à `https://TON_DOMAINE/nexdrive/admin/`).
2. **Créer le premier super-admin** : ouvrir **une seule fois**
   `https://TON_DOMAINE/nexdrive/admin/setup.php` (crée la table `admins` si besoin,
   puis le compte). La page se désactive dès qu'un admin existe.
3. **Se connecter** : `admin/login.php`.

Fonctions : tableau de bord (statistiques), gestion des **utilisateurs**
(recherche, vérifier, supprimer), **trajets** (annuler), **documents/KYC**
(approuver / rejeter → marque le profil « vérifié »), **avis** (modération +
recalcul de la note). L'espace admin est totalement séparé des comptes `users`
de l'application (table `admins` dédiée).
