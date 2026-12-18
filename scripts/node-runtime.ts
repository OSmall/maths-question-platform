import { run } from './local-postgres'

export function nodeCommand() {
  const installed = Bun.which('node')
  if (installed) {
    // Bun supplies its own `node` executable when PATH has no system Node.
    const probe = Bun.spawnSync([installed, '-e', 'process.exit(process.versions.bun ? 1 : 0)'])
    if (probe.exitCode === 0) return [installed]
  }

  const platform = process.platform === 'win32' ? 'win' : process.platform
  const binary =
    platform === 'darwin' && process.arch === 'arm64'
      ? 'node-bin-darwin-arm64'
      : `node-${platform}-${process.arch}`
  return ['bun', 'x', '--package', `${binary}@24`, 'node']
}

if (import.meta.main) {
  await run([...nodeCommand(), ...process.argv.slice(2)])
}
