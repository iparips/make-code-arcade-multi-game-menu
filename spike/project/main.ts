scene.backgroundImage().printCenter("A: Jumpy Platformer", 40)
scene.backgroundImage().printCenter("B: Caterpillar", 60)
scene.backgroundImage().printCenter("Up: Delivery", 80)
let choice = 0
while (choice == 0) {
    if (controller.A.isPressed()) choice = 1
    else if (controller.B.isPressed()) choice = 2
    else if (controller.up.isPressed()) choice = 3
    pause(20)
}
while (controller.A.isPressed() || controller.B.isPressed() || controller.up.isPressed()) pause(20)
scene.backgroundImage().fill(0)
if (choice == 1) JumpyPlatformer.start()
else if (choice == 2) Caterpillar.start()
else Delivery.start()
