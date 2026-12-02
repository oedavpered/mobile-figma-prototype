type AnalyticsParams = Record<string, string | number | boolean>

type YandexMetrica = ((...args: unknown[]) => void) & {
  a?: unknown[][]
  l?: number
}

declare global {
  interface Window {
    ym?: YandexMetrica
  }
}

let counterId: number | null = null
let prototype = ""

export function initAnalytics(id: number, variant: string) {
  counterId = id
  prototype = variant

  if (!window.ym) {
    const ym: YandexMetrica = (...args: unknown[]) => {
      ;(ym.a ??= []).push(args)
    }
    ym.l = Date.now()
    window.ym = ym
  }

  const source = `https://mc.yandex.ru/metrika/tag.js?id=${id}`
  if (!document.querySelector(`script[src="${source}"]`)) {
    const script = document.createElement("script")
    script.async = true
    script.src = source
    document.head.prepend(script)
  }

  window.ym(id, "init", {
    accurateTrackBounce: true,
    clickmap: true,
    trackLinks: true,
    webvisor: true,
  })
}

export function trackEvent(name: string, params: AnalyticsParams = {}) {
  if (!counterId || !window.ym) return
  window.ym(counterId, "reachGoal", name, { prototype, ...params })
}
