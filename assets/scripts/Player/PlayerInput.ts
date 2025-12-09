import { _decorator, Component, input, Input, KeyCode } from 'cc';
const { ccclass } = _decorator;

@ccclass('PlayerInput')
export class PlayerInput extends Component {

    private keyLeft = false;
    private keyRight = false;
    private jumpPressed = false;

    // === ПОДПИСКИ ===
    onLoad() {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    // === ОБРАБОТКА КЛАВИШ ===
    private onKeyDown(event: any) {
        switch (event.keyCode) {

            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                this.keyLeft = true;
                break;

            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.keyRight = true;
                break;

            case KeyCode.SPACE:
                this.jumpPressed = true;
                break;
        }
    }

    private onKeyUp(event: any) {
        switch (event.keyCode) {

            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                this.keyLeft = false;
                break;

            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.keyRight = false;
                break;

            case KeyCode.SPACE:
                this.jumpPressed = false;
                break;
        }
    }

    // ======================================================
    //                ПУБЛИЧНЫЕ МЕТОДЫ
    // ======================================================

    // === Input.GetAxisRaw("Horizontal") ===
    public GetAxisRaw(name: string): number {
        switch (name) {
            case "Horizontal":
                if (this.keyLeft && !this.keyRight) return -1;
                if (this.keyRight && !this.keyLeft) return 1;
                return 0;
        }
        return 0;
    }

    // === Input.GetButtonDown("Jump") ===
    private jumpConsumed = false;

    public GetButtonDown(name: string): boolean {
        if (name !== "Jump") return false;

        if (this.jumpPressed && !this.jumpConsumed) {
            this.jumpConsumed = true;
            return true;
        }
        return false;
    }

    // === Input.GetButtonUp("Jump") ===
    public GetButtonUp(name: string): boolean {
        if (name !== "Jump") return false;

        // кнопка была отпущена?
        if (!this.jumpPressed && this.jumpConsumed) {
            this.jumpConsumed = false;
            return true;
        }
        return false;
    }
}
