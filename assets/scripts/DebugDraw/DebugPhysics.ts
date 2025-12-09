import { _decorator, Component, PhysicsSystem2D, EPhysics2DDrawFlags } from 'cc';
const { ccclass } = _decorator;

@ccclass('DebugPhysics')
export class DebugPhysics extends Component {
    start() {
        // Включаем визуализацию ВСЕГО
        PhysicsSystem2D.instance.debugDrawFlags =
            EPhysics2DDrawFlags.Aabb |
            EPhysics2DDrawFlags.Pair |
            EPhysics2DDrawFlags.CenterOfMass |
            EPhysics2DDrawFlags.Joint |
            EPhysics2DDrawFlags.Shape;

        console.log('[DebugPhysics] 2D Collider Debug Draw ENABLED');
    }
}
