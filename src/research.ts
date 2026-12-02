import { trackEvent } from "./analytics"

export const researchTasks = ["grand", "promo", "loyalty"] as const
type Task = (typeof researchTasks)[number]
type Research = { participant: string; task: Task; attempt: string; startedAt: number; milestoneAt?: number; completedAt?: number }
const key = "research-session-v1"

export function getResearch(): Research | null {
  try { return JSON.parse(sessionStorage.getItem(key) || "null") as Research | null } catch { return null }
}

export function beginResearch(participant: string, task: Task) {
  const session: Research = { participant, task, attempt: crypto.randomUUID(), startedAt: Date.now() }
  sessionStorage.setItem(key, JSON.stringify(session))
  trackEvent("research_task_start", { participant_id: participant, task_id: task, attempt_id: session.attempt })
  return session
}

export function clearResearch() { sessionStorage.removeItem(key) }

export function researchStep(kind: "cart" | "order" | "qr", productId?: string, total?: number) {
  const session = getResearch()
  if (!session) return
  const now = Date.now()
  const params = {
    participant_id: session.participant, task_id: session.task, attempt_id: session.attempt,
    duration_ms: now - session.startedAt, duration_seconds: Math.round((now - session.startedAt) / 1000),
  }
  const record = (stage: string) =>
    `${session.participant} · ${{ grand: "Гранд", promo: "Акционные наггетсы", loyalty: "QR и бонусы" }[session.task]} · ${stage} · ${params.duration_seconds} с · ${session.attempt.slice(0, 8)}`
  if (kind === "cart" && !session.milestoneAt && ((session.task === "grand" && productId === "grand") || (session.task === "promo" && productId === "offer-nuggets"))) {
    session.milestoneAt = now
    trackEvent("research_task_milestone", { ...params, product_id: productId || "", research_record: record("корзина") })
    if (session.task === "promo") {
      session.completedAt = now
      trackEvent("research_task_complete", { ...params, result: "offer_added", research_record: record("акция добавлена") })
    }
  }
  if (kind === "qr" && session.task === "loyalty" && !session.completedAt) {
    session.completedAt = now
    trackEvent("research_task_complete", { ...params, result: "qr_opened", research_record: record("QR открыт") })
  }
  if (kind === "order" && session.task === "grand" && productId === "grand" && session.milestoneAt && !session.completedAt) {
    session.completedAt = now
    trackEvent("research_task_complete", { ...params, result: "order_complete", order_total: total || 0,
      checkout_duration_ms: now - session.milestoneAt,
      research_record: `${record("заказ оформлен")} · от корзины ${Math.round((now - session.milestoneAt) / 1000)} с` })
  }
  sessionStorage.setItem(key, JSON.stringify(session))
}
