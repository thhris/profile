'use strict';

/** A single sprite sheet: draws one frame and advances the animation by elapsed time. */
class Sprite {
    constructor({
        position,
        imageSrc,
        scale = 1,
        numberOfFrames = 1,
        offset = { x: 0, y: 0 },
        frameHold = 5,
        animated = true,
        loop = true
    }) {
        if (!imageSrc) throw new Error('Sprite requires an imageSrc');

        this.position = { x: position.x, y: position.y };
        this.image = GameUtils.loadImage(imageSrc);
        this.scale = scale;
        this.numberOfFrames = Math.max(1, numberOfFrames);
        this.frameHold = Math.max(1, frameHold);
        this.offset = { x: offset.x, y: offset.y };
        this.currentFrame = 0;
        this.frameProgress = 0;
        this.animated = animated;
        this.loop = loop;
        this.done = false;
    }

    get ready() {
        return Boolean(this.image && this.image.complete && this.image.naturalWidth > 0);
    }

    get frameWidth() {
        // Whole pixels keep the pixel art crisp and avoid sampling seams.
        return this.ready ? Math.floor(this.image.naturalWidth / this.numberOfFrames) : 0;
    }

    get frameHeight() {
        return this.ready ? this.image.naturalHeight : 0;
    }

    resetAnimation() {
        this.currentFrame = 0;
        this.frameProgress = 0;
        this.done = false;
    }

    /** dtFrames is elapsed time expressed in 60 fps frames. */
    animateFrame(dtFrames) {
        if (!this.animated || !this.ready || this.done || dtFrames <= 0) return;

        this.frameProgress += dtFrames;
        while (this.frameProgress >= this.frameHold) {
            this.frameProgress -= this.frameHold;

            if (this.currentFrame < this.numberOfFrames - 1) {
                this.currentFrame += 1;
            } else if (this.loop) {
                this.currentFrame = 0;
            } else {
                this.currentFrame = this.numberOfFrames - 1;
                this.frameProgress = 0;
                this.done = true;
                break;
            }
        }
    }

    draw(context) {
        // The first frames can run before the image finishes loading.
        if (!this.ready) return;

        const frameWidth = this.frameWidth;
        const frameHeight = this.frameHeight;

        context.drawImage(
            this.image,
            this.currentFrame * frameWidth, 0, frameWidth, frameHeight,
            Math.round(this.position.x - this.offset.x),
            Math.round(this.position.y - this.offset.y),
            Math.round(frameWidth * this.scale),
            Math.round(frameHeight * this.scale)
        );
    }

    update(context, dtFrames = 1) {
        this.animateFrame(dtFrames);
        this.draw(context);
    }
}

window.Sprite = Sprite;
