# DOCUMENTATION COMPLÈTE DU PROJET : SITE WEB PERSONNEL DE RENCONTRE HAUT DE GAMME

## 1. LISTE DES FONCTIONNALITÉS RÉALISÉES

### Expérience Visiteur & Clientèle Européenne
- **Design & Identité Visuelle Luxe** : Interface noire charbon feutrée, dorures subtiles (accents champagne/or), typographie élégante serif/sans-serif, responsive mobile/tablette/ordinateur.
- **Page d'Accueil Dynamique (`/`)** :
  - Grande photo principale (Hero) avec badge de statut.
  - Prénom / pseudonyme et phrase d'accroche (tagline).
  - Présentation personnelle concise.
  - Boutons d'action : « Réserver un rendez-vous », « Découvrir mon profil », « Discuter sur WhatsApp ».
  - Aperçu interactif des formules de réservation avec calcul automatique.
  - Aperçu de la galerie photos avec liens directs.
  - Aperçu des avis et retours d'expérience validés.
  - Pied de page complet avec mentions légales, cadre RGPD et contacts.
- **Page « À Propos » (`/a-propos`)** :
  - Portrait et présentation détaillée.
  - Sections thématiques : Centres d'intérêt, Activités privilégiées, Savoir-être & Préférences.
  - 100% administrable et modifiable depuis l'espace admin.
- **Galerie Photos Moderne & Albums Protégés (`/galerie`)** :
  - Filtrage par albums : Portraits & Lifestyle, Soirées & Réceptions, Escapades & Voyages, Collection Privée.
  - Visionneuse Lightbox plein écran avec flèches de navigation, clavier (Échap, Gauche, Droite).
  - **Album privé sécurisé par code d'accès PIN** (ex: code par défaut `7788`), déverrouillable instantanément sans rechargement.
- **Système de Réservation Interactif & Prévention des Conflits (`/reserver`)** :
  - Formulaire complet : Nom & prénom, Pays de résidence avec sélecteur européen et drapeaux, Numéro WhatsApp avec indicatif automatique, Email facultatif, Date, Heure, Durée, Commentaires.
  - **Grille tarifaire dynamique** : 30 min (5 000 FCFA / 8 €), 1h (10 000 FCFA / 15 €), 2h (20 000 FCFA / 30 €), 3h (30 000 FCFA / 45 €).
  - Calcul automatique et conversion en temps réel FCFA <-> EUR.
  - **Contrôle anti-doublon et conflits d'horaires** : vérification en temps réel des créneaux déjà réservés.
- **Instructions de Paiement & Téléversement de Justificatif (`/paiement/[bookingId]`)** :
  - Moyens autorisés : Apple Gift Card, Amazon, Google Play, Steam, PlayStation, Xbox, Netflix (configurables).
  - **Règle absolue de sécurité anti-fraude** : avertissement d'interdiction formelle de communiquer les codes secrets/PIN. Obligation de masquer les codes sur les tickets de caisse.
  - Formulaire de téléversement : Montant déclaré, date, fichier image ou PDF, commentaire.
  - Avertissement clair que la capture d'écran n'est pas une preuve définitive et requiert une validation manuelle.
- **Redirection WhatsApp Click-to-Chat (`/confirmation/[bookingId]`)** :
  - Page de confirmation avec récapitulatif complet et référence unique (`REN-XXXXXX`).
  - **Bouton essentiel « CONTINUER SUR WHATSAPP »** : ouvre directement WhatsApp avec le message pré-rempli et encodé selon la structure exacte demandée.
- **Section & Formulaire Témoignages (`/temoignages`)** :
  - Affichage des avis vérifiés avec notes 5 étoiles, pays, prénom et date.
  - Formulaire pour soumettre un avis (mis en attente de modération admin).
- **Conformité RGPD & Mentions Légales** :
  - Bandeau de consentement cookies interactif.
  - Politique de confidentialité complète (`/politique-confidentialite`).
  - Conditions Générales d'Utilisation (`/cgu`).
  - Page et formulaire de demande de suppression / droit à l'oubli (`/suppression-donnees`).

---

### Espace Administrateur Privé (`/admin`)
- **Accès sécurisé** par URL dédiée avec session cookie `HttpOnly` sécurisée.
- **Dashboard avec statistiques en direct** :
  - Total des réservations
  - Paiements en attente de vérification
  - Réservations confirmées
  - Témoignages en attente de modération
- **Gestion Complète des Réservations** :
  - Tableau détaillé des demandes avec référence, visiteur, date, heure, durée, montant.
  - Modal d'inspection avec **visualisation du justificatif téléversé (image/PDF)**.
  - Modification des statuts en 1 clic : *Paiement Vérifié*, *Confirmer RDV*, *Refuser Paiement*, *Annuler Réservation*.
  - Ajout de notes internes administratives.
- **Gestion Dynamique des Tarifs** :
  - Consultation de la grille active.
  - Ajout de nouvelles durées avec montants en FCFA et en Euros.
  - Suppression de formules.
- **Gestion de la Galerie Photos** :
  - Ajout direct de photographies vers un album spécifique.
  - Suppression de clichés en 1 clic.
- **Modération des Témoignages** :
  - Validation et publication immédiate sur le site public.
  - Masquage ou suppression définitive.
