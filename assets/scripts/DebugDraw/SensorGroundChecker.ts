import { _decorator, Component, Collider2D, Contact2DType, Color, Graphics, CircleCollider2D } from 'cc';
const { ccclass, requireComponent } = _decorator;

@ccclass('SensorGroundChecker')
@requireComponent(Collider2D)
export class SensorGroundChecker extends Component {

    private isGrounded: boolean = false;
    private GROUND_TAG: number = 1;
    private parentCollider: Collider2D = null;

    // Компоненты для отрисовки
    private colliderGraphics: Graphics = null;
    private circleCollider: CircleCollider2D = null;

    onLoad() {
        this.circleCollider = this.getComponent(CircleCollider2D);
        // Получаем Graphics на этой же ноде
        this.colliderGraphics = this.getComponent(Graphics);

        // 1. Ищем Collider2D на родителе
        if (this.node.parent) {
            this.parentCollider = this.node.parent.getComponent(Collider2D);
        }

        if (this.parentCollider) {
            // 2. Подписываемся на события родителя (РАБОЧЕЕ РЕШЕНИЕ)
            this.parentCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginSensorEvent, this);
            this.parentCollider.on(Contact2DType.END_CONTACT, this.onEndSensorEvent, this);
            console.log(`[${this.node.name}] Успешно подписан на родителя.`);
        }

        // 3. Устанавливаем начальный цвет, если Graphics найден
        if (this.colliderGraphics) {
            this.drawCollider(Color.YELLOW); // Изначально желтый (или любой другой нейтральный цвет)
        }
    }

    onBeginSensorEvent(selfCollider: Collider2D, otherCollider: Collider2D) {
        if (otherCollider.tag === this.GROUND_TAG) {
            this.isGrounded = true;
            console.log("🟢 ТРИГГЕР СРАБОТАЛ!");
            this.drawCollider(Color.GREEN); // Цвет при контакте с землей
        }
    }

    onEndSensorEvent(selfCollider: Collider2D, otherCollider: Collider2D) {
        if (otherCollider.tag === this.GROUND_TAG) {
            this.isGrounded = false;
            console.log("🔴 ТРИГГЕР ЗАВЕРШИЛСЯ!");
            this.drawCollider(Color.RED); // Цвет при потере контакта
        }
    }

    /**
     * Централизованная функция для отрисовки CircleCollider2D
     */
    /*
    private drawCollider(color: Color) {
        if (!this.colliderGraphics || !this.circleCollider) return;

        this.colliderGraphics.clear();
        this.colliderGraphics.strokeColor = color;
        this.colliderGraphics.lineWidth = 2; // Установите желаемую толщину линии

        const radius = this.circleCollider.radius;
        const offsetX = this.circleCollider.offset.x;
        const offsetY = this.circleCollider.offset.y;

        // Рисуем круг в локальных координатах
        this.colliderGraphics.circle(offsetX, offsetY, radius);
        this.colliderGraphics.stroke();
    }
*/
    // В вашем SensorGroundChecker.ts
    private drawCollider(color: Color) {
        if (!this.colliderGraphics || !this.circleCollider) return;

        this.colliderGraphics.clear();

        // 1. Настройка для Заливки: делаем цвет полупрозрачным
        const fillColor = color.clone();
        fillColor.a = 50; // Устанавливаем Альфа-канал на 50 (из диапазона 0-255)
        this.colliderGraphics.fillColor = fillColor;

        // 2. Настройка для Обводки (используем исходный, более плотный цвет)
        this.colliderGraphics.strokeColor = color;
        this.colliderGraphics.lineWidth = 2;

        const radius = this.circleCollider.radius;
        const offsetX = this.circleCollider.offset.x;
        const offsetY = this.circleCollider.offset.y;

        // Рисуем круг
        this.colliderGraphics.circle(offsetX, offsetY, radius);

        // 3. Выполняем Заливку
        this.colliderGraphics.fill();

        // 4. Выполняем Обводку
        this.colliderGraphics.stroke();
    }

    onDestroy() {
        if (this.parentCollider) {
            this.parentCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginSensorEvent, this);
            this.parentCollider.off(Contact2DType.END_CONTACT, this.onEndSensorEvent, this);
        }
    }
}