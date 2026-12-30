declare module 'virtual:slides' {
  export const fileName: string
  const content: string
  export default content
}

declare module 'virtual:offline' {
  export const shellGzip: string
  export const bakedAssets: Record<string, string>
}
