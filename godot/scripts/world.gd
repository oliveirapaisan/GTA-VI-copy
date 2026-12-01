extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player.gd")
const NPC_SCRIPT = preload("res://scripts/pedestrian.gd")
const TRAFFIC_SCRIPT = preload("res://scripts/traffic_car.gd")

var rng := RandomNumberGenerator.new()
var world_environment: WorldEnvironment

func _ready() -> void:
    rng.randomize()
    _setup_environment()
    _setup_lighting()
    _build_ground_and_coast()
    _build_roads()
    _build_city()
    _build_park_and_palms()
    _spawn_player()
    _spawn_pedestrians()
    _spawn_cars()
    _build_hud()

func _setup_environment() -> void:
    world_environment = WorldEnvironment.new()
    var env := Environment.new()
    env.background_mode = Environment.BG_SKY
    var sky := Sky.new()
    var sky_mat := ProceduralSkyMaterial.new()
    sky_mat.sky_top_color = Color(0.12, 0.32, 0.52)
    sky_mat.sky_horizon_color = Color(0.72, 0.78, 0.78)
    sky_mat.ground_bottom_color = Color(0.12, 0.15, 0.16)
    sky_mat.ground_horizon_color = Color(0.62, 0.65, 0.61)
    sky.sky_material = sky_mat
    env.sky = sky
    env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
    env.tonemap_exposure = 1.15
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color(0.56, 0.64, 0.72)
    env.ambient_light_energy = 0.55
    env.ssao_enabled = true
    env.ssil_enabled = true
    env.glow_enabled = true
    env.glow_intensity = 0.35
    world_environment.environment = env
    add_child(world_environment)

func _setup_lighting() -> void:
    var sun := DirectionalLight3D.new()
    sun.rotation_degrees = Vector3(-48, -32, 0)
    sun.light_color = Color(1.0, 0.86, 0.69)
    sun.light_energy = 1.35
    sun.shadow_enabled = true
    sun.directional_shadow_max_distance = 180.0
    add_child(sun)
    var fill := DirectionalLight3D.new()
    fill.rotation_degrees = Vector3(-25, 145, 0)
    fill.light_color = Color(0.46, 0.64, 0.9)
    fill.light_energy = 0.32
    add_child(fill)

func _build_ground_and_coast() -> void:
    _box("Island", Vector3(0, -1.0, 0), Vector3(1300, 2, 1300), Color(0.24, 0.34, 0.22), true)
    _box("Beach", Vector3(0, 0.03, -585), Vector3(1300, 0.12, 120), Color(0.78, 0.68, 0.49), false)
    _box("Ocean", Vector3(0, -1.5, -790), Vector3(1800, 1, 450), Color(0.035, 0.29, 0.39), false)

func _build_roads() -> void:
    var asphalt := Color(0.105, 0.12, 0.14)
    var sidewalk := Color(0.48, 0.48, 0.43)
    var line := Color(0.88, 0.81, 0.56)
    for lane in range(-600, 601, 150):
        _box("Road NS", Vector3(lane, 0.02, 0), Vector3(19, 0.12, 1300), asphalt, true)
        _box("Sidewalk NS", Vector3(lane - 12, 0.13, 0), Vector3(4, 0.22, 1300), sidewalk, true)
        _box("Sidewalk NS", Vector3(lane + 12, 0.13, 0), Vector3(4, 0.22, 1300), sidewalk, true)
        _box("Road EW", Vector3(0, 0.02, lane), Vector3(1300, 0.12, 19), asphalt, true)
        _box("Sidewalk EW", Vector3(0, 0.13, lane - 12), Vector3(1300, 0.22, 4), sidewalk, true)
        _box("Sidewalk EW", Vector3(0, 0.13, lane + 12), Vector3(1300, 0.22, 4), sidewalk, true)
        for dash in range(-600, 601, 48):
            _box("Lane dash", Vector3(lane, 0.095, dash), Vector3(0.18, 0.025, 9), line, false)
            _box("Lane dash", Vector3(dash, 0.095, lane), Vector3(9, 0.025, 0.18), line, false)
    for x in range(-600, 601, 75):
        for z in range(-600, 601, 75):
            if rng.randf() < 0.32:
                _street_light(Vector3(x, 0, z))

