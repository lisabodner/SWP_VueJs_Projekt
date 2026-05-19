# Projekt Dokumentation: Terminplaner

Diese Dokumentation beschreibt die schrittweise Implementierung des Terminplaner-Projekts. Sie ist so strukturiert, dass ein KI-Agent die aktuelle .NET MAUI / C# App als moderne **Vue.js** Web-App (oder PWA) nachbauen kann.

## Technische Grundlagen & Extra Daten

- **Frontend-Framework**: Vue.js (Empfohlen: Vue 3 mit Composition API und Vite).
- **Backend / API**: C# .NET WebAPI. Die WebAPI läuft per Default (lokal) auf `https://localhost:7250`. Im Emulator-Kontext von Android wird stattdessen `https://10.0.2.2:7250` angesprochen. Für Vue.js (in der Regel im Browser laufend) solltest du `https://localhost:7250` als Base-URL nutzen.
- **State Management**: Pinia (Vue) oder ein globales reaktives Objekt. Dies entspricht der statischen Datenklasse `AppData.cs` in MAUI, welche den aktuell eingeloggten User (User ID, Name, Klasse, School etc.) über die gesamte App-Laufzeit vorhält.
- **UI-Komponenten**: Syncfusion Vue-Komponenten (`@syncfusion/ej2-vue-schedule`). Für die Nutzung wird ein Syncfusion Community Key (wird in einer zentralen Konfigurationsdatei registriert) benötigt. In MAUI wird `SfScheduler` genutzt, in Vue dann `ej2-vue-schedule`.
- **Karten-Integration**: Vue-Leaflet (Leaflet.js) oder Google Maps API für Vue, als Web-Pendant zum `Map`-Control mit `AppointmentMapBehavior`.
- **KI-Integration**: Über apifree.ai (OpenAI GPT-4o-mini Interface) eingebundener Chatbot. URL: `https://api.apifree.ai/v1/chat/completions`. Die API erfordert einen API-Key (`sk-pQ2W9JJhXpykDhtF1kDA3ax30PM2N`) im Bearer-Token.

---

## Feature 1: Register (Registrierung)

**Ziel**: Ein neuer Benutzer kann einen Account erstellen.

- **API-Endpoint**: POST `https://localhost:7250/api/users`
- **UI-Elemente**: Formular mit Eingabefeldern (Name, Email, Passwort, School, Class).
- **Logik**:
  - Validierung der Eingaben (z.B. Name mind. 3 Zeichen).
  - POST-Request des in JSON serialisierten `User` Objekts:
    ```json
    {
      "userId": 0,
      "name": "...",
      "email": "...",
      "password": "...",
      "school": "...",
      "class": "...",
      "appointments": []
    }
    ```
  - Bei HTTP `201 Created`: Benutzer im Store speichern (UserId, Name, School, Class) und Weiterleitung zur Hauptseite.

## Feature 2: Login

**Ziel**: Ein bestehender Benutzer kann sich einloggen und sein Session-State wird gespeichert.

- **API-Endpoint**: GET `https://localhost:7250/api/users/email/{email}`
- **UI-Elemente**: Formular mit E-Mail und Passwort; Login-Button.
- **Logik**:
  - GET-Request an die API, um den User für die angegebene E-Mail abzurufen.
  - Das aus der Datenbank gelieferte gehashte Passwort wird mit der Benutzereingabe verglichen.
  - _Hinweis:_ Die aktuelle MAUI-Architektur führt Passwortprüfungen clientseitig durch – bei der Migration ggf. auf ein Standard-Login mit POST (`/api/users/login`) und JWT-Token umstellen.
  - Speicherung von User-ID und Meta-Daten im Globalen Store (Pinia) und danach Routing zum Kalender.

## Feature 3: Kalender anzeigen (Daten via WebAPI)

**Ziel**: Anzeige eines interaktiven Kalenders, der Termine und den Stundenplan lädt.

- **API-Endpoints**:
  - GET `https://localhost:7250/api/timetable/{Class}`
  - GET `https://localhost:7250/api/appointments/{UserId}`
- **Komponente**: Syncfusion Vue Schedule (`ej2-vue-schedule`). Mapping der Events auf Typen mit ID, Startzeit, Endzeit, Titel (Subject) und Farben / Recurrence-Regeln.
- **Logik**:
  - Stundenplan-Daten (`Lesson`) werden geladen. Diese haben feste wiederkehrende Regeln (z.B. `FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;COUNT=20`). Sie werden farblich gebunden, z.B. Hintergrund `#8B5A5A`.
  - Termin-Daten (`Appointment`) des Users laden. Diese erhalten eine andere Farbe (z.B. `#C2185B`).
  - Beide Arrays/Listen vereinen und dem DataSource des Syncfusion Schedulers übergeben.

## Feature 4: Kalenderdaten ändern (Drag & Drop, PATCH in der DB)

**Ziel**: Eigene Termine können durch Drag & Drop direkt im Kalender verschoben werden.

