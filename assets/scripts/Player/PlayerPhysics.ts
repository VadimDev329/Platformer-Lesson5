// scripts/Player/PlayerPhysics.ts
import { Vec2, Vec3, PhysicsSystem2D, ERaycast2DType, geometry } from 'cc';
const { Ray } = geometry;
export class PlayerPhysics {

    /**
     * Проверка двумя точками под ногами (лево/право).
     * position — мировая позиция опорной ноды (groundCheck).
     * offsetX — смещение по X (половина ширины проверки).
     * offsetY — смещение по Y вниз (от позиции, если нужно опустить точку).
     * layer — группа/маска (номер группы).
     */
    public static pointCheck(position: Vec3, offsetX: number, offsetY: number, layer: number): boolean {
        const world = PhysicsSystem2D.instance;
        if (!world) return false;

        const leftPoint = new Vec2(position.x - offsetX, position.y - offsetY);
        const rightPoint = new Vec2(position.x + offsetX, position.y - offsetY);

        const leftHit = world.testPoint(leftPoint);
        const isLeftGround = leftHit?.some(c => c.group === layer) ?? false;

        const rightHit = world.testPoint(rightPoint);
        const isRightGround = rightHit?.some(c => c.group === layer) ?? false;


        return isLeftGround || isRightGround;
    }

    /**
     * Универсальный raycast: origin (Vec3), direction (Vec2, НЕ обязательно нормализован), distance, layer.
     * Возвращает true если есть попадание в указанный layer.
     */
    public static raycast(origin: Vec3, direction: Vec2, distance: number, layerMask: number): boolean {
        const world = PhysicsSystem2D.instance;
        if (!world?.enable) return false;

        const len = Math.hypot(direction.x, direction.y) || 1;
        const nx = direction.x / len;
        const ny = direction.y / len;

        const p1 = new Vec2(origin.x, origin.y);
        const p2 = new Vec2(origin.x + nx * distance, origin.y + ny * distance);

        const results = world.raycast(p1, p2, ERaycast2DType.Closest, layerMask);
        return results.length > 0;
    }


    public static raycastX(origin: Vec3, distance: number, layer: number, facingRight: boolean = true): boolean {
        const dir = facingRight ? new Vec2(1, 0) : new Vec2(-1, 0);
        return this.raycast(origin, dir, distance, layer);
    }

    public static raycastY(origin: Vec3, distance: number, layer: number, up: boolean = false): boolean {
        const dir = up ? new Vec2(0, 1) : new Vec2(0, -1);
        return this.raycast(origin, dir, distance, layer);
    }



}
