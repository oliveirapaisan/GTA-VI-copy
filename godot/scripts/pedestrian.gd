extends CharacterBody3D

var direction := Vector3.FORWARD
var speed := 1.1
var timer := 0.0
var shirt_color := Color(0.2, 0.35, 0.48)
var limbs: Array[MeshInstance3D] = []

func _ready() -> void:
    var body_mat := _material(shirt_color)
    var skin_mat := _material(Color(0.68, 0.46, 0.31))
    var pants_mat := _material(Color(0.13, 0.15, 0.18))
    _add_box(Vector3(0.42, 0.65, 0.24), Vector3(0, 1.05, 0), body_mat)
    _add_sphere(Vector3(0, 1.52, 0), 0.15, skin_mat)
    for s in [-1.0, 1.0]:
        var leg := _add_box(Vector3(0.16, 0.62, 0.18), Vector3(s * 0.12, 0.39, 0), pants_mat)
        var arm := _add_box(Vector3(0.13, 0.55, 0.15), Vector3(s * 0.29, 1.07, 0), body_mat)
        limbs.append(leg)
        limbs.append(arm)

func _physics_process(delta: float) -> void:
    timer += delta
    if timer > 5.0:
        timer = 0.0
        direction = Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)).normalized()
    velocity.x = direction.x * speed
    velocity.z = direction.z * speed
    if not is_on_floor():
        velocity.y -= 22.0 * delta
    move_and_slide()
    var moving := Vector2(velocity.x, velocity.z).length() > 0.1
    if moving:
        look_at(global_position + Vector3(velocity.x, 0, velocity.z), Vector3.UP)
    var stride := sin(Time.get_ticks_msec() * 0.009) * 0.48 if moving else 0.0
    for i in range(limbs.size()):
        limbs[i].rotation.x = stride if i == 0 or i == 3 else -stride

func _add_box(size: Vector3, pos: Vector3, mat: Material) -> MeshInstance3D:
    var m := MeshInstance3D.new()
    var mesh := BoxMesh.new()
    mesh.size = size
    m.mesh = mesh
    m.position = pos
    m.material_override = mat
    add_child(m)
    return m

func _add_sphere(pos: Vector3, radius: float, mat: Material) -> void:
    var m := MeshInstance3D.new()
    var mesh := SphereMesh.new()
    mesh.radius = radius
    mesh.height = radius * 2.0
    m.mesh = mesh
    m.position = pos
    m.material_override = mat
    add_child(m)

func _material(color: Color) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = color
    m.roughness = 0.85
    return m
