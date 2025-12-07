class VideoEffects {
    constructor(videoElement, canvasElement) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        this.isProcessing = false;
        
        // Effets actifs
        this.activeEffects = new Set();
        
        // Paramètres des effets (simplifiés)
        this.effects = {
            grayscale: false,
            grayscaleInverted: false,
            pixelate: {
                enabled: false,
                size: 8
            },
            blur: {
                enabled: false,
                radius: 3
            },
            heatmap: {
                enabled: false,
                intensity: 0.5
            },
            asciiArt: {
                enabled: false,
                intensity: 50,
                characters: ' .:-=+*#%@'
            },
            hueShift: {
                enabled: false,
                speed: 0.01
            }
        };
        
        this.initCanvas();
    }

    initCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.canvas.style.display = 'block';
    }

    startProcessing() {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.processFrame();
    }

    stopProcessing() {
        this.isProcessing = false;
    }

    processFrame() {
        if (!this.isProcessing) return;
        
        // Dessiner la vidéo sur le canvas
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        
        // Appliquer les effets
        this.applyEffects();
        
        // Continuer le traitement
        requestAnimationFrame(() => this.processFrame());
    }

    applyEffects() {
        if (this.activeEffects.size === 0) return;
        
        // Obtenir les données d'image du canvas
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        let processedData = imageData;
        
        // Appliquer les effets dans l'ordre
        if (this.activeEffects.has('grayscale')) {
            processedData = this.applyGrayscale(processedData);
        }
        
        if (this.activeEffects.has('grayscaleInverted')) {
            processedData = this.applyGrayscaleInverted(processedData);
        }
        
        if (this.activeEffects.has('pixelate')) {
            processedData = this.applyPixelate(processedData);
        }
        
        if (this.activeEffects.has('blur')) {
            processedData = this.applyBlur(processedData);
        }
        
        if (this.activeEffects.has('heatmap')) {
            processedData = this.applyHeatmap(processedData);
        }
        
        if (this.activeEffects.has('asciiArt')) {
            processedData = this.applyAsciiArt(processedData);
        }
        
        if (this.activeEffects.has('hueShift')) {
            processedData = this.applyHueShift(processedData);
        }
        
        // Remettre l'image traitée sur le canvas
        this.ctx.putImageData(processedData, 0, 0);
    }

    applyGrayscale(imageData) {
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            // Convertir en niveaux de gris
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            data[i] = gray;     // Rouge
            data[i + 1] = gray; // Vert
            data[i + 2] = gray; // Bleu
        }
        
        return imageData;
    }

    applyPixelate(imageData) {
        if (!this.effects.pixelate.enabled) return imageData;
        
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const size = this.effects.pixelate.size;
        
        for (let y = 0; y < height; y += size) {
            for (let x = 0; x < width; x += size) {
                let r = 0, g = 0, b = 0, count = 0;
                
                // Moyenne des pixels dans le bloc
                for (let dy = 0; dy < size && y + dy < height; dy++) {
                    for (let dx = 0; dx < size && x + dx < width; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        r += data[idx];
                        g += data[idx + 1];
                        b += data[idx + 2];
                        count++;
                    }
                }
                
                r = Math.floor(r / count);
                g = Math.floor(g / count);
                b = Math.floor(b / count);
                
                // Appliquer la couleur moyenne à tout le bloc
                for (let dy = 0; dy < size && y + dy < height; dy++) {
                    for (let dx = 0; dx < size && x + dx < width; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        data[idx] = r;
                        data[idx + 1] = g;
                        data[idx + 2] = b;
                    }
                }
            }
        }
        
        return imageData;
    }

    applyGrayscaleInverted(imageData) {
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            // Convertir en niveaux de gris puis inverser
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            const invertedGray = 255 - gray;
            data[i] = invertedGray;     // Rouge
            data[i + 1] = invertedGray; // Vert
            data[i + 2] = invertedGray;  // Bleu
        }
        
        return imageData;
    }

    applyBlur(imageData) {
        if (!this.effects.blur.enabled) return imageData;
        
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const radius = this.effects.blur.radius;
        
        const blurredData = new Uint8ClampedArray(data);
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let r = 0, g = 0, b = 0, count = 0;
                
                for (let dy = -radius; dy <= radius; dy++) {
                    for (let dx = -radius; dx <= radius; dx++) {
                        const nx = x + dx;
                        const ny = y + dy;
                        
                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                            const idx = (ny * width + nx) * 4;
                            r += data[idx];
                            g += data[idx + 1];
                            b += data[idx + 2];
                            count++;
                        }
                    }
                }
                
                const idx = (y * width + x) * 4;
                blurredData[idx] = r / count;
                blurredData[idx + 1] = g / count;
                blurredData[idx + 2] = b / count;
            }
        }
        
        return new ImageData(blurredData, width, height);
    }

    applyHeatmap(imageData) {
        if (!this.effects.heatmap.enabled) return imageData;
        
        const data = imageData.data;
        const intensity = this.effects.heatmap.intensity;
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Convertir en niveaux de gris d'abord
            const gray = r * 0.299 + g * 0.587 + b * 0.114;
            
            // Appliquer l'effet heatmap (rouge pour les zones chaudes, bleu pour les froides)
            if (gray > 128) {
                // Zone chaude - rouge/orange
                data[i] = Math.min(255, gray + (255 - gray) * intensity);     // Rouge
                data[i + 1] = Math.max(0, gray - gray * intensity * 0.5);    // Vert
                data[i + 2] = Math.max(0, gray - gray * intensity);          // Bleu
            } else {
                // Zone froide - bleu/cyan
                data[i] = Math.max(0, gray - gray * intensity);              // Rouge
                data[i + 1] = Math.min(255, gray + (255 - gray) * intensity * 0.5); // Vert
                data[i + 2] = Math.min(255, gray + (255 - gray) * intensity);     // Bleu
            }
        }
        
        return imageData;
    }

    applyAsciiArt(imageData) {
        if (!this.effects.asciiArt.enabled) return imageData;
        
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const intensity = this.effects.asciiArt.intensity;
        const characters = this.effects.asciiArt.characters;
        
        // Créer un nouveau canvas temporaire pour l'ASCII art
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = width;
        tempCanvas.height = height;
        
        // Effacer le canvas temporaire
        tempCtx.fillStyle = 'black';
        tempCtx.fillRect(0, 0, width, height);
        
        // Calculer la taille des caractères basée sur l'intensité
        const charSize = Math.max(4, Math.floor(20 - intensity * 15));
        tempCtx.font = `${charSize}px monospace`;
        
        // Parcourir l'image par blocs de la taille des caractères
        for (let y = 0; y < height; y += charSize) {
            for (let x = 0; x < width; x += charSize) {
                // Calculer la couleur moyenne du bloc
                let r = 0, g = 0, b = 0, count = 0;
                
                for (let dy = 0; dy < charSize && y + dy < height; dy++) {
                    for (let dx = 0; dx < charSize && x + dx < width; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        r += data[idx];
                        g += data[idx + 1];
                        b += data[idx + 2];
                        count++;
                    }
                }
                
                r = Math.floor(r / count);
                g = Math.floor(g / count);
                b = Math.floor(b / count);
                
                // Calculer la luminosité pour choisir le caractère
                const brightness = (r + g + b) / 3;
                const charIndex = Math.floor((brightness / 255) * (characters.length - 1));
                const char = characters[charIndex];
                
                // Dessiner le caractère avec la couleur originale
                tempCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                tempCtx.fillText(char, x, y + charSize);
            }
        }
        
        // Copier le résultat sur le canvas principal
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(tempCanvas, 0, 0);
        
        return imageData;
    }

    applyHueShift(imageData) {
        if (!this.effects.hueShift.enabled) return imageData;
        
        const data = imageData.data;
        const speed = this.effects.hueShift.speed;
        
        // Calculer le décalage de teinte basé sur le temps
        const time = Date.now() * speed;
        const hueShift = (Math.sin(time) + 1) * 180; // De 0 à 360 degrés
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Convertir RGB en HSL
            const hsl = this.rgbToHsl(r, g, b);
            
            // Appliquer le décalage de teinte
            hsl[0] = (hsl[0] + hueShift) % 360;
            
            // Convertir HSL en RGB
            const rgb = this.hslToRgb(hsl[0], hsl[1], hsl[2]);
            
            data[i] = rgb[0];
            data[i + 1] = rgb[1];
            data[i + 2] = rgb[2];
        }
        
        return imageData;
    }

    rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        
        return [h * 360, s, l];
    }

    hslToRgb(h, s, l) {
        h /= 360;
        
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        let r, g, b;
        
        if (s === 0) {
            r = g = b = l;
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        
        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }

    toggleEffect(effectName) {
        if (this.activeEffects.has(effectName)) {
            this.disableEffect(effectName);
        } else {
            this.enableEffect(effectName);
        }
    }

    enableEffect(effectName) {
        this.activeEffects.add(effectName);
        this.updateActiveEffectsDisplay();
    }

    disableEffect(effectName) {
        this.activeEffects.delete(effectName);
        this.updateActiveEffectsDisplay();
    }

    setEffectParameter(effectName, parameter, value) {
        if (this.effects[effectName] && typeof this.effects[effectName] === 'object') {
            this.effects[effectName][parameter] = value;
        } else {
            this.effects[effectName] = value;
        }
    }

    updateActiveEffectsDisplay() {
        const container = document.getElementById('active-effects');
        if (container) {
            container.innerHTML = '';
            
            this.activeEffects.forEach(effect => {
                const tag = document.createElement('span');
                tag.className = 'effect-tag';
                tag.textContent = effect;
                container.appendChild(tag);
            });
        }
    }

    getActiveEffects() {
        return Array.from(this.activeEffects);
    }
}

// Export pour utilisation dans d'autres modules
window.VideoEffects = VideoEffects;