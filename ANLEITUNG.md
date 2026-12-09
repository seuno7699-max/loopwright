# Warteliste einrichten (einmalig, ca. 5 Minuten)

Die Anmeldungen landen in einer Google-Tabelle in deinem Google-Konto. Bei jeder neuen Anmeldung bekommst du außerdem eine E-Mail.

1. Öffne https://sheets.new und nenne die Tabelle **Loopwright Waitlist**.
2. Klicke oben im Menü auf **Erweiterungen → Apps Script**.
3. Lösche dort alles im Editor und füge den gesamten Inhalt von `google-apps-script/Code.gs` ein.
4. Klicke auf das **Speichern**-Symbol (Diskette).
5. Klicke oben rechts auf **Bereitstellen → Neue Bereitstellung**.
6. Klicke beim Zahnrad neben „Typ auswählen“ auf **Web-App** und stelle ein:
   - **Ausführen als:** Ich
   - **Zugriff:** Jeder
7. Klicke auf **Bereitstellen**. Google fragt nach Berechtigungen:
   **Zugriff autorisieren** → dein Konto wählen → bei „Google hat diese App nicht überprüft“ auf **Erweitert** → **Zu … wechseln (unsicher)** → **Zulassen**.
   (Das ist normal: Es ist dein eigenes Skript in deinem eigenen Konto.)
8. Kopiere die **Web-App-URL**. Sie endet auf `/exec`.
9. Schick diese URL an Claude. Claude trägt sie in die Seite ein, und die Warteliste ist live.

## Später etwas ändern

- Keine E-Mail pro Anmeldung mehr: in `Code.gs` `EMAIL_ME = false` setzen, speichern, dann **Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version: Neue Version → Bereitstellen**. Die URL bleibt gleich.
- Alle Anmeldungen siehst du jederzeit in der Tabelle im Blatt **Waitlist**.
