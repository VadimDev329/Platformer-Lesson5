import { _decorator, Component, RigidBody2D, Vec2, Vec3, input, Input, KeyCode, PhysicsGroup, PhysicsSystem2D, Rect, Node, animation, geometry, ERaycast2DType, Graphics, Collider2D, BoxCollider2D, v2 } from 'cc';
import { PlayerDebugDraw } from './PlayerDebugDraw';
import { PlayerPhysics } from './PlayerPhysics';
import { PlayerInput } from './PlayerInput';
const { Ray } = geometry;
const { ccclass, property } = _decorator;

@ccclass('PlayerController')
export class PlayerController extends Component {

    private movementInputDirection: number = 0;
    private facingDirection: number = 1;

    private amountOfJumpsLeft: number;

    private isFacingRight: boolean = true;
    private isWalking: boolean = false;
    private isGrounded: boolean = false;
    private isTouchingWall: boolean = false;
    private isWallSliding: boolean;
    private canJump: boolean;

    private rb: RigidBody2D | null = null;
    private _animController: animation.AnimationController | null = null;

    @property
    amountOfJumps: number = 1;

    @property
    movementSpeed: number = 10.0;

    @property
    jumpForce: number = 16.0;

    @property
    groundCheckDistanceX: number = 10;

    @property
    groundCheckDistanceY: number = 10;

    @property(Node)
    groundCheck: Node = null;

    @property(Node)
    wallCheck: Node = null;

    @property
    public wallCheckDistance: number = 20; // пиксели

    @property
    public wallSlideSpeed: number = 2;

    @property
    public movementForceInAir: number = 2;

    @property
    public airDragMultiplier: number = 0.95;

    @property
    public variableJumpHeightMultiplier: number = 0.5;

    @property
    public wallHopForce: number = 0.5;

    @property
    public wallJumpForce: number = 0.5;

    @property
    public wallHopDirection: Vec2 = new Vec2(1, 0.5);

    @property
    public wallJumpDirection: Vec2 = new Vec2(1, 2);

    @property({ type: PhysicsGroup })
    whatIsGround: number = 2; // Например слой “Ground”

    @property(PlayerDebugDraw)
    debug: PlayerDebugDraw = null;

    @property(PlayerInput)
    public input: PlayerInput | null = null;


    start() {
        this.rb = this.getComponent(RigidBody2D)!;

        // Получаем компонент AnimationController, как и раньше
        this._animController = this.node.getComponent(animation.AnimationController);

        if (!this._animController) {
            console.error("AnimationController не найден на узле!");
        } else {
            console.log("AnimationController успешно загружен!");
        }

        this.amountOfJumpsLeft = this.amountOfJumps;

        this.wallHopDirection.normalize();
        this.wallJumpDirection.normalize();

        if (!this.input) {
            this.input = this.node.getComponent(PlayerInput)!;
        }

    }
    update() {
        this.CheckInput();
        this.CheckMovementDirection();
        this.UpdateAnimations();
        this.CheckIfCanJump();
        this.CheckIfWallSliding();
        this.DebugDraw();

    }

    lateUpdate() {
        // Аналог FixedUpdate
        this.ApplyMovement();
        this.CheckSurroundings();
    }

    private CheckIfWallSliding() {
        if (this.isTouchingWall && !this.isGrounded && this.rb.linearVelocity.y < 0) {
            this.isWallSliding = true;
        }
        else {
            this.isWallSliding = false;
        }

    }

    private CheckSurroundings() {

        // ground (две точки)
        this.isGrounded = PlayerPhysics.pointCheck(
            this.groundCheck.worldPosition,
            this.groundCheckDistanceX,
            this.groundCheckDistanceY,
            this.whatIsGround
        );

        // wall (raycast вправо/влево)
        this.isTouchingWall = PlayerPhysics.raycastX(
            this.wallCheck.worldPosition,
            this.wallCheckDistance,
            this.whatIsGround,
            this.isFacingRight
        );

    }

    private CheckIfCanJump() {
        if ((this.isGrounded && this.rb.linearVelocity.y <= 0) || this.isWallSliding) {
            this.amountOfJumpsLeft = this.amountOfJumps;
        }
        if (this.amountOfJumpsLeft <= 0) {
            this.canJump = false;
        }
        else {
            this.canJump = true;
        }
    }

    // -------------------------------------------------------
    // ORIGINAL METHODS (1:1 from Unity)
    // -------------------------------------------------------
    private CheckInput() {

        this.movementInputDirection = this.input.GetAxisRaw("Horizontal");

        if (this.input.GetButtonDown("Jump")) {
            this.Jump();
        }
        if (this.input.GetButtonUp("Jump")) {
            this.rb.linearVelocity = new Vec2(this.rb.linearVelocity.x, this.rb.linearVelocity.y * this.variableJumpHeightMultiplier);
        }

    }

