class GestureDetector {
    constructor() {
        this.hands = null;
        this.camera = null;
        this.isRunning = false;
        this.currentGestures = [];
        this.gestureCallbacks = [];
        this.lastGestureTime = {};
        this.gestureCooldown = 1000; // 1 seconde entre les détections
        this.lastDetectionTime = 0; // Pour throttling global
        
        this.initMediaPipe();
    }

    async initMediaPipe() {
        try {
            // Vérifier que MediaPipe est disponible
            if (typeof Hands === 'undefined') {
                throw new Error('MediaPipe Hands n\'est pas chargé');
            }

            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.3, // Réduit pour une meilleure détection
                minTrackingConfidence: 0.3
            });

            this.hands.onResults((results) => {
                this.processResults(results);
            });

            console.log('MediaPipe Hands initialisé avec succès');
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de MediaPipe:', error);
            return false;
        }
    }

    async startCamera(videoElement) {
        try {
            // Vérifier que MediaPipe est initialisé
            if (!this.hands) {
                console.error('MediaPipe Hands n\'est pas initialisé');
                return false;
            }

            // Vérifier que Camera est disponible
            if (typeof Camera === 'undefined') {
                throw new Error('MediaPipe Camera n\'est pas chargé');
            }

            this.camera = new Camera(videoElement, {
                onFrame: async () => {
                    if (this.hands && this.isRunning) {
                        try {
                            await this.hands.send({ image: videoElement });
                        } catch (error) {
                            console.error('Erreur lors de l\'envoi de l\'image:', error);
                        }
                    }
                },
                width: 640,
                height: 480
            });

            await this.camera.start();
            this.isRunning = true;
            console.log('Caméra démarrée avec succès');
            return true;
        } catch (error) {
            console.error('Erreur lors du démarrage de la caméra:', error);
            return false;
        }
    }

    stopCamera() {
        if (this.camera) {
            this.camera.stop();
            this.isRunning = false;
            console.log('Caméra arrêtée');
        }
    }

    processResults(results) {
        // Throttling global - ne traiter qu'une fois par seconde
        const now = Date.now();
        if (now - this.lastDetectionTime < 1000) {
            return;
        }
        this.lastDetectionTime = now;
        
        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            this.currentGestures = [];
            this.updateGestureDisplay([]);
            return;
        }

        const gestures = [];
        
        // Vérifier si les deux mains sont présentes pour l'ASCII Art Coloré
        if (results.multiHandLandmarks.length >= 2) {
            console.log('Deux mains détectées - ASCII Art Coloré activé');
            gestures.push({
                type: 'two_hands',
                confidence: 0.9,
                hand: 'both'
            });
        }
        
        results.multiHandLandmarks.forEach((landmarks, index) => {
            const gesture = this.detectGesture(landmarks);
            if (gesture) {
                console.log(`✅ Geste détecté sur la main ${index}:`, gesture);
                gestures.push({
                    type: gesture,
                    confidence: this.calculateConfidence(landmarks, gesture),
                    hand: index
                });
            }
        });

        this.currentGestures = gestures;
        this.notifyGestureCallbacks(gestures);
        this.updateGestureDisplay(gestures);
    }

    detectGesture(landmarks) {
        // Utiliser les landmarks originaux (non normalisés) pour une meilleure précision
        const gesture = this.analyzeHandGesture(landmarks);
        return gesture;
    }

    analyzeHandGesture(landmarks) {
        // Obtenir les points clés des doigts
        const fingerTips = [
            landmarks[4],  // Pouce
            landmarks[8],  // Index
            landmarks[12], // Majeur
            landmarks[16], // Annulaire
            landmarks[20]  // Auriculaire
        ];
        
        const fingerPips = [
            landmarks[3],  // Pouce IP
            landmarks[6],  // Index PIP
            landmarks[10], // Majeur PIP
            landmarks[14], // Annulaire PIP
            landmarks[18]  // Auriculaire PIP
        ];
        
        // Calculer l'état de chaque doigt (levé ou baissé)
        const fingerStates = fingerTips.map((tip, index) => {
            const pip = fingerPips[index];
            
            // Pour le pouce, utiliser une logique différente
            if (index === 0) {
                return tip.x > pip.x; // Pouce levé si tip est à droite de IP
            }
            
            // Pour les autres doigts, vérifier si tip est plus bas que PIP
            return tip.y < pip.y;
        });
        
        const [thumbUp, indexUp, middleUp, ringUp, pinkyUp] = fingerStates;
        
        // 1. Main ouverte - tous les doigts levés (NOIR ET BLANC)
        if (indexUp && middleUp && ringUp && pinkyUp) {
            return 'open_hand';
        }
        
        // 2. Signe de paix - index et majeur levés (PIXELLISATION)
        if (indexUp && middleUp && !ringUp && !pinkyUp) {
            return 'peace_sign';
        }
        
        // 3. Pointage vers le bas - index levé mais main en bas (NOIR ET BLANC INVERSÉ)
        if (indexUp && !middleUp && !ringUp && !pinkyUp && landmarks[8].y > landmarks[5].y) {
            console.log('Pointage vers le bas détecté:', landmarks[8].y, '>', landmarks[5].y);
            return 'pointing_down';
        }
        
        // 4. Poing fermé - tous les doigts fermés (FLOU)
        if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'fist';
        }
        
        // 5. Trois doigts levés - index, majeur et annulaire (HEATMAP)
        if (indexUp && middleUp && ringUp && !pinkyUp) {
            return 'three_fingers';
        }
        
        return null;
    }

    normalizeLandmarks(landmarks) {
        // Trouver les limites de la main
        let minX = Math.min(...landmarks.map(l => l.x));
        let maxX = Math.max(...landmarks.map(l => l.x));
        let minY = Math.min(...landmarks.map(l => l.y));
        let maxY = Math.max(...landmarks.map(l => l.y));
        
        // Normaliser entre 0 et 1
        return landmarks.map(landmark => ({
            x: (landmark.x - minX) / (maxX - minX),
            y: (landmark.y - minY) / (maxY - minY),
            z: landmark.z
        }));
    }

    // Détection de gestes spécifiques
    isThumbsUp(landmarks) {
        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const thumbMCP = landmarks[2];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Le pouce doit être levé (tip plus haut que IP)
        const thumbUp = thumbTip.y < thumbIP.y;
        
        // Les autres doigts doivent être fermés
        const fingersDown = indexTip.y > landmarks[6].y && 
                           middleTip.y > landmarks[10].y && 
                           ringTip.y > landmarks[14].y && 
                           pinkyTip.y > landmarks[18].y;
        
        // console.log('Thumbs up check:', { thumbUp, fingersDown, thumbTipY: thumbTip.y, thumbIPY: thumbIP.y });
        return thumbUp && fingersDown;
    }

    isThumbsDown(landmarks) {
        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Le pouce doit être baissé et les autres doigts fermés
        return thumbTip.y > thumbIP.y && 
               indexTip.y > landmarks[6].y && 
               middleTip.y > landmarks[10].y && 
               ringTip.y > landmarks[14].y && 
               pinkyTip.y > landmarks[18].y;
    }

    isPeaceSign(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Index et majeur levés, annulaire et auriculaire fermés
        return indexTip.y < landmarks[6].y && 
               middleTip.y < landmarks[10].y && 
               ringTip.y > landmarks[14].y && 
               pinkyTip.y > landmarks[18].y;
    }

    isFist(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Tous les doigts fermés
        return indexTip.y > landmarks[6].y && 
               middleTip.y > landmarks[10].y && 
               ringTip.y > landmarks[14].y && 
               pinkyTip.y > landmarks[18].y;
    }

    isOpenHand(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Tous les doigts levés (tip plus bas que PIP)
        const allFingersUp = indexTip.y < landmarks[6].y && 
                           middleTip.y < landmarks[10].y && 
                           ringTip.y < landmarks[14].y && 
                           pinkyTip.y < landmarks[18].y;
        
        // console.log('Open hand check:', { allFingersUp });
        return allFingersUp;
    }

    isPointing(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Seul l'index levé
        return indexTip.y < landmarks[6].y && 
               middleTip.y > landmarks[10].y && 
               ringTip.y > landmarks[14].y && 
               pinkyTip.y > landmarks[18].y;
    }

    isNumberFour(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Index, majeur, annulaire et auriculaire levés (pouce fermé)
        return indexTip.y < landmarks[6].y && 
               middleTip.y < landmarks[10].y && 
               ringTip.y < landmarks[14].y && 
               pinkyTip.y < landmarks[18].y &&
               landmarks[4].y > landmarks[3].y; // Pouce fermé
    }

    isNumberFive(landmarks) {
        return this.isOpenHand(landmarks);
    }

    isOKSign(landmarks) {
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Pouce et index en cercle, autres doigts levés
        const thumbIndexDistance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
        );
        
        return thumbIndexDistance < 0.1 && 
               middleTip.y < landmarks[10].y && 
               ringTip.y < landmarks[14].y && 
               pinkyTip.y < landmarks[18].y;
    }

    isRockOn(landmarks) {
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        // Index et auriculaire levés, majeur et annulaire fermés
        return indexTip.y < landmarks[6].y && 
               middleTip.y > landmarks[10].y && 
               ringTip.y > landmarks[14].y && 
               pinkyTip.y < landmarks[18].y;
    }

    calculateConfidence(landmarks, gesture) {
        // Calculer un score de confiance basé sur la précision de la détection
        // Pour l'instant, retourner une valeur fixe, mais on pourrait implémenter
        // une logique plus sophistiquée basée sur les distances et angles
        return 0.8;
    }

    notifyGestureCallbacks(gestures) {
        gestures.forEach(gesture => {
            const now = Date.now();
            const lastTime = this.lastGestureTime[gesture.type] || 0;
            
            // Réduire le cooldown pour une détection plus réactive
            if (now - lastTime > 200) { // 200ms au lieu de 500ms
                this.lastGestureTime[gesture.type] = now;
                this.gestureCallbacks.forEach(callback => {
                    callback(gesture);
                });
            }
        });
        
        // Notifier aussi quand aucun geste n'est détecté pour permettre la désactivation d'effets
        if (gestures.length === 0) {
            this.gestureCallbacks.forEach(callback => {
                callback(null); // Signal pour indiquer qu'aucun geste n'est détecté
            });
        }
    }

    onGestureDetected(callback) {
        this.gestureCallbacks.push(callback);
    }

    updateGestureDisplay(gestures) {
        const gestureNameElement = document.getElementById('gesture-name');
        
        // S'assurer que gestures est un tableau
        if (!Array.isArray(gestures)) {
            gestureNameElement.textContent = gestures || 'Aucun';
            gestureNameElement.className = '';
            return;
        }
        
        if (gestures.length === 0) {
            gestureNameElement.textContent = 'Aucun';
            gestureNameElement.className = '';
        } else {
            const gestureNames = {
                'open_hand': '✋ Main ouverte (Toggle Noir & Blanc)',
                'peace_sign': '✌️ Signe de paix (Toggle Pixellisation)',
                'pointing_down': '👇 Pointage vers le bas (Toggle Noir & Blanc Inversé)',
                'fist': '✊ Poing fermé (Toggle Flou)',
                'three_fingers': '3️⃣ Trois doigts (Toggle Heatmap)',
                'two_hands': '🤝 Deux mains (Toggle Variation Teinte)'
            };
            
            const gestureText = gestures.map(g => gestureNames[g.type] || g.type).join(', ');
            gestureNameElement.textContent = gestureText;
            gestureNameElement.className = 'gesture-detected';
        }
    }

    getCurrentGestures() {
        return this.currentGestures;
    }
}

// Export pour utilisation dans d'autres modules
window.GestureDetector = GestureDetector;