- **API-Endpoint**: PATCH `https://localhost:7250/api/appointments/{UserId}/{AppointmentId}`
- **UI-Ereignisse**: Nutzen der Scheduling-Events von Syncfusion (z.B. `dragStop` oder `actionComplete`).
- **Logik**:
  - Identifizieren, dass ein `Appointment` (und keine `Lesson`) verschoben wurde.
  - Erstellen eines Updates-Objekts (`AppUpdateDTO`):
    ```json
    {
      "id": 1,
      "startTime": "2026-01-20T10:00:00Z",
      "endTime": "2026-01-20T11:00:00Z",
      "userId": 10
    }
    ```
  - PATCH Request senden. Bei Fehler den Kalender neu laden.

## Feature 5: Termine über Klick auf Kalender hinzufügen

**Ziel**: Klicken auf ein freies Feld im Kalender oder auf ein "+"-Icon öffnet ein Modal (oder separates Formular) für neue Termine.

- **API-Endpoint**: POST `https://localhost:7250/api/appointments/{UserId}`
- **UI-Elemente**: Modal-Dialog mit Description, StartDate, StartTime, EndDate, EndTime, LocationName, Latitude und Longitude.
- **Logik**:
  - POST Request mit den gesammelten Termindaten (z.B. Datum und Uhrzeit zusammensetzen in komplette DateTimes). Das JSON an die API entspricht einem Serialisierten `Appointment` Modell.
  - Nach erfolgreichem Request (`200 OK`) die Termindaten aus der API neu laden und das Formular verstecken/leeren.

## Feature 6: Termine in Listendarstellung anzeigen

**Ziel**: Eine alternative Listenansicht aller kommenden Termine.

- **API-Endpoint**: GET `https://localhost:7250/api/appointments/{UserId}` (oder Daten aus Store wiederverwenden)
- **UI-Elemente**: Eine Listenansicht (`v-for`), die Termine vertikal rendert und via Karten-Design (`v-card` oder Tailwind-Boxen) ähnlich wie in `AppointmentPage.xaml` darstellt.
- **Logik**:
  - Diese Ansicht teilt sich die Daten am besten mit dem Kalender über den Global Store, so muss nicht nochmal das Backend angefragt werden.
  - Bietet Buttons oder Listen-Events für Interaktionen (wie den KI-Chat oder die Map zu öffnen).

## Feature 7: Chatbot (ChatGPT) Kontext durch Klick auf Termin

**Ziel**: Klickt man auf einen Termin (im Kalender oder der Liste), gelangt man in einen KI-Chat zu diesem speziellen Event.

- **Externe API**: `https://api.apifree.ai/v1/chat/completions` (OpenAI Modell `openai/gpt-4o-mini`)
- **HTTP-Methode**: POST mit Bearer Token.
- **Request Format (JSON)**:
  ```json
  {
    "MaxTokens": 4096,
    "Messages": [
      {
        "Content": "Erzähl mir was zu dem Termin...",
        "Role": "user"
      }
    ],
    "Model": "openai/gpt-4o-mini",
    "Stream": false,
    "Temperature": 1,
    "TopP": 1
  }
  ```
- **Logik**:
  - Der angeklickte Termin wird der Chat-Ansicht als Kontext mitgegeben (im Vue Router als Prop oder via State).
  - Nachrichten-Verlauf wird lokal in einer Liste vorgehalten und gerendert.
  - Der Benutzer stellt Fragen, und die Antwort der KI wird aus dem Response JSON (`choices[0].message.content`) ausgelesen und angezeigt.

## Feature 8: Map Erweiterung in Terminliste und Chat-Ansicht

**Ziel**: Geografische Marker der Termine (Location) auf einer Karte veranschaulichen.

- **Komponente**: Vue-Leaflet (`<l-map>`, `<l-marker>`) oder Google Maps Vue Components.
- **Logik**:
  - Hat ein Termin `Latitude` und `Longitude` (Werte in der DB z.B. ungleich null oder leeren Strings), wird auf der Detail- oder Chat-Seite eine kleine Map eingeblendet.
  - Der Center-Point der Map richtet sich nach den Koordinaten des Termins (in MAUI ist z.B. als Standard Default-Map-Center `Lat 47.2082, Lng 11.3738` hinterlegt).

---

### Anweisungen für den Vue.js KI-Agenten

- **Reihenfolge**: Setze Feature 1 bis 8 nacheinander um.
- **API Calls**: Implementiere HTTP Requests am besten mit `axios` oder nativem `fetch`. Basis-URL in den Environment Variables (`.env` mit `VITE_API_BASE_URL=https://localhost:7250`).
- **Store**: Nutze Pinia für `user_id`, `class` und `appointments`.
- **CORS**: Das C# WebAPI-Projekt (in `Program.cs`) erlaubt möglicherweise keine Cross-Origin Anfragen von Localhost:5173 (Vue Default-Port). Konfiguriere CORS in ASP.NET ggf., um dies zuzulassen.