    private CheckMovementDirection() {
        if (this.isFacingRight && this.movementInputDirection < 0) {
            this.Flip();
        }
        else if (!this.isFacingRight && this.movementInputDirection > 0) {
            this.Flip();
        }

        if (this.rb.linearVelocity.x !== 0) {
            this.isWalking = true;
        }
        else {
            this.isWalking = false;
        }
    }

    private UpdateAnimations() {

        this._animController.setValue("isWalking", this.isWalking);
        this._animController.setValue("isGrounded", this.isGrounded);
        this._animController.setValue("yVelocity", this.rb.linearVelocity.y);
        this._animController.setValue("isWallSliding", this.isWallSliding);

    }

    private Jump() {
        if (!this.rb) return;
        if (this.canJump && !this.isWallSliding) 
        {
            this.rb.linearVelocity = new Vec2(this.rb.linearVelocity.x, this.jumpForce);
            this.amountOfJumpsLeft--;
        }
        else if (this.isWallSliding && this.movementInputDirection === 0 && this.canJump) // Wall hop
        {
            this.isWallSliding = false;
            this.amountOfJumpsLeft--;
            const forceToAdd: Vec2 = new Vec2(this.wallHopForce * this.wallHopDirection.x * -this.facingDirection, this.wallHopForce * this.wallHopDirection.y);
            this.rb.applyLinearImpulseToCenter(forceToAdd, true);
        }
        else if ((this.isWallSliding || this.isTouchingWall) && this.movementInputDirection != 0 && this.canJump)
        {
            this.isWallSliding = false;
            this.amountOfJumpsLeft--;
            const forceToAdd: Vec2 = new Vec2(this.wallJumpForce * this.wallJumpDirection.x * this.movementInputDirection, this.wallJumpForce * this.wallJumpDirection.y);
            this.rb.applyLinearImpulseToCenter(forceToAdd, true);  
        } 
    }

    private ApplyMovement() {
        if (!this.rb) return;

        if (this.isGrounded) {
            this.rb.linearVelocity = new Vec2(this.movementSpeed * this.movementInputDirection, this.rb.linearVelocity.y);
        }
        else if (!this.isGrounded && !this.isWallSliding && this.movementInputDirection != 0) {

            if (this.rb) {

                const forceToAdd = new Vec2(this.movementForceInAir * this.movementInputDirection, 0);
                this.rb.applyForceToCenter(forceToAdd, true);

                if (Math.abs(this.rb.linearVelocity.x) > this.movementSpeed) {
                    this.rb.linearVelocity = new Vec2(this.movementSpeed * this.movementInputDirection, this.rb.linearVelocity.y);
                }
            }
        }
        else if (!this.isGrounded && !this.isWallSliding && this.movementInputDirection === 0) {
            this.rb.linearVelocity = new Vec2(this.rb.linearVelocity.x * this.airDragMultiplier, this.rb.linearVelocity.y)
        }
        if (this.isWallSliding) {
            if (this.rb.linearVelocity.y < -this.wallSlideSpeed) {
                this.rb.linearVelocity = new Vec2(this.rb.linearVelocity.x, -this.wallSlideSpeed);
            }

        }
    }

    private Flip() {

        if (!this.isWallSliding)   
        {
            this.facingDirection *= -1;
            this.isFacingRight = !this.isFacingRight;
            this.node.setScale(this.isFacingRight ? 1 : -1, 1, 1);
        }
    }

    private DebugDraw() {
        if (!this.debug || !this.groundCheck) return;

        // Очищаем только в начале кадра, если хотим перерисовать заново
        this.debug.beginFrame();

        // Направление — вправо или влево, в зависимости от Flip() 
        const direction = this.isFacingRight ? 1 : -1;

        this.debug.drawLine(this.wallCheck.worldPosition,
            new Vec3(this.wallCheck.worldPosition.x + this.wallCheckDistance * direction,
                this.wallCheck.worldPosition.y, this.wallCheck.worldPosition.z));

        this.debug.drawLine(new Vec3(this.groundCheck.worldPosition.x - this.groundCheckDistanceX,
            this.groundCheck.worldPosition.y, this.groundCheck.worldPosition.z),
            new Vec3(this.groundCheck.worldPosition.x - this.groundCheckDistanceX,
                this.groundCheck.worldPosition.y - this.groundCheckDistanceY, this.groundCheck.worldPosition.z));

        this.debug.drawLine(new Vec3(this.groundCheck.worldPosition.x + this.groundCheckDistanceX,
            this.groundCheck.worldPosition.y, this.groundCheck.worldPosition.z),
            new Vec3(this.groundCheck.worldPosition.x + this.groundCheckDistanceX,
                this.groundCheck.worldPosition.y - this.groundCheckDistanceY, this.groundCheck.worldPosition.z));

    }

}
