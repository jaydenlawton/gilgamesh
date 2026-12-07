import Phaser from 'phaser';
import { Actor } from './Actor';

// Keyboard: arrows / WASD to move, Up / W / Space to jump, E to talk, X to use strength.
export class Player extends Actor {
  locked = false;
  canJump = true;
  canStrike = true;
  walkSpeed = 130;
  jumpSpeed = 360;
  private keys: Record<string, Phaser.Input.Keyboard.Key>;
  private jumpQueuedAt = -1000;

  constructor(scene: Phaser.Scene, x: number, y: number, key: string) {
    super(scene, x, y, key);
    this.setDepth(20);
    const kb = scene.input.keyboard!;
    this.keys = kb.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;

    // one-off actions use key events so quick taps are never missed
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || this.locked || this.lying) return;
      if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) this.jumpQueuedAt = scene.time.now;
      if (e.code === 'KeyE') this.emit('interact');
      if (e.code === 'KeyX' && this.canStrike) {
        this.strike();
        scene.sound.play('swing_1', { volume: 0.4 });
        this.emit('strike');
      }
    };
    kb.on('keydown', onKey);
    this.once(Phaser.GameObjects.Events.DESTROY, () => kb.off('keydown', onKey));
  }

  get left() { return this.keys.LEFT.isDown || this.keys.A.isDown; }
  get right() { return this.keys.RIGHT.isDown || this.keys.D.isDown; }
  get down() { return this.keys.DOWN.isDown || this.keys.S.isDown; }
  get up() { return this.keys.UP.isDown || this.keys.W.isDown || this.keys.SPACE.isDown; }

  protected preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);
    if (!this.body || this.lying) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.locked) {
      // scripted movement (moveTo) still works while locked
      if (!this.isMoving) this.setVelocityX(0);
      return;
    }

    if (this.left) {
      this.setVelocityX(-this.walkSpeed);
      this.face('left');
    } else if (this.right) {
      this.setVelocityX(this.walkSpeed);
      this.face('right');
    } else {
      this.setVelocityX(0);
    }

    // a jump pressed slightly before landing still counts
    if (time - this.jumpQueuedAt < 150 && this.canJump && body.blocked.down) {
      this.jumpQueuedAt = -1000;
      this.setVelocityY(-this.jumpSpeed);
      this.scene.sound.play('jump', { volume: 0.3 });
    }
  }
}
