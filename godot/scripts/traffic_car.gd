extends Node3D

var travel_axis := Vector3.FORWARD
var speed := 8.0

func _process(delta: float) -> void:
    global_position += travel_axis * speed * delta
    if global_position.x > 640:
        global_position.x = -640
    elif global_position.x < -640:
        global_position.x = 640
    if global_position.z > 640:
        global_position.z = -640
    elif global_position.z < -640:
        global_position.z = 640
