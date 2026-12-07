export function cleanForLookup(name: string): string {
  return name
    .replace(/\s*\([^)]*\)/g, '')        // strip (any annotation)
    .replace(/\s*\[[^\]]*\]/g, '')        // strip [any bracket]
    .replace(/\s+\d+\s+stacks?\b/gi, '')  // "4 stacks"
    .replace(/\s+r[1-5]\b/gi, '')         // "R1"–"R5"
    .replace(/[✩★☆]+/g, '')              // star symbols
    .replace(/\*+$/, '')
    .trim()
    .toLowerCase()
}
