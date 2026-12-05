import { UserContext, type AppointmentChanges } from '@/services/UserContext'
import { formatReadableDateTime } from '@/utils/date'

/**
 * Tool-Calls des Chatbots (als Text-Aktionszeilen, nicht als native Function-Calls der API).
 * Das Wort "Tool" wird im Prompt bewusst vermieden: gpt-oss versucht sonst echte Function-Calls,
 * die Groq ohne registrierte Tools mit "Tool choice is none, but model called a tool" ablehnt.
 *
 * Syntax (eine Anweisung pro Zeile in der KI-Antwort):
 *   [[AKTION:CREATE|title=Mathe lernen|start=2026-10-09T14:00|end=2026-10-09T15:00|location=Bibliothek]]
 *   [[AKTION:UPDATE|id=12|start=2026-10-09T16:00|end=2026-10-09T17:00]]
 *   [[AKTION:DELETE|id=12]]
 *
 * Die Befehle ändern den UserContext, danach wird UserContext.save() aufgerufen.
 *
 * Gespeichert wird die Antwort MIT Aktionszeilen und Statuszeilen (✅ ...):
 * - forDisplay() blendet die Aktionszeilen für die Anzeige aus
 * - forHistory() entfernt die Statuszeilen, bevor der Verlauf an die KI geht. Sonst ahmt das
 *   Modell die ✅-Zeilen nach, statt Aktionszeilen zu schreiben - und es wird nichts gespeichert.
 */
const TOOL_PATTERN = /\[\[AKTION:([A-Za-z_]+)((?:\|[^|\]]*)*)\]\]/g
// Statuszeilen erzeugt nur die App (siehe apply/execute)
const STATUS_LINE_PATTERN = /^[ \t]*(✅|🗑️|⚠️|❌).*$/gmu
const DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/
const DEFAULT_DURATION_MS = 60 * 60 * 1000

type ToolCall = {
  name: string
  args: Record<string, string>
}

export const TOOL_INSTRUCTIONS = `Du bist der Terminassistent der App PlanPal und antwortest auf Deutsch.
Du kennst die Daten und Termine des Benutzers (der aktuelle Stand steht direkt vor der letzten
Nachricht des Benutzers) und kannst Termine anlegen, ändern und löschen.
Schreibe dafür Aktionszeilen als normalen Text in deine Antwort, jeweils in eine eigene Zeile.
Rufe niemals Funktionen auf, schreibe die Aktionszeilen einfach in den Text:

[[AKTION:CREATE|title=<Titel>|start=<YYYY-MM-DDTHH:mm>|end=<YYYY-MM-DDTHH:mm>|location=<Ort, optional>]]
[[AKTION:UPDATE|id=<Termin-ID>|title=<optional>|start=<optional>|end=<optional>|location=<optional>]]
[[AKTION:DELETE|id=<Termin-ID>]]

Regeln:
- Verwende Aktionszeilen nur, wenn der Benutzer eine Änderung wünscht.
- Verschieben, Umbenennen oder sonstiges Ändern eines vorhandenen Termins ist IMMER ein UPDATE mit
  der id dieses Termins, niemals ein CREATE. Das gilt auch für Termine, die du gerade selbst angelegt
  hast (sie stehen mit ihrer id in der Terminliste).
- CREATE nur verwenden, wenn der Benutzer ausdrücklich einen zusätzlichen, neuen Termin möchte.
- Bei UPDATE nur die Felder angeben, die sich ändern. Wird nur der Start verschoben, bleibt die Dauer
  gleich. Verwende nur IDs aus der aktuellen Terminliste.
- Zeiten immer im Format YYYY-MM-DDTHH:mm in lokaler Zeit. Das Ende muss nach dem Start liegen.
- Werte dürfen die Zeichen | und ] nicht enthalten.
- Wenn unklar ist, welcher Termin gemeint ist, frage nach statt zu raten.
- Eine Änderung passiert NUR durch eine Aktionszeile. Schreibe niemals selbst Bestätigungen wie
  "✅ Termin angelegt" - die App bestätigt automatisch, sobald sie eine Aktionszeile ausgeführt hat.
- Die Aktionszeilen sind für den Benutzer unsichtbar. Beschreibe deshalb zusätzlich kurz in Worten,
  was du änderst.
- Für relative Angaben wie "morgen" oder "nächsten Samstag" nimm das Datum aus dem Kalender im
  aktuellen Stand, rechne es nicht selbst aus. "Nächsten Samstag" ist der erste Samstag nach heute
  in diesem Kalender. Prüfe vor dem Antworten, dass der Wochentag zum Datum passt.`

