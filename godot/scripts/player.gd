extends CharacterBody3D

@export var walk_speed := 7.0
@export var run_speed := 12.0
@export var acceleration := 18.0
@export var gravity := 24.0
var look_sensitivity := 0.0025
var camera_pivot: Node3D
var camera: Camera3D
var visual: Node3D
var pitch := -0.18

func _ready() -> void:
    _setup_controls()
    Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
    camera_pivot = Node3D.new()
    camera_pivot.position = Vector3(0, 1.65, 0)
    add_child(camera_pivot)
    var arm := SpringArm3D.new()
    arm.spring_length = 5.2
    arm.margin = 0.2
    camera_pivot.add_child(arm)
    camera = Camera3D.new()
    camera.current = true
    camera.fov = 76.0
    arm.add_child(camera)
    camera_pivot.rotation.x = pitch
    _build_character()

func _setup_controls() -> void:
    var bindings := {
        "move_left": KEY_A, "move_right": KEY_D,
        "move_forward": KEY_W, "move_back": KEY_S,
        "run": KEY_SHIFT, "jump": KEY_SPACE
    }
    for action in bindings:
        if not InputMap.has_action(action):
            InputMap.add_action(action)
        var key_event := InputEventKey.new()
        key_event.physical_keycode = bindings[action]
        InputMap.action_add_event(action, key_event)

func _build_character() -> void:
    visual = Node3D.new()
    add_child(visual)
    var skin := _mat(Color(0.72, 0.48, 0.32), 0.78)
    var shirt := _mat(Color(0.12, 0.19, 0.28), 0.82)
    var pants := _mat(Color(0.10, 0.12, 0.16), 0.9)
    var torso := _mesh_box(Vector3(0.58, 0.78, 0.30), Vector3(0, 1.18, 0), shirt)
    visual.add_child(torso)
    var head := MeshInstance3D.new()
    var hm := SphereMesh.new()
    hm.radius = 0.19
    hm.height = 0.38
    head.mesh = hm
    head.position = Vector3(0, 1.78, 0)
    head.material_override = skin
    visual.add_child(head)
    for side in [-1.0, 1.0]:
        var leg := _mesh_box(Vector3(0.22, 0.72, 0.24), Vector3(side * 0.16, 0.48, 0), pants)
        visual.add_child(leg)
        var arm := _mesh_box(Vector3(0.18, 0.68, 0.20), Vector3(side * 0.39, 1.18, 0), shirt)
        arm.rotation.z = side * -0.08
        visual.add_child(arm)

func _unhandled_input(event: InputEvent) -> void:
    if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
        rotate_y(-event.relative.x * look_sensitivity)
        pitch = clamp(pitch - event.relative.y * look_sensitivity, -1.05, 0.45)
        camera_pivot.rotation.x = pitch
    if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
        Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
    if event is InputEventMouseButton and event.pressed:
        Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _physics_process(delta: float) -> void:
    var input_2d := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
    var direction := (transform.basis * Vector3(input_2d.x, 0, input_2d.y)).normalized()
    var target_speed := run_speed if Input.is_action_pressed("run") else walk_speed
    var target := direction * target_speed
    velocity.x = move_toward(velocity.x, target.x, acceleration * delta)
    velocity.z = move_toward(velocity.z, target.z, acceleration * delta)
    if not is_on_floor():
        velocity.y -= gravity * delta
    elif Input.is_action_just_pressed("jump"):
        velocity.y = 7.0
    move_and_slide()
    if direction.length() > 0.1:
        visual.rotation.y = lerp_angle(visual.rotation.y, atan2(direction.x, direction.z), delta * 10.0)

func _mesh_box(size: Vector3, pos: Vector3, mat: Material) -> MeshInstance3D:
    var node := MeshInstance3D.new()
    var box := BoxMesh.new()
    box.size = size
    node.mesh = box
    node.position = pos
    node.material_override = mat
    return node

func _mat(color: Color, roughness: float) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = color
    m.roughness = roughness
    return m
