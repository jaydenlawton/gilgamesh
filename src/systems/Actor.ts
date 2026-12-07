import Phaser from 'phaser';

// A character from the LPC sheets with simple "walk here" scripting.
export class Actor extends Phaser.Physics.Arcade.Sprite {
  speed = 90;
  private target: number | null = null;
  private arrive: (() => void) | null = null;
  private stuckFor = 0;
  private busyAnim = false; // true while slash/fall plays so walk/idle don't override it
  lying = false;

  constructor(scene: Phaser.Scene, x: number, y: number, public key: string) {
    super(scene, x, y, key, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 44).setOffset(23, 18);
    this.setDepth(10);
    this.play(`${key}-idle`);
  }

  get isMoving() {
    return this.target !== null;
  }

  get feetY() {
    return (this.body as Phaser.Physics.Arcade.Body).bottom;
  }

  face(dir: 'left' | 'right' | number) {
    if (typeof dir === 'number') dir = dir < this.x ? 'left' : 'right';
    this.setFlipX(dir === 'left');
  }

  // swap to another sheet (e.g. Enkidu after he leaves the wild)
  setCharacter(key: string) {
    this.key = key;
    this.setTexture(key, 0);
    this.play(`${key}-idle`);
  }

  moveTo(x: number, speed = this.speed): Promise<void> {
    this.target = x;
    this.speed = speed;
    return new Promise((resolve) => (this.arrive = resolve));
  }

  stopMoving() {
    this.target = null;
    this.setVelocityX(0);
  }

  strike(anim: 'slash' | 'thrust' = 'slash') {
    this.busyAnim = true;
    this.play(`${this.key}-${anim}`);
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => (this.busyAnim = false));
  }

  // lie down (used for falling asleep, sickness, defeat)
  lieDown() {
    this.lying = true;
    this.busyAnim = true;
    this.stopMoving();
    this.play(`${this.key}-fall`);
  }

  // hold one frame of the sheet (e.g. kneeling), until standUp()
  pose(frame: number) {
    this.busyAnim = true;
    this.stopMoving();
    this.anims.stop();
    this.setFrame(frame);
  }

  standUp() {
    this.lying = false;
    this.busyAnim = false;
    this.play(`${this.key}-idle`);
  }

  protected preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);
    if (!this.body) return;
    if (this.target !== null) {
      const dx = this.target - this.x;
      const body = this.body as Phaser.Physics.Arcade.Body;
      // walking into a wall? give up after a moment so a cutscene can never get stuck
      const blocked = dx < 0 ? body.blocked.left : body.blocked.right;
      this.stuckFor = blocked ? this.stuckFor + delta : 0;
      // close enough this frame? snap to the target so we never overshoot back and forth
      const close = Math.abs(dx) <= Math.max(3, (this.speed * delta) / 1000);
      if (close || this.stuckFor > 600) {
        if (close) this.x = this.target;
        this.stuckFor = 0;
        this.stopMoving();
        const done = this.arrive;
        this.arrive = null;
        done?.();
      } else {
        this.setVelocityX(Math.sign(dx) * this.speed);
        this.face(dx < 0 ? 'left' : 'right');
      }
    }
    this.updateAnim();
  }

  protected updateAnim() {
    if (this.busyAnim || this.lying) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    let anim = 'idle';
    if (!body.blocked.down && body.allowGravity) anim = 'jump';
    else if (Math.abs(body.velocity.x) > 5) anim = 'walk';
    this.play(`${this.key}-${anim}`, true);
  }
}