- **Paramètres Généraux du Site** :
  - Modification du prénom / pseudonyme.
  - Modification du numéro WhatsApp officiel de redirection.
  - Modification de la phrase d'accroche, de la courte bio et de la présentation complète.
  - Mise à jour du taux de conversion officiel FCFA / EUR.
  - URL de la photo principale (Hero) et email de contact.

---

## 2. STRUCTURE DE LA BASE DE DONNÉES (SUPABASE)

Le fichier complet `supabase-schema.sql` est prêt à l'emploi. Il crée les tables suivantes :

1. **`profiles`** : Comptes d'administration.
2. **`site_settings`** : Paramètres du site (pseudo, bio, tagline, numéro WhatsApp, taux EUR/FCFA, etc.).
3. **`pricing`** : Grille des formules (durée, libellé, prix FCFA, prix EUR, ordre d'affichage).
4. **`availability`** : Jours et plages horaires configurables.
5. **`bookings`** : Réservations des visiteurs avec référence unique, coordonnées, date, heure, statut.
6. **`payment_methods`** : Moyens de paiement acceptés avec instructions spécifiques et avertissements.
7. **`payment_proofs`** : Justificatifs de paiement avec URL du reçu, montant déclaré, date et statut.
8. **`gallery_albums`** : Albums publics et privés avec code PIN d'accès.
9. **`gallery_images`** : Photos avec lien d'album, mise en avant hero.
10. **`testimonials`** : Avis clients avec modération (`is_approved`).

*Sécurité RLS (Row Level Security)* :
- Lecture publique pour les éléments vitrines (tarifs, albums publics, avis validés, settings).
- Insertion autorisée pour les visiteurs (création de réservations, soumission de justificatifs et avis).
- Contrôle total en écriture/mise à jour réservé à l'administrateur authentifié.

---

## 3. VARIABLES D'ENVIRONNEMENT NÉCESSAIRES

À définir dans le fichier `.env.local` et sur Vercel :

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon
SUPABASE_SERVICE_ROLE_KEY=votre-cle-service-role

# Espace Administrateur (/admin)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_JWT_SECRET=votre-cle-secrete-pour-la-session-admin

# WhatsApp & Contact par défaut
NEXT_PUBLIC_WHATSAPP_NUMBER=+33612345678
NEXT_PUBLIC_CONTACT_EMAIL=contact@elodie-rencontre.com
```

---

## 4. ÉTAPES DE CONFIGURATION SUPABASE

1. **Créer un projet Supabase** :
   - Rendez-vous sur [supabase.com](https://supabase.com) et créez un nouveau projet (ex: région *Europe West (Frankfurt)* ou *Paris*).
2. **Exécuter le script SQL** :
   - Ouvrez le menu **SQL Editor** dans le tableau de bord Supabase.
   - Copiez l'intégralité du fichier `supabase-schema.sql` et cliquez sur **Run**.
   - Toutes les tables, index, données par défaut et règles RLS sont créés automatiquement.
3. **Créer les Buckets de Stockage (Storage)** :
   - Allez dans **Storage** -> **New Bucket** :
     - Créez un bucket public nommé `gallery` pour les photos de profil et albums.
     - Créez un bucket privé nommé `payment-proofs` réservé aux justificatifs de paiement.
4. **Récupérer les clés API** :
   - Dans **Project Settings** -> **API**, copiez l'URL du projet, la clé `anon public` et la clé `service_role secret`.
   - Collez-les dans votre `.env.local`.

---

## 5. ÉTAPES DE DÉPLOIEMENT SUR VERCEL

1. **Lier le projet à Git** (GitHub, GitLab ou Bitbucket) :
   ```bash
   git add .
   git commit -m "Site complet de rencontre avec réservation, paiement et WhatsApp"
   git push origin main
   ```
2. **Importer sur Vercel** :
   - Connectez-vous sur [vercel.com](https://vercel.com).
   - Cliquez sur **Add New...** -> **Project** et sélectionnez votre dépôt.
   - Framework prédéfini : **Next.js**.
3. **Renseigner les variables d'environnement** :
   - Dans la section *Environment Variables*, ajoutez les clés listées dans la section 3 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`).
4. **Déployer** :
   - Cliquez sur **Deploy**. Votre site sera en ligne en 2 minutes avec certificat SSL HTTPS gratuit.

---

## 6. FONCTIONNALITÉS NÉCESSITANT UNE CONFIGURATION MANUELLE

1. **Votre vrai numéro WhatsApp** :
   - Rendez-vous dans `/admin` -> onglet **Paramètres Généraux** et remplacez `+33612345678` par votre vrai numéro international avec indicatif (ex: `+336XXXXXXXX` ou `+225XXXXXXXX`).
2. **Vos photos personnelles** :
   - Téléversez vos véritables photos dans l'espace admin (`/admin` -> onglet Galerie) pour remplacer les images de démonstration Unsplash.
3. **Changement du mot de passe Administrateur** :
   - Modifier `ADMIN_PASSWORD` dans vos variables d'environnement Vercel pour sécuriser l'accès privé.
4. **Vérification manuelle des justificatifs** :
   - Comme exigé par les consignes, aucun paiement par carte cadeau n'est validé automatiquement par robot : vous devez examiner chaque reçu dans l'admin avant de passer le statut à « Paiement Vérifié » ou « Réservation Confirmée ».