func _build_city() -> void:
    var palettes := [
        Color(0.73, 0.56, 0.42), Color(0.82, 0.75, 0.61),
        Color(0.47, 0.59, 0.62), Color(0.64, 0.58, 0.51),
        Color(0.79, 0.68, 0.52), Color(0.42, 0.48, 0.52),
        Color(0.83, 0.82, 0.74), Color(0.55, 0.42, 0.37)
    ]
    for x in range(-525, 526, 75):
        for z in range(-525, 526, 75):
            if abs(x) < 38 or abs(z) < 38:
                continue
            if abs(fposmod(x + 75, 150) - 75) < 24 or abs(fposmod(z + 75, 150) - 75) < 24:
                continue
            var height := rng.randf_range(12, 38)
            if abs(x) < 240 and abs(z) < 240:
                height = rng.randf_range(45, 105)
            elif z > 330:
                height = rng.randf_range(8, 24)
            var size := Vector3(rng.randf_range(27, 38), height, rng.randf_range(27, 38))
            var color: Color = palettes[rng.randi_range(0, palettes.size() - 1)]
            _building(Vector3(x, 0, z), size, color)

func _building(pos: Vector3, size: Vector3, color: Color) -> void:
    var building := _box("Building", pos + Vector3(0, size.y * 0.5, 0), size, color, true)
    building.material_override = _mat(color, 0.82)
    var trim := Color(color.r * 0.72, color.g * 0.72, color.b * 0.72)
    _box("Roof trim", pos + Vector3(0, size.y + 0.22, 0), Vector3(size.x + 0.5, 0.44, size.z + 0.5), trim, false)
    var window_mat := _mat(Color(0.11, 0.22, 0.29), 0.25)
    var lit_mat := _mat(Color(0.77, 0.66, 0.43), 0.35)
    var rows := int(size.y / 5.0)
    for floor_index in range(min(rows, 14)):
        for col in range(2):
            var wx := -size.x * 0.27 + col * size.x * 0.54
            var win_color: Material = lit_mat if rng.randf() < 0.08 else window_mat
            _box("Window", pos + Vector3(wx, 2.8 + floor_index * 5.0, size.z * 0.501), Vector3(size.x * 0.27, 2.3, 0.08), Color(0.11, 0.22, 0.29), false).material_override = win_color
    if size.y > 55:
        _box("Rooftop unit", pos + Vector3(0, size.y + 1.8, 0), Vector3(size.x * 0.35, 2.8, size.z * 0.35), Color(0.36, 0.38, 0.37), false)

func _build_park_and_palms() -> void:
    _box("Central park", Vector3(0, 0.09, 0), Vector3(95, 0.18, 95), Color(0.2, 0.39, 0.22), false)
    for i in range(30):
        var angle := rng.randf_range(0, TAU)
        var radius := rng.randf_range(18, 58)
        _tree(Vector3(cos(angle) * radius, 0, sin(angle) * radius), rng.randf_range(0.8, 1.4))
    for i in range(45):
        var x := rng.randf_range(-620, 620)
        var z := rng.randf_range(-620, 620)
        if abs(x) < 65 and abs(z) < 65:
            continue
        if abs(fposmod(x + 75, 150) - 75) < 19 or abs(fposmod(z + 75, 150) - 75) < 19:
            _palm(Vector3(x, 0, z))

func _tree(pos: Vector3, scale_factor: float) -> void:
    _cylinder("Tree trunk", pos + Vector3(0, 2 * scale_factor, 0), 0.28 * scale_factor, 4 * scale_factor, Color(0.27, 0.17, 0.1))
    _sphere("Tree crown", pos + Vector3(0, 4.8 * scale_factor, 0), 2.2 * scale_factor, Color(0.11, 0.29, 0.15))