export class ChatTools {
  private constructor() {}

  // System-Prompt mit der Beschreibung der Aktionszeilen (steht am Anfang des Chats)
  static buildSystemPrompt(): string {
    return TOOL_INSTRUCTIONS
  }

  // aktueller Stand aus dem UserContext (wird direkt vor die letzte User-Nachricht gestellt,
  // damit das Modell ihn höher gewichtet als ältere Nachrichten im Verlauf)
  static buildContextPrompt(): string {
    return `Aktueller Stand (gilt vor allen Angaben im Chatverlauf):\n${UserContext.toPromptContext()}`
  }

  /**
   * gpt-oss schickt die Aktion manchmal als nativen Function-Call, z. B.
   *   {"name": "update", "arguments": {"id": "41", "start": "2026-10-09T19:00"}}
   * Groq lehnt das ab, liefert den Aufruf aber in "failed_generation" mit.
   * Hier wird er in Aktionszeilen umgewandelt. Gibt null zurück, wenn das nicht möglich ist.
   */
  static fromNativeCall(failedGeneration: string): string | null {
    try {
      const parsed: unknown = JSON.parse(failedGeneration)
      const calls = Array.isArray(parsed) ? parsed : [parsed]
      const lines = calls.map((call: { name?: unknown; arguments?: unknown }) => {
        // "functions.update" / "AKTION:UPDATE" -> "UPDATE"
        const name = String(call.name ?? '')
          .split(/[.:]/)
          .pop()
          ?.toUpperCase()
        if (!name || !['CREATE', 'UPDATE', 'DELETE'].includes(name)) return null

        const rawArgs =
          typeof call.arguments === 'string' ? JSON.parse(call.arguments) : call.arguments
        const args = Object.entries((rawArgs ?? {}) as Record<string, unknown>)
          .map(([key, value]) => `|${key}=${String(value).replace(/[|\]]/g, ' ')}`)
          .join('')
        return `[[AKTION:${name}${args}]]`
      })
      return lines.every((line) => line !== null) ? lines.join('\n') : null
    } catch {
      return null
    }
  }

  static parse(answer: string): ToolCall[] {
    return [...answer.matchAll(TOOL_PATTERN)].map((match) => ({
      name: (match[1] ?? '').toUpperCase(),
      args: parseArgs(match[2] ?? ''),
    }))
  }

  // Text für die Anzeige im Chat: ohne Aktionszeilen
  static forDisplay(text: string): string {
    return tidy(text.replace(TOOL_PATTERN, ''))
  }

  // Text für den Verlauf, der an die KI geht: ohne Statuszeilen
  static forHistory(text: string): string {
    return tidy(text.replace(STATUS_LINE_PATTERN, ''))
  }

  /**
   * Führt alle Aktionszeilen der Antwort aus, speichert die Änderungen in der DB und gibt
   * die Antwort (inkl. Aktionszeilen) mit angehängter Zusammenfassung (Statuszeilen) zurück.
   */
  static async execute(answer: string): Promise<string> {
    // Statuszeilen vom Modell selbst sind erfunden -> entfernen
    const answerText = ChatTools.forHistory(answer)
    const hasFakeStatus = answerText !== tidy(answer)
    const calls = ChatTools.parse(answerText)

    if (calls.length === 0) {
      return hasFakeStatus
        ? `${answerText}\n\n⚠️ Es wurde nichts gespeichert. Bitte formuliere deinen Wunsch noch einmal.`
        : answerText
    }

    const results = calls.map((call) => ChatTools.apply(call))

    let saveErrors: string[] = []
    let createdIds: Record<number, number> = {}
    if (UserContext.hasPendingChanges) {
      try {
        const saveResult = await UserContext.save()
        saveErrors = saveResult.errors
        createdIds = saveResult.createdIds
      } catch (error) {
        saveErrors = [error instanceof Error ? error.message : 'Unbekannter Fehler']
      }
    }

    // vorläufige IDs neuer Termine (#-1, #-2, ...) durch die echten Datenbank-IDs ersetzen,
    // damit die ID im Chatverlauf steht und das Modell den Termin später wiederfindet
    const resultLines = results.map((line) =>
      line.replace(/#(-\d+)/g, (match, tempId: string) => {
        const realId = createdIds[Number(tempId)]
        return realId !== undefined ? `#${realId}` : match
      }),
    )

