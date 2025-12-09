import { _decorator, Component, Graphics, Color, CircleCollider2D, Node, UITransform } from 'cc';
const { ccclass, property, requireComponent } = _decorator;

@ccclass('CustomColliderRenderer')
@requireComponent(CircleCollider2D) // Убеждаемся, что на ноде есть CircleCollider2D
@requireComponent(UITransform) // Нужен для получения ширины/высоты ноды, если Graphics не прямо на ней
export class CustomColliderRenderer extends Component {

    @property(Color)
    public lineColor: Color = new Color(0, 255, 0, 200); // Зеленый, полупрозрачный

    private circleCollider: CircleCollider2D = null;
    private uiTransform: UITransform = null;
    public graphics: Graphics[] = [];

    onLoad() {
       
        this.circleCollider = this.getComponent(CircleCollider2D);
        this.uiTransform = this.getComponent(UITransform);
        
        // Получаем Graphics прямо на этой ноде
        const gfx = this.getComponent(Graphics);
        if (gfx) {
            this.graphics = [gfx]; // Присваиваем массив для сохранения совместимости с методом update
        } else {
            console.error('Graphics компонент не найден на текущем узле!');
            this.enabled = false;
        }

        // Проверка:
        if (!this.circleCollider || !this.graphics[0] || !this.uiTransform) {
            console.error('CustomColliderRenderer: Необходимые компоненты отсутствуют!');
            this.enabled = false;
            return;
        }

        // ...
    }

    update() {
        // Очищаем предыдущую отрисовку
        this.graphics[0].clear();

        // Устанавливаем стиль отрисовки
        this.graphics[0].strokeColor = this.lineColor;
        this.graphics[0].lineWidth = 2; // Устанавливаем желаемую ширину линии

        // Получаем данные коллайдера
        const radius = this.circleCollider.radius;
        const offsetX = this.circleCollider.offset.x;
        const offsetY = this.circleCollider.offset.y;

        // Рисуем круг
        this.graphics[0].circle(offsetX, offsetY, radius);
        this.graphics[0].stroke(); // Обводка
        // this.graphics[0].fillColor = new Color(0, 255, 0, 50); // Если нужна заливка
        // this.graphics[0].fill(); // Заливка

        // Отрисовка центра (для наглядности)
        this.graphics[0].fillColor = Color.YELLOW;
        this.graphics[0].circle(offsetX, offsetY, 1); // Маленький круг в центре
        this.graphics[0].fill();
    }
}