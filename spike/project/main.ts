const titles = ["Jumpy Platformer", "Caterpillar", "Delivery"]
const menu = miniMenu.createMenuFromArray(titles.map(title => miniMenu.createMenuItem(title)))
menu.setPosition(80, 60)
let picked = -1
miniMenu.onButtonPressed(menu, miniMenu.Button.A, (selection: string, selectedIndex: number) => picked = selectedIndex)
pauseUntil(() => picked >= 0)
miniMenu.close(menu)
pauseUntil(() => !controller.A.isPressed())
if (picked == 0) JumpyPlatformer.start()
else if (picked == 1) Caterpillar.start()
else Delivery.start()
