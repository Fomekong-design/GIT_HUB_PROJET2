# UniPresence — Application de Gestion de Présence Universitaire

## 📱 Description
Application mobile web de gestion de présence par scan de QR code des cartes étudiantes.
Développée pour l'Université de Douala, Département Informatique.

## 🚀 Lancement
Ouvrir `index.html` dans un navigateur mobile ou desktop.
> Pour la caméra QR, utiliser un serveur local (ex: `python -m http.server 8080`)

## 🔧 Fonctionnalités

### 📊 Tableau de bord
- Statistiques en temps réel (présents, absents, retards)
- Liste des sessions du jour avec statuts
- Graphique de présence hebdomadaire
- Barre de progression du cours actif

### 📷 Scanner QR
- **Scan caméra réel** : utilise jsQR pour lire les QR codes via la caméra du téléphone
- **Mode démo** : simulation de scans sans caméra
- Journal horodaté des scans
- Sélection du cours avant chaque session
- Détection des QR codes invalides/expirés

### 👥 Étudiants
- Liste complète avec statuts de présence
- Recherche par nom ou numéro étudiant
- Filtres : Tous / Présents / Absents / Retard

### 📅 Sessions
- Création de nouvelles sessions (cours, date, heure, salle)
- Vue de toutes les sessions avec statuts

### 📈 Statistiques
- Taux global de présence
- Classement des meilleurs assidus
- Présence par cours
- Alertes et notifications

### 🪪 Cartes QR
- Génération de cartes étudiantes avec QR code
- QR code contient : ID, nom, université, année
- Impression de la carte

## 📂 Structure
```
presence-app/
├── index.html          # Application principale
├── css/
│   └── style.css       # Styles de l'interface
├── js/
│   ├── data.js         # Base de données locale
│   └── app.js          # Logique applicative
└── README.md
```

## 🔒 Format QR Code étudiant
```json
{
  "id": "UDL-2023-0127",
  "name": "Ngo Kamga Solange",
  "univ": "Université de Douala",
  "year": "2025/2026"
}
```

## 📦 Bibliothèques utilisées
- **jsQR 1.4.0** — Lecture de QR codes via caméra
- **QRCode.js 1.0.0** — Génération de QR codes

## 🔮 Extensions possibles
- Backend Node.js/Python + base de données PostgreSQL
- Export Excel/PDF des feuilles de présence
- Notifications par email/SMS pour absences répétées
- Synchronisation multi-enseignants
- Application mobile native (React Native / Flutter)

---
© 2026 UniPresence — Université de Douala
