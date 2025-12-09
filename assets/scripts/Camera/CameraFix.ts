import { _decorator, Component, Camera, view } from 'cc';
const { ccclass } = _decorator;

@ccclass('CameraFix')
export class CameraFix extends Component {

    start() {
        // Подписка на изменение дизайн-резолюции (универсально)
        view.on('design-resolution-changed', this.onResize, this);

        this.onResize();
    }

    onResize() {
        const cam = this.getComponent(Camera);
        if (!cam) return;

        const size = view.getDesignResolutionSize();

        // Пример коррекции камеры
        const targetTilesVert = 17;
        const tileSize = 16;

        cam.orthoHeight = (targetTilesVert * tileSize) * 0.5;
    }
}
