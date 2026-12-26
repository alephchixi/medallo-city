// Los textos se publican como están en los datos. Si un proyecto necesita quitar notas internas antes de publicar, este es el lugar.
export const cleanMeta = (text?: string | null): string => text ?? '';
export const cleanTags = cleanMeta;
export const cleanLocator = cleanMeta;
export const cleanMetaOr = (text: string | undefined | null, fallback: string) => text || fallback;
