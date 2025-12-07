# 🔧 Guide de Dépannage - Gesture

## 🚨 Problème : Les gestes ne sont pas reconnus

### 📋 Étapes de diagnostic

#### 1. **Testez d'abord MediaPipe**
Ouvrez `test-mediapipe.html` dans votre navigateur pour diagnostiquer les problèmes :
- Vérifiez que tous les scripts MediaPipe se chargent
- Testez les permissions de caméra
- Vérifiez que MediaPipe détecte les mains

#### 2. **Vérifiez la console du navigateur**
Ouvrez les outils de développement (F12) et regardez l'onglet Console :
- Cherchez les erreurs en rouge
- Vérifiez les messages de debug que j'ai ajoutés

#### 3. **Problèmes courants et solutions**

##### ❌ **Erreur : "MediaPipe n'est pas chargé"**
**Cause :** Connexion Internet lente ou scripts bloqués
**Solution :**
- Vérifiez votre connexion Internet
- Essayez un autre navigateur
- Désactivez les bloqueurs de publicité temporairement

##### ❌ **Erreur : "Permissions caméra refusées"**
**Cause :** Le navigateur bloque l'accès à la caméra
**Solution :**
- Cliquez sur l'icône de caméra dans la barre d'adresse
- Autorisez l'accès à la caméra
- Rafraîchissez la page

##### ❌ **Erreur : "Aucune main détectée"**
**Cause :** Conditions de détection non optimales
**Solution :**
- Assurez-vous d'avoir un bon éclairage frontal
- Placez votre main à 30-60cm de la caméra
- Évitez les arrière-plans complexes
- Portez des vêtements contrastés avec votre peau

##### ❌ **Erreur : "Gestes détectés mais pas d'effets"**
**Cause :** Problème dans le mapping des gestes
**Solution :**
- Vérifiez que les effets vidéo sont initialisés
- Regardez les logs dans la console

### 🎯 **Gestes recommandés pour tester**

Commencez par ces gestes simples :

1. **✋ Main ouverte** - Le plus facile à détecter
   - Tous les doigts étendus
   - Main face à la caméra
   - Distance : 40-50cm

2. **✊ Poing fermé** - Deuxième plus facile
   - Tous les doigts repliés
   - Main face à la caméra

3. **👆 Pointage** - Geste précis
   - Seul l'index étendu
   - Autres doigts fermés

### 🔍 **Debugging avancé**

J'ai ajouté des logs de debug dans le code. Dans la console, vous devriez voir :

```
MediaPipe Hands initialisé avec succès
Caméra démarrée avec succès
Résultats MediaPipe: [objet avec détections]
Mains détectées: 1
Traitement de la main 0: 21 landmarks
Open hand check: { allFingersUp: true }
Geste détecté sur la main 0: open_hand
🎯 Geste détecté dans app: {type: "open_hand", confidence: 0.8, hand: 0}
```

### 🛠️ **Solutions techniques**

#### Si MediaPipe ne se charge pas :
```javascript
// Vérifiez dans la console :
console.log('Hands disponible:', typeof Hands !== 'undefined');
console.log('Camera disponible:', typeof Camera !== 'undefined');
```

#### Si les gestes ne sont pas détectés :
```javascript
// Réduisez les seuils de confiance dans gesture-detector.js :
minDetectionConfidence: 0.2,  // Au lieu de 0.3
minTrackingConfidence: 0.2   // Au lieu de 0.3
```

#### Si les effets ne s'appliquent pas :
```javascript
// Vérifiez que les effets sont activés :
console.log('Effets actifs:', this.videoEffects.getActiveEffects());
```

### 📱 **Compatibilité navigateur**

**Recommandé :**
- ✅ Chrome 80+ (meilleur support MediaPipe)
- ✅ Edge 80+

**Support partiel :**
- ⚠️ Firefox 75+ (peut être plus lent)
- ⚠️ Safari 13+ (peut nécessiter HTTPS)

### 🌐 **Problèmes de réseau**

Si vous êtes sur HTTPS local ou un serveur local :
- MediaPipe devrait fonctionner normalement

Si vous ouvrez directement le fichier HTML :
- Certains navigateurs bloquent MediaPipe
- Utilisez un serveur local : `python -m http.server 8000`

### 🎨 **Optimisation des performances**

Si la détection est lente :
1. Réduisez la résolution de la caméra
2. Fermez les autres onglets
3. Utilisez Chrome pour de meilleures performances

### 📞 **Support**

Si le problème persiste :
1. Ouvrez `test-mediapipe.html` et partagez les logs
2. Vérifiez la version de votre navigateur
3. Testez sur un autre appareil

---

**💡 Conseil :** Commencez toujours par `test-mediapipe.html` pour isoler le problème !
