class GameMenu {
    // blocks the main fiber until A
    static pickGame(games: GameEntry[]): GameEntry {
        game.pushScene()
        const menu = miniMenu.createMenuFromArray(games.map(entry => miniMenu.createMenuItem(entry.title)))
        miniMenu.setTitle(menu, "Pick a game")
        menu.setPosition(screen.width / 2, screen.height / 2)
        let pickedIndex = -1
        miniMenu.onButtonPressed(menu, miniMenu.Button.A, (selection: string, selectedIndex: number) => pickedIndex = selectedIndex)
        pauseUntil(() => pickedIndex >= 0)
        game.popScene()
        pauseUntil(() => !controller.A.isPressed())
        return games[pickedIndex]
    }
}
