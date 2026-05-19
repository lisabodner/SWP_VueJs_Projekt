# Feathres für unser Vue-project

## Feature 1 - Setp, Initializierung

    - bootstrap css und js installieren
    - ordner components und views in src erzeugen
    - kurze Erklärung der wichtigsten Dateien/Ordner

## Feature 2 - 14.04.2026 - Layout erzeugen

    - Navigation soll oben sein (mit den Links), 2 spaltiges Layout (Inhalt, Sidebar), Footer
    - wie gewünscht stylen


## Feture 3 - 21.04.2026 - Verbesserungen
    - Über Uns und Imperssum in den Footer verschieben
    - Kontakt View hinzufügen (Link in Footer)

    - Teile des Codes erklären


## Feature 4 - 21.04.2026 - Regristrierung
    - Regristrieungsformular (ohne bootstrap) erzeugen
     --> dient der Reklärung zu Formularen
    - stylen mit bootstrap
    - Erklärung zu form, ..
    - TS-Klasse für User
    - Validierungsklasse
    - User und Validierungsklasse in der RegristrationView
      verwenden
    - APIService-Klase erzeugen + post-Methode (generische      Methode + Erklärung) async und Exceptionhandling verwenden
    - Ornder dto erzeugen, darin UserRequest und userresponse erstellen
    - APIService in RegistrieungsView.vue verwenden
    - Backend erzeugen lassen (siehe Feautre 5)

## Feautre 5 - 28.04.2026 - Backend - Struktur erzeugen lassen

    - erzeuge eine Visual Studio Projektmappe parallel zum
        Vue-Projektordner (VuebeBasics) - Name: backend
    - Füge diese Projektmappe ein ASP.NET Core WebAPI-Projekt 
        hinzu
    - füge dieser Projektmappe eine Klassenbibliothek (Name: Models)
    - füge dieser Projektmappe eine Klassenbibliothek (Name: ORM) hinzu
    - Füge einen Projektverweis (Models) den Projekten Api und ORM hinzu
    - füge einen Projektverweis (ORM) dem Projekt Api hinzu
    - füge die NuGet-Pakete EF-Core, EF-Core Tools und Pomelo (Mysql) dem 
        ORM-Projekt hinzu
    - füge das NuGet-Paket Swagger dem Api-Projekt hinzu
    - konfiguriere das Api-Projekt so, dass der Browser automatisch mit Swagger 
        startet
    - erzeuge im ORM-Projekt eine DbManager-Klasse (abgeleitet von DbContext), 
        erzeuge eine Verbindungszeichenkette für MySql (user = root, password = FabiKli10)
    - erzeuge die User Klasse (in Models) mit den Properites (Id (int), 
        Username, Birthdate (Datetime), Password, Gender (enum - male, female, other), EMail)


## Feautre 6 - 28.04.2026 - WEBApi erweitern

     - Backend-Projektmappe überprüfen
     - Vue-App direkt in Chrome starten (Chrome soll ebenfalls  automat. starten, wenn npm run dev aufgerufen wird)
     - Vue.js-App debuggen (Vue.ks devtools installieren, Extension anpassen)
        z.B. unsere onSubmit-Method, Validierungsmethoden, APIervice-Methode testen

    - APIService: get, getAll, delete, update programmieren