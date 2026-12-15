'use strict';

/** A fighter: physics, input-driven actions, animation priority and a weapon hitbox. */
class Fighter extends Sprite {
    constructor({
        position,
        groundY,
        worldWidth,
        scale = 1,
        offset = { x: 0, y: 0 },
        sprites,
        direction = 'right',
        speed = 5,
        jumpVelocity = -13,
        gravity = 0.6,
        mirrorShift = 0,
        bodyWidth = 100,
        bodyHeight = 150,
        maxHealth = 100,
        weapon = { offsetX: 90, offsetY: 40, width: 120, height: 90 }
    }) {
        const idle = sprites.idle;
        super({
            position,
            imageSrc: idle.imageSrc,
            scale,
            numberOfFrames: idle.numberOfFrames,
            frameHold: idle.frameHold || 5,
            offset,
            loop: idle.loop !== false
        });

        this.groundY = groundY;
        this.width = bodyWidth;
        this.height = bodyHeight;
        this.maxX = worldWidth - bodyWidth;
        this.maxHealth = maxHealth;
        this.health = maxHealth;
        this.speed = speed;
        this.jumpVelocity = jumpVelocity;
        this.gravity = gravity;
        this.velocity = { x: 0, y: 0 };
        this.direction = direction;
        this.mirrorShift = mirrorShift;
        this.isGrounded = true;
        this.dead = false;
        this.isGettingHit = false;
        this.isAttacking = false;
        this.hasHit = false;
        this.animationName = null;

        this.weapon = {
            offsetX: weapon.offsetX,
            offsetY: weapon.offsetY,
            width: weapon.width,
            height: weapon.height,
            x: 0,
            y: 0
        };

        this.sprites = {};
        for (const [name, value] of Object.entries(sprites)) {
            this.sprites[name] = GameUtils.createSpriteConfig(value);
        }

        this.setAnimation('idle', { restart: true });
        this.position.y = groundY - this.height;
    }

    get body() {
        return { x: this.position.x, y: this.position.y, width: this.width, height: this.height };
    }

    /** Both fighters use right-facing sheets and are mirrored when facing left. */
    get mirror() {
        return this.direction === 'left';
    }

    resolveSprite(name) {
        const sprite = this.sprites[name];
        if (!sprite) throw new Error(`Unknown sprite: ${name}`);
        return sprite;
    }

    /**
     * Switches animation sheets. Re-selecting the active sheet is a no-op unless
     * `restart` is set, which is required when an action is retriggered before
     * the fighter has returned to idle (e.g. attack buffered on the final frame).
     */
    setAnimation(name, { restart = false } = {}) {
        const sprite = this.resolveSprite(name);
        if (this.animationName === name && !restart) return;

        this.animationName = name;
        this.image = sprite.image;
        this.numberOfFrames = Math.max(1, sprite.numberOfFrames);
        this.frameHold = Math.max(1, sprite.frameHold || 5);
        this.loop = sprite.loop !== false;
        this.resetAnimation();
    }

    move(direction) {
        if (this.dead || this.isGettingHit) {
            this.velocity.x = 0;
            return;
        }
        this.velocity.x = direction * this.speed;
        if (direction !== 0 && !this.isAttacking) {
            this.direction = direction < 0 ? 'left' : 'right';
        }
    }

    jump() {
        if (this.dead || this.isGettingHit || !this.isGrounded) return false;
        this.velocity.y = this.jumpVelocity;
        this.isGrounded = false;
        return true;
    }

    attack() {
        if (this.dead || this.isGettingHit || this.isAttacking) return false;
        this.isAttacking = true;
        this.hasHit = false;
        this.setAnimation('attack', { restart: true });
        return true;
    }

    /** True only during the frames where the sword can connect. */
    isAttackActive() {
        if (!this.isAttacking || this.hasHit || this.dead) return false;
        const hitFrame = this.resolveSprite('attack').hitFrame || 0;
        return this.currentFrame >= hitFrame;
    }

