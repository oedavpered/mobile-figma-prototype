import { useState } from "react"
import { beginResearch, clearResearch, getResearch, researchTasks } from "./research"

export function ResearchPanel({ reset, exit }: { reset: () => void; exit: () => void }) {
  const [unlocked, setUnlocked] = useState(false)
  const [pin, setPin] = useState("")
  const [participant, setParticipant] = useState(getResearch()?.participant || "")
  const [session, setSession] = useState(getResearch())
  const [error, setError] = useState("")
  const [confirmFinish, setConfirmFinish] = useState(false)
  const taskNames = { grand: "1 · Гранд", promo: "2 · Акционные наггетсы", loyalty: "3 · QR и бонусы" }
  const start = (task: typeof researchTasks[number]) => {
    const code = participant.trim().toUpperCase()
    if (!/^[A-ZА-Я0-9-]{2,20}$/.test(code)) { setError("Укажите код участника, например P01"); return }
    reset()
    setSession(beginResearch(code, task))
    history.replaceState(null, "", location.pathname)
    exit()
  }
  return <div className="fixed inset-0 z-[300] overflow-y-auto bg-white p-6 text-[#292929]">
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="text-2xl font-semibold">Режим исследователя</h1>
      {!unlocked ? <form onSubmit={event => { event.preventDefault(); if (pin === "4827") setUnlocked(true); else setError("Неверный PIN") }} className="space-y-3">
        <input aria-label="PIN модератора" type="password" inputMode="numeric" value={pin} onChange={event => setPin(event.target.value)} className="w-full rounded-xl border p-3" placeholder="PIN" />
        <button className="rounded-full bg-[#ee7203] px-6 py-3 text-white">Открыть</button>
      </form> : <div className="space-y-4">
        <p>Текущая попытка: {session ? `${session.participant} · ${taskNames[session.task]} · ${session.completedAt ? "завершена" : "в работе"}` : "не начата"}</p>
        <input aria-label="Код участника" value={participant} onChange={event => setParticipant(event.target.value)} className="w-full rounded-xl border p-3" placeholder="P01" />
        {(() => {
          const nextTask = session ? researchTasks[researchTasks.indexOf(session.task) + 1] : researchTasks[0]
          return nextTask ? <button type="button" onClick={() => start(nextTask)} className="block w-full rounded-xl bg-[#ee7203] p-4 text-left text-white">{session ? "Следующее задание" : "Начать первое задание"}: {taskNames[nextTask]}</button> : <p>Все три задания пройдены.</p>
        })()}
        {!confirmFinish ? <button type="button" onClick={() => setConfirmFinish(true)} className="text-red-600">Завершить интервью с участником</button> : <div className="rounded-xl bg-red-50 p-4">
          <p>Завершить интервью с {participant || "участником"}? Данные текущей попытки на этом телефоне будут очищены.</p>
          <div className="mt-3 flex gap-4"><button type="button" onClick={() => { clearResearch(); reset(); setSession(null); setParticipant(""); setConfirmFinish(false); setError("") }} className="font-semibold text-red-600">Да, завершить</button><button type="button" onClick={() => setConfirmFinish(false)}>Отмена</button></div>
        </div>}
        <p className="text-sm text-gray-500">Открывайте эту служебную ссылку между заданиями. Таймер следующего задания запускается кнопкой выше.</p>
      </div>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </div>
  </div>
}
