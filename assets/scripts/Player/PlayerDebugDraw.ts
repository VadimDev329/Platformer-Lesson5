import { _decorator, Component, Graphics, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('PlayerDebugDraw')
export class PlayerDebugDraw extends Component {
    private graphics: Graphics | null = null;

    start() {
        // Ищем Graphics на этом объекте или на дочернем
        this.graphics = this.getComponent(Graphics) || this.getComponentInChildren(Graphics);
        if (!this.graphics) {
            console.warn("Graphics компонент не найден!");
        }
    }

    beginFrame() {
        this.graphics?.clear();
    }

    drawLine(p1: Vec3, p2: Vec3) {
        if (!this.graphics) return;
        const localP1 = new Vec3();
        const localP2 = new Vec3();
        this.node.inverseTransformPoint(localP1, p1);
        this.node.inverseTransformPoint(localP2, p2);
        this.graphics.moveTo(localP1.x, localP1.y);
        this.graphics.lineTo(localP2.x, localP2.y);
        this.graphics.stroke();
    }

    drawCircle(center: Vec3, radius: number) {
        if (!this.graphics) return;
        const localCenter = new Vec3();
        this.node.inverseTransformPoint(localCenter, center);
        this.graphics.circle(localCenter.x, localCenter.y, radius);
        this.graphics.stroke();
    }

    drawRect(center: Vec3, width: number, height: number) {
        if (!this.graphics) return;
        const localCenter = new Vec3();
        this.node.inverseTransformPoint(localCenter, center);
        this.graphics.rect(localCenter.x - width / 2, localCenter.y - height / 2, width, height);
        this.graphics.stroke();
    }

    drawPoint(pos: Vec3, size: number = 3) {
        this.drawCircle(pos, size);
    }

    drawArrow(start: Vec3, end: Vec3, headLength: number = 10) {
        this.drawLine(start, end);
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const angle = Math.atan2(dy, dx);

        const left = new Vec3(
            end.x - headLength * Math.cos(angle - Math.PI / 6),
            end.y - headLength * Math.sin(angle - Math.PI / 6),
            end.z
        );
        const right = new Vec3(
            end.x - headLength * Math.cos(angle + Math.PI / 6),
            end.y - headLength * Math.sin(angle + Math.PI / 6),
            end.z
        );

        this.drawLine(end, left);
        this.drawLine(end, right);
    }
}