    const summary =
      saveErrors.length > 0
        ? [
            ...resultLines,
            `❌ Speichern fehlgeschlagen, die Termine wurden neu geladen: ${saveErrors.join(' ')}`,
          ]
        : resultLines

    return [answerText, summary.join('\n')].filter(Boolean).join('\n\n')
  }

  // ändert den UserContext (noch ohne Speichern), gibt eine Statuszeile zurück
  private static apply(call: ToolCall): string {
    try {
      switch (call.name) {
        case 'CREATE': {
          const title = call.args.title?.trim()
          if (!title) throw new Error('Titel fehlt.')
          const start = parseDateTime(call.args.start, 'start')
          if (!start) throw new Error('Start fehlt.')
          const end =
            parseDateTime(call.args.end, 'end') ?? new Date(start.getTime() + DEFAULT_DURATION_MS)
          if (end.getTime() <= start.getTime()) {
            throw new Error('Das Ende muss nach dem Start liegen.')
          }

          const created = UserContext.stageCreate({
            title,
            start,
            end,
            location: call.args.location?.trim(),
          })
          return `✅ Termin #${created.Id} „${created.Subject}" angelegt (${describeTime(created.StartTime, created.EndTime)}).`
        }

        case 'UPDATE': {
          const id = parseId(call.args.id)
          const existing = UserContext.findAppointment(id)
          const start = parseDateTime(call.args.start, 'start')
          let end = parseDateTime(call.args.end, 'end')
          // nur Start verschoben -> Dauer beibehalten
          if (start && !end && existing) {
            end = new Date(
              start.getTime() + (existing.EndTime.getTime() - existing.StartTime.getTime()),
            )
          }
          const changes: AppointmentChanges = {
            title: call.args.title?.trim() || undefined,
            start,
            end,
            location: call.args.location?.trim(),
          }
          const updated = UserContext.stageUpdate(id, changes)
          return `✅ Termin #${updated.Id} „${updated.Subject}" geändert (${describeTime(updated.StartTime, updated.EndTime)}).`
        }

        case 'DELETE': {
          const deleted = UserContext.stageDelete(parseId(call.args.id))
          return `🗑️ Termin #${deleted.Id} „${deleted.Subject}" gelöscht.`
        }

        default:
          throw new Error(`Unbekannter Befehl ${call.name}.`)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unbekannter Fehler'
      return `⚠️ ${call.name} nicht ausgeführt: ${message}`
    }
  }
}

function parseArgs(rawArgs: string): Record<string, string> {
  const args: Record<string, string> = {}
  for (const part of rawArgs.split('|')) {
    const separatorIndex = part.indexOf('=')
    if (separatorIndex <= 0) continue
    const key = part.slice(0, separatorIndex).trim().toLowerCase()
    args[key] = part.slice(separatorIndex + 1).trim()
  }
  return args
}

function parseId(value: string | undefined): number {
  const id = Number(value)
  if (!Number.isInteger(id)) {
    throw new Error('Ungültige oder fehlende Termin-ID.')
  }
  return id
}

function parseDateTime(value: string | undefined, field: string): Date | undefined {
  if (!value) return undefined
  if (!DATE_TIME_PATTERN.test(value)) {
    throw new Error(`Ungültiges Datum bei ${field}: ${value}`)
  }
  // ohne Zeitzone -> wird als lokale Zeit interpretiert
  const date = new Date(value.replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Ungültiges Datum bei ${field}: ${value}`)
  }
  return date
}

// überzählige Leerzeilen entfernen
function tidy(text: string): string {
  return text.replace(/\n{3,}/g, '\n\n').trim()
}

function describeTime(start: Date, end: Date): string {
  return `${formatReadableDateTime(start)} bis ${formatReadableDateTime(end)}`
}
