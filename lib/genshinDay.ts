// 0 = Mon/Thu, 1 = Tue/Fri, 2 = Wed/Sat, 'all' = Sunday (all groups available)
export type DayGroup = 0 | 1 | 2 | 'all'

export function getGenshinDayGroup(utcOffset: number): DayGroup {
  const now = new Date()
  const serverMs = now.getTime() + utcOffset * 3600_000
  const serverDate = new Date(serverMs)
  const hours = serverDate.getUTCHours()
  let day = serverDate.getUTCDay() // 0=Sun … 6=Sat
  // Genshin in-game day starts at 04:00 server time; before that it's still the previous day
  if (hours < 4) day = (day + 6) % 7
  if (day === 0) return 'all'
  return ((day - 1) % 3) as 0 | 1 | 2
}

export const GROUP_DAYS_PT = ['Seg / Qui', 'Ter / Sex', 'Qua / Sáb'] as const
export const GROUP_DAYS_EN = ['Mon / Thu', 'Tue / Fri', 'Wed / Sat'] as const
export const GROUP_DAYS_JA = ['月・木',   '火・金',   '水・土'  ] as const
export const GROUP_DAYS_ZH = ['周一/四',  '周二/五',  '周三/六' ] as const
