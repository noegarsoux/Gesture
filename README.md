# 🎭 Gesture - Expérience Immersive

Une application web interactive qui utilise la reconnaissance de gestes pour contrôler des effets vidéo en temps réel. Utilisez vos mains pour créer des expériences visuelles uniques !

## ✨ Fonctionnalités

### 🎯 Reconnaissance de Gestes
- **👍 Pouce levé** : Augmente la luminosité
- **👎 Pouce baissé** : Diminue la luminosité  
- **✌️ Signe de paix** : Augmente le contraste
- **✊ Poing fermé** : Diminue le contraste
- **✋ Main ouverte** : Active/désactive l'effet ASCII
- **👆 Pointage** : Augmente le flou
- **4️⃣ Chiffre 4** : Active l'effet ASCII intensif
- **5️⃣ Chiffre 5** : Active/désactive le kaléidoscope
- **👌 Signe OK** : Active/désactive le miroir horizontal
- **🤘 Rock on** : Active/désactive la détection de contours

### 🎨 Effets Vidéo Disponibles
- **Luminosité** : Ajustement de la luminosité (0-200%)
- **Contraste** : Ajustement du contraste (0-200%)
- **Effet ASCII** : Conversion en caractères ASCII avec intensité variable
- **Flou** : Effet de flou gaussien
- **Kaléidoscope** : Effet de symétrie rotative
- **Miroir** : Retournement horizontal/vertical
- **Décalage de couleurs** : Rotation des canaux RGB
- **Détection de contours** : Filtre de détection de contours (Sobel)

### 🔄 Combinaison d'Effets
- Les effets peuvent être combinés pour créer des résultats uniques
- Contrôles manuels via les sliders pour un ajustement fin
- Interface en temps réel montrant les effets actifs

## 🚀 Installation et Utilisation

### Prérequis
- Navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Caméra web
- Connexion Internet (pour MediaPipe)

### Démarrage Rapide
1. Ouvrez `index.html` dans votre navigateur
2. Cliquez sur "Démarrer la caméra"
3. Autorisez l'accès à la caméra quand demandé
4. Faites des gestes devant la caméra !

### Contrôles Manuels
- **Sliders** : Ajustez manuellement la luminosité, contraste et intensité ASCII
- **Boutons** : Démarrez/arrêtez la caméra
- **Affichage en temps réel** : Voir les gestes détectés et effets actifs

## 🛠️ Architecture Technique

### Structure du Projet
```
Gesture/
├── index.html          # Interface utilisateur principale
├── styles.css          # Styles CSS avec design moderne
├── gesture-detector.js # Reconnaissance de gestes avec MediaPipe
├── video-effects.js    # Système d'effets vidéo avec Canvas
├── app.js             # Logique principale et coordination
└── README.md          # Documentation
```

### Technologies Utilisées
- **MediaPipe Hands** : Reconnaissance de gestes en temps réel
- **Canvas API** : Traitement d'image et effets visuels
- **WebRTC getUserMedia** : Accès à la caméra
- **Vanilla JavaScript** : Pas de dépendances externes

### Classes Principales
- `GestureDetector` : Gestion de MediaPipe et détection de gestes
- `VideoEffects` : Système d'effets vidéo avec Canvas
- `GestureApp` : Coordination générale et mapping gestes→effets

## 🎮 Guide des Gestes

### Gestes de Base
1. **Main ouverte** : Tous les doigts étendus
2. **Poing fermé** : Tous les doigts repliés
3. **Pointage** : Seul l'index étendu
4. **Signe de paix** : Index et majeur étendus

### Gestes Avancés
1. **Pouce levé/baissé** : Pouce étendu vers le haut/bas
2. **Signe OK** : Pouce et index formant un cercle
3. **Rock on** : Index et auriculaire étendus
4. **Chiffres** : Nombre de doigts étendus

## 🔧 Personnalisation

### Ajouter de Nouveaux Gestes
1. Modifiez `detectGesture()` dans `gesture-detector.js`
2. Ajoutez le mapping dans `gestureMappings` dans `app.js`
3. Implémentez la logique dans `handleGestureDetected()`

### Ajouter de Nouveaux Effets
1. Créez la méthode d'effet dans `VideoEffects`
2. Ajoutez l'effet à `activeEffects` et `effects`
3. Intégrez dans `applyEffects()`

### Modifier les Mappings
Éditez l'objet `gestureMappings` dans `app.js` :
```javascript
this.gestureMappings = {
    'nouveau_geste': { 
        effect: 'nouvel_effet', 
        action: 'toggle' 
    }
};
```

## 🐛 Dépannage

### Problèmes Courants
- **Caméra non détectée** : Vérifiez les permissions du navigateur
- **Gestes non reconnus** : Assurez-vous d'avoir un bon éclairage
- **Performance lente** : Réduisez la résolution de la caméra
- **Erreurs MediaPipe** : Vérifiez votre connexion Internet

### Optimisations
- Utilisez Chrome pour les meilleures performances
- Fermez les autres onglets pour libérer des ressources
- Assurez-vous d'avoir un bon éclairage frontal

## 📱 Compatibilité

### Navigateurs Supportés
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Appareils
- 💻 Ordinateurs de bureau
- 📱 Tablettes (avec caméra)
- 📱 Smartphones (avec caméra)

## 🎨 Exemples d'Utilisation

### Scénarios Créatifs
1. **Performance artistique** : Combinez plusieurs gestes pour des effets complexes
2. **Contrôle musical** : Mappez les gestes à des paramètres audio
3. **Jeu interactif** : Créez des jeux contrôlés par gestes
4. **Accessibilité** : Interface sans contact pour personnes à mobilité réduite

### Effets Combinés Populaires
- ASCII + Kaléidoscope : Art numérique abstrait
- Miroir + Détection de contours : Effet "dessin animé"
- Flou + Décalage de couleurs : Ambiance onirique

## 🤝 Contribution

Ce projet est open source ! N'hésitez pas à :
- Signaler des bugs
- Proposer de nouvelles fonctionnalités
- Améliorer la documentation
- Optimiser les performances

## 📄 Licence

MIT License - Libre d'utilisation pour projets personnels et commerciaux.

---

**Amusez-vous bien avec vos gestes ! 🎭✨**


