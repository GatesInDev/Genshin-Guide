// Produce plain client props and resolve stored public media paths for project Pages sites.
export function publicData(value: unknown) {
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH || ''
  return JSON.parse(JSON.stringify(value, (_key, field) =>
    prefix && typeof field === 'string' && /^\/(images|videos)\//.test(field)
      ? prefix + field
      : field
  ))
}