func _palm(pos: Vector3) -> void:
    _cylinder("Palm trunk", pos + Vector3(0, 3.2, 0), 0.22, 6.4, Color(0.43, 0.31, 0.19))
    for i in range(7):
        var angle := TAU * float(i) / 7.0
        var leaf := _box("Palm frond", pos + Vector3(cos(angle) * 1.5, 6.2, sin(angle) * 1.5), Vector3(0.32, 0.12, 3.8), Color(0.12, 0.34, 0.17), false)
        leaf.rotation.y = -angle
        leaf.rotation.x = -0.28

func _street_light(pos: Vector3) -> void:
    _cylinder("Lamp post", pos + Vector3(0, 4.3, 0), 0.09, 8.6, Color(0.12, 0.14, 0.15))
    _box("Lamp head", pos + Vector3(0, 8.65, 0), Vector3(0.8, 0.18, 0.35), Color(0.9, 0.8, 0.57), false)

func _spawn_player() -> void:
    var player := PLAYER_SCRIPT.new()
    player.name = "Player"
    player.position = Vector3(4, 1.2, 8)
    add_child(player)
    var shape := CollisionShape3D.new()
    var capsule := CapsuleShape3D.new()
    capsule.radius = 0.34
    capsule.height = 1.9
    shape.shape = capsule
    player.add_child(shape)

func _spawn_pedestrians() -> void:
    for i in range(26):
        var npc := NPC_SCRIPT.new()
        npc.name = "Pedestrian_%02d" % i
        var street_lane := float(rng.randi_range(-4, 4)) * 150.0
        var sidewalk_offset := 12.0 if rng.randf() < 0.5 else -12.0
        if i % 2 == 0:
            npc.position = Vector3(street_lane + sidewalk_offset, 0, rng.randf_range(-570, 570))
        else:
            npc.position = Vector3(rng.randf_range(-570, 570), 0, street_lane + sidewalk_offset)
        npc.shirt_color = Color.from_hsv(rng.randf(), 0.42, rng.randf_range(0.35, 0.85))
        add_child(npc)
        var collision := CollisionShape3D.new()
        var capsule := CapsuleShape3D.new()
        capsule.radius = 0.24
        capsule.height = 1.7
        collision.shape = capsule
        collision.position.y = 0.85
        npc.add_child(collision)

func _spawn_cars() -> void:
    var colors := [Color(0.65, 0.12, 0.08), Color(0.08, 0.12, 0.16), Color(0.72, 0.69, 0.57), Color(0.1, 0.3, 0.47), Color(0.68, 0.62, 0.42)]
    for i in range(24):
        var x := float(rng.randi_range(-4, 4)) * 150.0
        var z := rng.randf_range(-600, 600)
        if i % 2 == 0:
            x += 4
        else:
            x = rng.randf_range(-600, 600)
            z = float(rng.randi_range(-4, 4)) * 150.0 + 4
        _car(Vector3(x, 0, z), colors[i % colors.size()], i % 2 == 0)

func _car(pos: Vector3, color: Color, along_z: bool) -> void:
    var root := Node3D.new()
    root.name = "Traffic_Car"
    root.set_script(TRAFFIC_SCRIPT)
    root.set("travel_axis", Vector3(0, 0, 1) if along_z else Vector3(1, 0, 0))
    root.set("speed", rng.randf_range(5.0, 11.0))
    root.position = pos
    if not along_z:
        root.rotation.y = PI * 0.5
    add_child(root)
    _box_child(root, Vector3(2.05, 0.68, 4.2), Vector3(0, 0.7, 0), color)
    _box_child(root, Vector3(1.62, 0.72, 2.1), Vector3(0, 1.35, -0.15), Color(0.08, 0.14, 0.18))
    _box_child(root, Vector3(1.7, 0.12, 1.2), Vector3(0, 1.74, -0.2), Color(0.13, 0.2, 0.23))
    for side in [-1.0, 1.0]:
        for axle in [-1.35, 1.35]:
            var wheel := _cylinder_child(root, Vector3(side * 1.03, 0.38, axle), 0.38, 0.22, Color(0.035, 0.04, 0.045))
            wheel.rotation.z = PI * 0.5
            var rim := _cylinder_child(root, Vector3(side * 1.16, 0.38, axle), 0.19, 0.235, Color(0.5, 0.53, 0.54))
            rim.rotation.z = PI * 0.5
    _box_child(root, Vector3(0.55, 0.18, 0.08), Vector3(-0.63, 0.85, 2.13), Color(1.0, 0.88, 0.65))
    _box_child(root, Vector3(0.55, 0.18, 0.08), Vector3(0.63, 0.85, 2.13), Color(1.0, 0.88, 0.65))
    _box_child(root, Vector3(0.5, 0.2, 0.08), Vector3(-0.65, 0.82, -2.13), Color(0.55, 0.035, 0.025))
    _box_child(root, Vector3(0.5, 0.2, 0.08), Vector3(0.65, 0.82, -2.13), Color(0.55, 0.035, 0.025))

