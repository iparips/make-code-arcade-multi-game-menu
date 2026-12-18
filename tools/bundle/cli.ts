import { BundleCommand } from "./bundle-command"

const [command, argument] = process.argv.slice(2)
const exitCode = command === "check-flash" ? BundleCommand.checkFlash(argument) : await BundleCommand.bundle(process.cwd())
process.exit(exitCode)