    takeHit(damage, attackerDirection) {
        if (this.dead) return;

        this.health = Math.max(0, this.health - damage);
        this.isAttacking = false;
        this.hasHit = true;
        this.velocity.x = 0;
        this.position.x = GameUtils.clamp(
            this.position.x + (attackerDirection === 'right' ? 12 : -12),
            0,
            this.maxX
        );

        if (this.health === 0) {
            this.die();
        } else {
            this.isGettingHit = true;
            this.setAnimation('getHit', { restart: true });
        }
    }

    die() {
        this.dead = true;
        this.health = 0;
        this.isGettingHit = false;
        this.isAttacking = false;
        this.velocity.x = 0;
        this.setAnimation('death', { restart: true });
    }

    reset(x, direction) {
        this.position.x = GameUtils.clamp(x, 0, this.maxX);
        this.position.y = this.groundY - this.height;
        this.velocity.x = 0;
        this.velocity.y = 0;
        this.health = this.maxHealth;
        this.direction = direction;
        this.isGrounded = true;
        this.dead = false;
        this.isGettingHit = false;
        this.isAttacking = false;
        this.hasHit = false;
        this.setAnimation('idle', { restart: true });
    }

    /** Higher-priority animations lock out idle/run/jump until they finish. */
    updateAnimation() {
        if (this.dead) {
            this.setAnimation('death');
            return;
        }
        if (this.isGettingHit) {
            this.setAnimation('getHit');
            if (this.done) this.isGettingHit = false;
            return;
        }
        if (this.isAttacking) {
            this.setAnimation('attack');
            if (this.done) {
                this.isAttacking = false;
                this.hasHit = true;
            }
            return;
        }
        if (!this.isGrounded) {
            this.setAnimation(this.velocity.y < 0 ? 'jump' : 'fall');
            return;
        }
        if (this.velocity.x !== 0) {
            this.setAnimation('run');
            return;
        }
        this.setAnimation('idle');
    }

    update(context, dtFrames = 1) {
        this.animateFrame(dtFrames);

        // Physics (velocities are expressed in pixels per 60 fps frame).
        this.position.x = GameUtils.clamp(
            this.position.x + this.velocity.x * dtFrames,
            0,
            this.maxX
        );
        this.velocity.y += this.gravity * dtFrames;
        this.position.y += this.velocity.y * dtFrames;

        if (this.position.y + this.height >= this.groundY) {
            this.position.y = this.groundY - this.height;
            this.velocity.y = 0;
            this.isGrounded = true;
        } else {
            this.isGrounded = false;
        }

        // Mirror the hitbox around the fighter's body so both directions have the same reach.
        this.weapon.x = this.position.x + (
            this.direction === 'left'
                ? this.width - this.weapon.offsetX - this.weapon.width
                : this.weapon.offsetX
        );
        this.weapon.y = this.position.y + this.weapon.offsetY;

        this.updateAnimation();
        this.draw(context);
    }

    draw(context) {
        if (!this.ready) return;

        const frameWidth = this.frameWidth;
        const frameHeight = this.frameHeight;
        const drawWidth = Math.round(frameWidth * this.scale);
        const drawHeight = Math.round(frameHeight * this.scale);
        let drawX = Math.round(this.position.x - this.offset.x);
        const drawY = Math.round(this.position.y - this.offset.y);

        if (this.mirror) {
            // Flip inside the same frame box; compensate for the sprite not being
            // perfectly centred in its sheet so turning around does not shift it.
            drawX -= this.mirrorShift;
            context.save();
            context.translate(drawX + drawWidth, drawY);
            context.scale(-1, 1);
            context.drawImage(
                this.image,
                this.currentFrame * frameWidth, 0, frameWidth, frameHeight,
                0, 0, drawWidth, drawHeight
            );
            context.restore();
        } else {
            context.drawImage(
                this.image,
                this.currentFrame * frameWidth, 0, frameWidth, frameHeight,
                drawX, drawY, drawWidth, drawHeight
            );
        }
    }
}

window.Fighter = Fighter;
