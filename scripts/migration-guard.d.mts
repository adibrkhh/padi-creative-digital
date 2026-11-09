export interface PreparedMigrationCommand {
  environment: Record<string, string | undefined>
  payloadArguments: string[]
  target: string
}

export function prepareMigrationCommand(
  command: string,
  args: string[],
  inputEnvironment: Record<string, string | undefined>,
): PreparedMigrationCommand
