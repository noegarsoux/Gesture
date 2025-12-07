class GestureApp {
    constructor() {
        this.gestureDetector = null;
        this.videoEffects = null;
        this.isRunning = false;
        
        // Historique des gestes
        this.gestureHistory = [];
        this.maxHistoryItems = 50;
        
        // Mapping des gestes vers les effets (simplifié)
        this.gestureMappings = {
            'open_hand': { effect: 'grayscale', action: 'toggle' },
            'peace_sign': { effect: 'pixelate', action: 'toggle' },
            'pointing_down': { effect: 'grayscaleInverted', action: 'toggle' },
            'fist': { effect: 'blur', action: 'toggle' },
            'three_fingers': { effect: 'heatmap', action: 'toggle' },
            'two_hands': { effect: 'hueShift', action: 'toggle' }
        };
        
        // Effets combinables
        this.combinableEffects = ['grayscale', 'grayscaleInverted', 'pixelate', 'blur', 'heatmap', 'hueShift'];
        
        this.init();
    }

    async init() {
        this.setupElements();
        this.setupEventListeners();
        this.setupGestureMappings();
        this.updateConnectionStatus('disconnected');
        
        console.log('Application Gesture initialisée');
    }

    setupElements() {
        this.videoElement = document.getElementById('webcam');
        this.canvasElement = document.getElementById('output-canvas');
        this.startButton = document.getElementById('start-camera');
        this.stopButton = document.getElementById('stop-camera');
        
        // Sliders
        this.brightnessSlider = document.getElementById('brightness-slider');
        this.contrastSlider = document.getElementById('contrast-slider');
        this.asciiSlider = document.getElementById('ascii-intensity');
        
        // Valeurs affichées
        this.brightnessValue = document.getElementById('brightness-value');
        this.contrastValue = document.getElementById('contrast-value');
        this.asciiValue = document.getElementById('ascii-value');
    }

    setupEventListeners() {
        // Boutons de contrôle
        this.startButton.addEventListener('click', () => this.startCamera());
        this.stopButton.addEventListener('click', () => this.stopCamera());
        
        // Sliders
        this.brightnessSlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            this.brightnessValue.textContent = value.toFixed(1);
            this.videoEffects?.setEffectParameter('brightness', value);
        });
        
        this.contrastSlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            this.contrastValue.textContent = value.toFixed(1);
            this.videoEffects?.setEffectParameter('contrast', value);
        });
        
        this.asciiSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.asciiValue.textContent = value + '%';
            this.videoEffects?.setEffectParameter('ascii', 'intensity', value);
        });
        
        // Boutons d'historique
        document.getElementById('clear-history').addEventListener('click', () => {
            this.clearGestureHistory();
        });
        
        document.getElementById('toggle-history').addEventListener('click', () => {
            this.toggleGestureHistory();
        });
        
        // Gestion des erreurs de caméra
        this.videoElement.addEventListener('error', (e) => {
            console.error('Erreur de la vidéo:', e);
            this.updateConnectionStatus('disconnected');
        });
    }

    setupGestureMappings() {
        const container = document.getElementById('gesture-mappings');
        container.innerHTML = '';
        
        Object.entries(this.gestureMappings).forEach(([gesture, mapping]) => {
            const mappingItem = document.createElement('div');
            mappingItem.className = 'mapping-item';
            
            const gestureNames = {
                'open_hand': '✋ Main ouverte (Toggle)',
                'peace_sign': '✌️ Signe de paix (Toggle)',
                'pointing_down': '👇 Pointage vers le bas (Toggle)',
                'fist': '✊ Poing fermé (Toggle)',
                'three_fingers': '3️⃣ Trois doigts (Toggle)',
                'two_hands': '🤝 Deux mains (Toggle)'
            };
            
            const effectNames = {
                'brightness': 'Luminosité',
                'grayscale': 'Noir & Blanc',
                'grayscaleInverted': 'Noir & Blanc Inversé',
                'pixelate': 'Pixellisation',
                'blur': 'Flou',
                'heatmap': 'Heatmap',
                'hueShift': 'Variation Teinte'
            };
            
            const actionNames = {
                'increase': 'Augmenter',
                'decrease': 'Diminuer',
                'toggle': 'Activer/Désactiver',
                'enable': 'Activer'
            };
            
            mappingItem.innerHTML = `
                <div class="gesture">${gestureNames[gesture]}</div>
                <div class="effect">${actionNames[mapping.action]} ${effectNames[mapping.effect]}</div>
            `;
            
            container.appendChild(mappingItem);
        });
    }

    async startCamera() {
        try {
            this.updateConnectionStatus('connecting');
            
            // Vérifier que MediaPipe est chargé
            if (typeof Hands === 'undefined' || typeof Camera === 'undefined') {
                throw new Error('MediaPipe n\'est pas chargé. Vérifiez votre connexion Internet.');
            }
            
            // Initialiser le détecteur de gestes
            this.gestureDetector = new GestureDetector();
            
            // Attendre que MediaPipe soit initialisé
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Initialiser les effets vidéo
            this.videoEffects = new VideoEffects(this.videoElement, this.canvasElement);
            
            // Attendre que la vidéo soit prête avant de démarrer les effets
            this.videoElement.addEventListener('loadedmetadata', () => {
                console.log('📹 Vidéo prête, dimensions:', this.videoElement.videoWidth, 'x', this.videoElement.videoHeight);
                this.videoEffects.resizeCanvas();
            });
            
            // Configurer les callbacks de gestes
            this.gestureDetector.onGestureDetected((gesture) => {
                console.log('🎯 Geste détecté dans app:', gesture);
                this.handleGestureDetected(gesture);
            });
            
            // Démarrer la caméra
            const success = await this.gestureDetector.startCamera(this.videoElement);
            
            if (success) {
                this.videoEffects.startProcessing();
                this.isRunning = true;
                this.updateConnectionStatus('connected');
                this.startButton.disabled = true;
                this.stopButton.disabled = false;
                
                console.log('✅ Caméra et effets démarrés avec succès');
            } else {
                throw new Error('Impossible de démarrer la caméra');
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du démarrage:', error);
            this.updateConnectionStatus('disconnected');
            alert(`Impossible d'accéder à la caméra: ${error.message}`);
        }
    }

    stopCamera() {
        if (this.gestureDetector) {
            this.gestureDetector.stopCamera();
        }
        
        if (this.videoEffects) {
            this.videoEffects.stopProcessing();
        }
        
        this.isRunning = false;
        this.updateConnectionStatus('disconnected');
        this.startButton.disabled = false;
        this.stopButton.disabled = true;
        
        console.log('Caméra arrêtée');
    }

    handleGestureDetected(gesture) {
        console.log('🎯 Geste détecté:', gesture);
        
        if (gesture === null) {
            // Aucun geste détecté - désactiver certains effets temporaires
            this.handleNoGesture();
            return;
        }
        
        // Ajouter à l'historique
        this.addToGestureHistory(gesture);
        
        const mapping = this.gestureMappings[gesture.type];
        if (!mapping) {
            console.log('⚠️ Aucun mapping trouvé pour le geste:', gesture.type);
            return;
        }
        
        this.applyGestureEffect(mapping, gesture);
    }

    handleNoGesture() {
        // Ne plus désactiver automatiquement les effets
        // Les effets restent permanents jusqu'à ce qu'on refasse le même geste
        console.log('Aucun geste détecté - effets maintenus');
    }

    addToGestureHistory(gesture) {
        const historyItem = {
            timestamp: new Date(),
            gesture: gesture.type,
            confidence: gesture.confidence,
            hand: gesture.hand,
            mapping: this.gestureMappings[gesture.type]
        };
        
        // Ajouter au début de l'historique
        this.gestureHistory.unshift(historyItem);
        
        // Limiter la taille de l'historique
        if (this.gestureHistory.length > this.maxHistoryItems) {
            this.gestureHistory = this.gestureHistory.slice(0, this.maxHistoryItems);
        }
        
        // Mettre à jour l'affichage
        this.updateGestureHistoryDisplay();
    }

    updateGestureHistoryDisplay() {
        const container = document.getElementById('gesture-history');
        container.innerHTML = '';
        
        if (this.gestureHistory.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'history-item';
            emptyMessage.innerHTML = '<div style="text-align: center; opacity: 0.6;">Aucun geste détecté</div>';
            container.appendChild(emptyMessage);
            return;
        }
        
        this.gestureHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            const gestureNames = {
                'open_hand': '✋ Main ouverte (Toggle)',
                'peace_sign': '✌️ Signe de paix (Toggle)',
                'pointing_down': '👇 Pointage vers le bas (Toggle)',
                'fist': '✊ Poing fermé (Toggle)',
                'three_fingers': '3️⃣ Trois doigts (Toggle)',
                'two_hands': '🤝 Deux mains (Toggle)'
            };
            
            const actionNames = {
                'increase': 'Augmenter',
                'decrease': 'Diminuer',
                'toggle': 'Activer/Désactiver',
                'enable': 'Activer'
            };
            
            const effectNames = {
                'brightness': 'Luminosité',
                'grayscale': 'Noir & Blanc',
                'grayscaleInverted': 'Noir & Blanc Inversé',
                'pixelate': 'Pixellisation',
                'blur': 'Flou',
                'heatmap': 'Heatmap',
                'hueShift': 'Variation Teinte'
            };
            
            const mapping = item.mapping;
            const actionText = mapping ? `${actionNames[mapping.action]} ${effectNames[mapping.effect]}` : 'Aucune action';
            
            historyItem.innerHTML = `
                <div class="timestamp">${item.timestamp.toLocaleTimeString()}</div>
                <div class="gesture-info">
                    <span class="gesture-name">${gestureNames[item.gesture] || item.gesture}</span>
                    <span class="confidence">${Math.round(item.confidence * 100)}%</span>
                </div>
                <div class="action-info">→ ${actionText}</div>
            `;
            
            container.appendChild(historyItem);
        });
    }

    clearGestureHistory() {
        this.gestureHistory = [];
        this.updateGestureHistoryDisplay();
        console.log('🗑️ Historique des gestes effacé');
    }

    toggleGestureHistory() {
        const historyList = document.getElementById('gesture-history');
        const toggleButton = document.getElementById('toggle-history');
        
        if (historyList.style.display === 'none') {
            historyList.style.display = 'block';
            toggleButton.textContent = 'Masquer';
        } else {
            historyList.style.display = 'none';
            toggleButton.textContent = 'Afficher';
        }
    }

    applyGestureEffect(mapping, gesture) {
        const { effect, action, value } = mapping;
        
        switch (action) {
            case 'increase':
                this.increaseEffect(effect, value);
                break;
            case 'decrease':
                this.decreaseEffect(effect, value);
                break;
            case 'toggle':
                this.toggleEffect(effect);
                break;
            case 'enable':
                this.enableEffect(effect);
                break;
        }
        
        // Mettre à jour l'interface
        this.updateEffectControls(effect);
    }

    increaseEffect(effectName, value) {
        if (this.combinableEffects.includes(effectName)) {
            const currentValue = this.videoEffects.effects[effectName];
            const newValue = Math.min(2, currentValue + value);
            this.videoEffects.setEffectParameter(effectName, newValue);
            this.videoEffects.enableEffect(effectName);
        }
    }

    decreaseEffect(effectName, value) {
        if (this.combinableEffects.includes(effectName)) {
            const currentValue = this.videoEffects.effects[effectName];
            const newValue = Math.max(0, currentValue - value);
            this.videoEffects.setEffectParameter(effectName, newValue);
            this.videoEffects.enableEffect(effectName);
        }
    }

    toggleEffect(effectName) {
        // Toggle normal pour tous les effets
        this.videoEffects.toggleEffect(effectName);
        
        // Paramètres par défaut
        if (effectName === 'grayscale') {
            this.videoEffects.setEffectParameter('grayscale', true);
        } else if (effectName === 'grayscaleInverted') {
            this.videoEffects.setEffectParameter('grayscaleInverted', true);
        } else if (effectName === 'pixelate') {
            this.videoEffects.setEffectParameter('pixelate', 'enabled', true);
            this.videoEffects.setEffectParameter('pixelate', 'size', 8);
        } else if (effectName === 'blur') {
            this.videoEffects.setEffectParameter('blur', 'enabled', true);
            this.videoEffects.setEffectParameter('blur', 'radius', 3);
        } else if (effectName === 'heatmap') {
            this.videoEffects.setEffectParameter('heatmap', 'enabled', true);
            this.videoEffects.setEffectParameter('heatmap', 'intensity', 0.5);
        } else if (effectName === 'hueShift') {
            this.videoEffects.setEffectParameter('hueShift', 'enabled', true);
            this.videoEffects.setEffectParameter('hueShift', 'speed', 0.01);
        }
        
        console.log('Effet basculé:', effectName, 'Effets actifs:', Array.from(this.videoEffects.activeEffects));
    }

    enableEffect(effectName) {
        this.videoEffects.enableEffect(effectName);
        
        // Paramètres par défaut pour certains effets
        if (effectName === 'ascii') {
            this.videoEffects.setEffectParameter('ascii', 'enabled', true);
            this.videoEffects.setEffectParameter('ascii', 'intensity', 75);
        }
    }

    updateEffectControls(effectName) {
        // Mettre à jour les sliders si nécessaire
        if (effectName === 'brightness') {
            this.brightnessSlider.value = this.videoEffects.effects.brightness;
            this.brightnessValue.textContent = this.videoEffects.effects.brightness.toFixed(1);
        } else if (effectName === 'contrast') {
            this.contrastSlider.value = this.videoEffects.effects.contrast;
            this.contrastValue.textContent = this.videoEffects.effects.contrast.toFixed(1);
        } else if (effectName === 'ascii') {
            this.asciiSlider.value = this.videoEffects.effects.ascii.intensity;
            this.asciiValue.textContent = this.videoEffects.effects.ascii.intensity + '%';
        }
    }

    updateConnectionStatus(status) {
        // Supprimer l'ancien indicateur s'il existe
        const existingStatus = document.querySelector('.connection-status');
        if (existingStatus) {
            existingStatus.remove();
        }
        
        // Créer le nouvel indicateur
        const statusElement = document.createElement('div');
        statusElement.className = `connection-status ${status}`;
        
        const statusTexts = {
            'connected': '🟢 Caméra connectée',
            'connecting': '🟡 Connexion en cours...',
            'disconnected': '🔴 Caméra déconnectée'
        };
        
        statusElement.textContent = statusTexts[status];
        document.body.appendChild(statusElement);
    }

    // Méthodes utilitaires pour les effets combinés
    combineEffects(effects) {
        effects.forEach(effect => {
            this.videoEffects.enableEffect(effect);
        });
    }

    resetAllEffects() {
        this.videoEffects.activeEffects.clear();
        this.videoEffects.updateActiveEffectsDisplay();
        
        // Réinitialiser les paramètres
        this.videoEffects.effects.grayscale = false;
        this.videoEffects.effects.grayscaleInverted = false;
        this.videoEffects.effects.pixelate.enabled = false;
        this.videoEffects.effects.blur.enabled = false;
        this.videoEffects.effects.heatmap.enabled = false;
        this.videoEffects.effects.hueShift.enabled = false;
        
        console.log('🔄 Tous les effets ont été réinitialisés');
    }
}

// Initialiser l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    window.gestureApp = new GestureApp();
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur globale:', e);
});

// Gestion de la fermeture de la page
window.addEventListener('beforeunload', () => {
    if (window.gestureApp && window.gestureApp.isRunning) {
        window.gestureApp.stopCamera();
    }
});
