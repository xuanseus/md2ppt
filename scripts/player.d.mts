export function buildPlayer(): Promise<string>
export function packProject(source: string, assetsDir: string, shell: string): Promise<{
  html: string
  title: string
  pages: number
  assets: Record<string,string>
}>
