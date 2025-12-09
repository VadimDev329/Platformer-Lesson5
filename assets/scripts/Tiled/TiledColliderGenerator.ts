// В Cocos Creator типы объектов
// type: 0  box, point
// type: 1  ellips
// type: 2  poligon
// type: 3  polyline

export enum PhysicsGroup {
    DEFAULT = 1 << 0,
    PLAYER = 1 << 1,
    GROUND = 1 << 2,
}

/*
export enum PhysicsGroup {
    DEFAULT = 0,
    PLAYER = 1,
    GROUND = 2,
}
*/
import { _decorator, Component, Node, TiledMap, TiledObjectGroup, BoxCollider2D, PolygonCollider2D, CircleCollider2D, RigidBody2D, ERigidBody2DType, Vec2 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TiledColliderGenerator')
export class TiledColliderGenerator extends Component {

    @property(TiledMap)
    tiledMap!: TiledMap;

    private mapWidthPx = 0;
    private mapHeightPx = 0;

    

    start() {
        this.generate();
    }

    generate() {
        if (!this.tiledMap) return;

        const collisionsNode = this.tiledMap.node.getChildByName("Collisions");
        if (!collisionsNode) {
            console.warn("❗ Layer 'Collisions' not found");
            return;
        }

        const objectGroup = collisionsNode.getComponent(TiledObjectGroup);
        if (!objectGroup) {
            console.warn("❗ TiledObjectGroup missing");
            return;
        }

        const objects = objectGroup.getObjects();

        this.mapWidthPx = this.tiledMap._mapSize.width * this.tiledMap._tileSize.width;
        this.mapHeightPx = this.tiledMap._mapSize.height * this.tiledMap._tileSize.height;

        console.log('this.tiledMap = ', this.tiledMap);

        for (const raw of objects) {

            const obj: any = raw;

            const colNode = new Node(`col_${obj.id}`);
            this.node.addChild(colNode);

            // ============================
            //  POINT
            // ============================
            if (obj.type === 0 && !obj.width && !obj.height) {

                const centerX = (obj.x + obj.width / 2) - this.mapWidthPx / 2;
                const centerY = (obj.y - obj.height / 2) - this.mapHeightPx / 2;

                colNode.setPosition(centerX, centerY);

                // Добавляем компонент Circle Collider просто что-бы видеть точку
                const collider = colNode.addComponent(CircleCollider2D);
                collider.radius = 10;
                collider.offset.set(0, 0);
                collider.apply();

                continue;
            }

            // ============================
            //  ELLIPSE
            // ============================
            if (obj.type === 1) {

                const centerX = (obj.x + obj.width / 2) - this.mapWidthPx / 2;
                const centerY = (obj.y - obj.height / 2) - this.mapHeightPx / 2;

                colNode.setPosition(centerX, centerY);

                const circle = colNode.addComponent(CircleCollider2D);
                circle.radius = obj.width / 2; // или obj.height, или условие больше/меньше, или составной коллайдер
                circle.offset.set(0, 0);
                circle.apply();

                continue;
            }

            // ============================
            //  RECTANGLE
            // ============================
            if (obj.type === 0 && obj.width && obj.height) {

                const centerX = (obj.x + obj.width / 2) - this.mapWidthPx / 2;
                const centerY = (obj.y - obj.height / 2) - this.mapHeightPx / 2;

                colNode.setPosition(centerX, centerY);

                const box = colNode.addComponent(BoxCollider2D);
                box.size.set(obj.width, obj.height);
                box.offset.set(0, 0);
                box.sensor = false;
                box.group = PhysicsGroup.GROUND;
                box.apply();
                
                continue;
            }

            // ============================
            //  POLYGON (points)
            // ============================
            if (obj.type === 2) {

                const polygon = colNode.addComponent(PolygonCollider2D);
                const pts = obj.points.map((p: any) => new Vec2(p.x, p.y));
                polygon.points = pts;

                colNode.setPosition(
                    obj.x - this.mapWidthPx / 2,
                    obj.y - this.mapHeightPx / 2
                );
                polygon.sensor = false;
                polygon.group = PhysicsGroup.GROUND;
                polygon.apply();
                
                continue;
            }

            // ============================
            //  POLYLINE (polylinePoints)
            // ============================
            if (obj.type === 3) {

                const polyline = colNode.addComponent(PolygonCollider2D);
                const pts = obj.polylinePoints.map((p: any) => new Vec2(p.x, p.y));
                polyline.points = pts;

                colNode.setPosition(
                    obj.x - this.mapWidthPx / 2,
                    obj.y - this.mapHeightPx / 2
                );
                polyline.sensor = false;
                polyline.group = PhysicsGroup.GROUND;
                polyline.apply();
                
                continue;
            }

            console.warn("⚠ Unknown TMX collider object:", obj);
        }
    }
}