func _build_hud() -> void:
    var layer := CanvasLayer.new()
    add_child(layer)
    var panel := PanelContainer.new()
    panel.position = Vector2(24, 24)
    panel.custom_minimum_size = Vector2(310, 92)
    layer.add_child(panel)
    var label := Label.new()
    label.text = "LEONIDA  /  FREE ROAM\nWASD mover   ·   SHIFT correr\nRatón mirar   ·   ESPACIO saltar"
    label.add_theme_font_size_override("font_size", 17)
    panel.add_child(label)

func _box(name: String, pos: Vector3, size: Vector3, color: Color, collision: bool) -> MeshInstance3D:
    var node := MeshInstance3D.new()
    node.name = name
    var mesh := BoxMesh.new()
    mesh.size = size
    node.mesh = mesh
    node.position = pos
    node.material_override = _mat(color, 0.86)
    add_child(node)
    if collision:
        var body := StaticBody3D.new()
        body.position = pos
        var shape_node := CollisionShape3D.new()
        var shape := BoxShape3D.new()
        shape.size = size
        shape_node.shape = shape
        body.add_child(shape_node)
        add_child(body)
    return node

func _box_child(parent: Node3D, size: Vector3, pos: Vector3, color: Color) -> MeshInstance3D:
    var node := MeshInstance3D.new()
    var mesh := BoxMesh.new()
    mesh.size = size
    node.mesh = mesh
    node.position = pos
    node.material_override = _mat(color, 0.4)
    parent.add_child(node)
    return node

func _cylinder(name: String, pos: Vector3, radius: float, height: float, color: Color) -> void:
    var node := MeshInstance3D.new()
    var mesh := CylinderMesh.new()
    mesh.top_radius = radius
    mesh.bottom_radius = radius
    mesh.height = height
    node.mesh = mesh
    node.position = pos
    node.material_override = _mat(color, 0.9)
    add_child(node)

func _cylinder_child(parent: Node3D, pos: Vector3, radius: float, height: float, color: Color) -> MeshInstance3D:
    var node := MeshInstance3D.new()
    var mesh := CylinderMesh.new()
    mesh.top_radius = radius
    mesh.bottom_radius = radius
    mesh.height = height
    node.mesh = mesh
    node.position = pos
    node.material_override = _mat(color, 0.45)
    parent.add_child(node)
    return node

func _sphere(name: String, pos: Vector3, radius: float, color: Color) -> void:
    var node := MeshInstance3D.new()
    var mesh := SphereMesh.new()
    mesh.radius = radius
    mesh.height = radius * 2.0
    node.mesh = mesh
    node.position = pos
    node.material_override = _mat(color, 0.9)
    add_child(node)

func _mat(color: Color, roughness: float) -> StandardMaterial3D:
    var material := StandardMaterial3D.new()
    material.albedo_color = color
    material.roughness = roughness
    return material

func _input(event: InputEvent) -> void:
    if event is InputEventKey and event.pressed and event.keycode == KEY_F:
        var env := world_environment.environment
        env.tonemap_exposure = 1.3 if env.tonemap_exposure < 1.2 else 1.0
