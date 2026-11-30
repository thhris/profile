'use strict';

/** Small, dependency-free helpers shared by the game objects. */
const GameUtils = (() => {
    /** Every image is loaded once and shared by all sprites that reference it. */
    const imageCache = new Map();

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /** Axis-aligned rectangle overlap. Rectangles are { x, y, width, height }. */
    function rectanglesOverlap(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    /** Returns the cached Image for a source, starting the download on first use. */
    function loadImage(src) {
        let image = imageCache.get(src);
        if (!image) {
            image = new Image();
            image.src = src;
            imageCache.set(src, image);
        }
        return image;
    }

    /** Resolves when an image can be drawn, rejects if the browser could not load it. */
    function whenImageReady(image) {
        if (image.complete) {
            return image.naturalWidth > 0
                ? Promise.resolve(image)
                : Promise.reject(new Error(`Could not load image: ${image.src}`));
        }

        return new Promise((resolve, reject) => {
            const cleanup = () => {
                image.removeEventListener('load', onLoad);
                image.removeEventListener('error', onError);
            };
            const onLoad = () => {
                cleanup();
                resolve(image);
            };
            const onError = () => {
                cleanup();
                reject(new Error(`Could not load image: ${image.src}`));
            };

            image.addEventListener('load', onLoad);
            image.addEventListener('error', onError);
        });
    }

    /** Waits for every source so a round never starts with invisible fighters. */
    function preloadImages(sources) {
        const uniqueSources = [...new Set(sources)];
        return Promise.all(uniqueSources.map((src) => whenImageReady(loadImage(src))));
    }

    /** Turns a sprite description into a ready-to-use sprite backed by the image cache. */
    function createSpriteConfig(config) {
        if (!config.imageSrc) throw new Error('Sprite config requires an imageSrc');
        return { ...config, image: loadImage(config.imageSrc) };
    }

    return {
        clamp,
        rectanglesOverlap,
        loadImage,
        preloadImages,
        createSpriteConfig
    };
})();

window.GameUtils = GameUtils;
