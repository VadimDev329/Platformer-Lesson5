// CameraController.ts
import { _decorator, Component, Node, Vec3, Camera, view } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('CameraController')
export class CameraController extends Component {
  @property({ type: Node })
  public target: Node | null = null;

  @property({ tooltip: 'Сила сглаживания следования (0 — мгновенно, >0 — плавно)' })
  public smoothTime: number = 0.08;

  @property({ tooltip: 'Включить привязку к пикселю (для пиксель-арта)' })
  public pixelSnap: boolean = true;

  @property({ tooltip: 'Сколько пикселей на единицу в мире (pixelsPerUnit)' })
  public pixelsPerUnit: number = 16;

  private velocity: Vec3 = new Vec3();

  update(deltaTime: number) {
    if (!this.target) return;
    const cam = this.node;
    const desired = new Vec3(this.target.worldPosition.x, this.target.worldPosition.y, cam.worldPosition.z);

    // Плавность (простая интерполяция)
    const t = this.smoothTime > 0 ? Math.min(1, deltaTime / this.smoothTime) : 1;
    const cur = cam.worldPosition;
    const nx = cur.x + (desired.x - cur.x) * t;
    const ny = cur.y + (desired.y - cur.y) * t;

    let newPos = new Vec3(nx, ny, cur.z);

    // Pixel snap: округляем позицию камеры к ближайшему пикселю в world units
    if (this.pixelSnap) {
      // view.getDesignResolutionSize() или масштаб канвы можно учитывать дополнительно
      const factor = this.pixelsPerUnit;
      newPos.x = Math.round(newPos.x * factor) / factor;
      newPos.y = Math.round(newPos.y * factor) / factor;
    }

    cam.setWorldPosition(newPos);
  }
}
