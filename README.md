# DIWASS DEFENDER

Ein kleines satirisches Browser-Strategiespiel rund um den EU-DIWASS-Engpass: Mehrere spezialisierte Firmen teilen sich knappe API-Keys (1 Call gleichzeitig), DIWASS multipliziert Nachrichten an alle beteiligten Operatoren, Notifizierungen blähen sich mit jedem Movement auf, und die EU ändert regelmäßig das XSD-Schema.

## Features
- **Dual-Track-Queues:** Getrennte `↑ VERSAND`- (OUT) und `↓ DIWASS-POLL`-Spuren (IN) pro API-Key
- **DIWASS Fan-Out:** Dokumente multiplizieren sich automatisch anhand der beteiligten Operatoren
- **Notifizierungen & Movements:** Jedes Movement verlängert die Abfragezeit der Notifizierung – über das Action-Timeout hinaus führt das zu `504 RE-QUEUE`
- **Tag/Nacht-Zyklus:** Hohe Latenz & 5-Minuten-Hänger tagsüber, Batch-Turbo nachts
- **Schema-Wechsel:** 10s Vorankündigung, 5s Patch-Zeit
- **Levelbare Upgrades & Dokument-Skills:** Zentralsystem (inkl. Cross-Key Deduplication, Fast-Lane, Night-Batch, Circuit Breaker, Auto-Schema, Key-Control) & Skills für Annex VII, Movements und Notifizierungen
- **Firmen-Onboarding & API-Key-Splitting:** Neue Firmen gezielt auf Keys verteilen und überlastete Keys splitten
- **SLA pro Firma & bewusstes Verwerfen:** Dokumente per Rechtsklick oder `🚫 Drop` aus der Queue werfen (auf Kosten der Firmen-SLA)

## Lokal starten
Einfach `index.html` im Browser öffnen oder einen statischen Webserver starten:

```bash
python3 -m http.server 8765
```

> Hinweis: Inoffizielles Satire-Projekt ohne Verbindung zu offiziellen EU-Stellen.
