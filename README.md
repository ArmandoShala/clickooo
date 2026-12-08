# clickooo

Ein Klickspiel über die Buchhaltung, die angeblich nur Knöpfe drückt. Du drückst den Knopf, stellst Personal ein, kaufst Zubehör, hältst Fristen ein, gibst Spesen frei, deckst Betrug auf und beantwortest geduldig die Frage, was die Buchhaltung eigentlich macht.

**Spielen:** https://armandoshala.github.io/clickooo/

Alles ist auf Deutsch, mit Schweizer Schreibweise, und lehnt sich an Schweizer Recht an (OR, MWSTG, Swiss GAAP FER). Die Gesetzesbezüge sind fürs Spiel gedacht, nicht als Rechtsauskunft.

---

## Inhalt

- [Schwierigkeit](#schwierigkeit)
- [Der Knopf](#der-knopf)
- [Personal und Software](#personal-und-software)
- [Zubehör](#zubehör)
- [Fristen](#fristen)
- [Spesen](#spesen)
- [Posteingang](#posteingang)
- [Betrug](#betrug)
- [Minispiele](#minispiele)
- [Störungen](#störungen)
- [Zwischenfragen](#zwischenfragen)
- [Die 5-Rappen-Differenz](#die-5-rappen-differenz)
- [Kalender und Saisons](#kalender-und-saisons)
- [Abwesenheit](#abwesenheit)
- [Erfolge, Level und Rang](#erfolge-level-und-rang)
- [Spielstand](#spielstand)
- [Cheats](#cheats)
- [Technik](#technik)
- [Lizenz](#lizenz)

---

## Schwierigkeit

Beim ersten Start wählst du einen Rechnungslegungsstandard. Er lässt sich jederzeit über das farbige Band oben links wechseln. Der Spielstand bleibt, nur offene Spesen und Entscheide werden verworfen.

| | Buchhaltung nach OR | nach Swiss GAAP FER | nach CFO |
|---|---|---|---|
| Stufe | Einfach (grün) | Mittel (orange) | Schwer (rot) |
| Ertrag (alles Verdiente) | ×3 | ×1 | ×0.6 |
| Preisanstieg Personal pro Kauf | 15 % | 17 % | 19 % |
| Fällige Fristen | warten unbegrenzt | verfallen nach 75 % des Zyklus (mind. 45 s) | verfallen nach 40 % des Zyklus (mind. 20 s) |
| Verpasste Frist | – | Belohnung weg | Belohnung weg und 20 % davon als Busse |
| Kosten von Fehlentscheiden | ×0.5 | ×1 | ×1.5 |
| Abstand zwischen Störungen | ×2 (seltener) | ×1 | ×0.6 (häufiger) |
| Spesen | Freigeben / Ablehnen | Freigeben / Ablehnen | Freigeben / Kürzen / Ablehnen |
| Prämie für Zwischenfragen | 20 % vom Kontostand | 10 % | 5 % |
| Offline-Ertrag bei verlorenem Minispiel | 20 % | 10 % | 5 % |

Zusätzlicher Inhalt je Standard:

- **Swiss GAAP FER und CFO:** vier weitere Fristen (Geldflussrechnung, Rückstellungsspiegel, Eigenkapitalnachweis, Werthaltigkeitstest).
- **Nur CFO:** vier weitere Fristen (Flash-Report, «Kannst du kurz»-Auswertung, Rolling Forecast, Verwaltungsrats-Präsentation), 18 Spesenanträge mit Kleingedrucktem und 6 Entscheide, bei denen der CFO kreative Ideen hat. Spezielle Inhalte kommen dort häufiger als die normalen.

---

## Der Knopf

Jeder Druck auf **«Knopf drücken»** verbucht Geld. Der Wert pro Klick ist

> Grundwert × Zubehör-Faktoren × Ertrag des Standards × (3 während einer Differenz) + 1 % der Produktion pro Sekunde.

Er steht unter dem Kontostand, zusammen mit der Produktion pro Sekunde.

---

## Personal und Software

13 Stufen, von der KV-Lernenden im 1. Lehrjahr bis zur KI-Buchhaltung «KnopfGPT». Jede Einheit verbucht pro Sekunde einen festen Betrag, auch ohne dass du klickst.

- Der Preis steigt mit jedem Kauf um den Prozentsatz des Standards. Die Kachel zeigt die Preisentwicklung als kleine Kurve.
- Die nächste Stufe erscheint, sobald du die vorige besitzt oder insgesamt so viel verbucht hast, wie sie kostet.
- Die Produktion wird verstärkt durch Zubehör, durch **+5 % pro abgeschlossenem Geschäftsjahr** und durch die Saison.

---

## Zubehör

53 Artikel in neun Kategorien (Büro, Kreditoren, Debitoren, Spesen, Lohn, Abschluss, Steuern, Bank, Onlinehandel). Jeder lässt sich einmal kaufen und wirkt dauerhaft. Gekauftes bleibt im Regal, sichtbar markiert. Der Filter «Gekauft» zeigt nur das, was du schon hast.

Ein Artikel taucht auf, sobald du insgesamt einen Viertel seines Preises verbucht hast. Mögliche Wirkungen:

| Wirkung | Bedeutung |
|---|---|
| Klickwert | mehr pro Knopfdruck |
| Produktion | mehr pro Sekunde, für alles oder für eine bestimmte Stelle |
| einzelne Frist | höhere Belohnung für eine bestimmte Frist |
| Fristen kürzer | alle Zyklen werden kürzer |
| Spesen / Posteingang / Minispiele | höhere Belohnung |
| Fehler günstiger | Fehlentscheide kosten weniger |
| Störungen | weniger Klicks zum Beheben |
| Spesenanträge / Differenzen | kommen häufiger |

---

## Fristen

Wiederkehrende Arbeiten wie Lohnlauf, Zahlungslauf, MWST-Abrechnung oder Jahresabschluss. 25 gibt es in jedem Standard, dazu 8, die nur in bestimmten Standards vorkommen. Neue werden freigeschaltet, je mehr du insgesamt verbucht hast.

- **1 Spielmonat = 60 Sekunden.** Ein Lohnlauf ist also jede Minute fällig, eine MWST-Abrechnung alle drei Minuten, der Jahresabschluss alle zwölf.
- **Erledigen** bringt eine Belohnung von einigen Minuten Produktion, mindestens aber einen festen Betrag. Danach beginnt der Zyklus von vorn.
- **Fällige Fristen** laufen je nach Standard ab (siehe Tabelle oben). Der Balken zeigt dann die verbleibende Zeit und wird rot, wenn nur noch ein Drittel übrig ist.
- **Die Uhr steht still**, solange du nicht am Platz bist: Tab im Hintergrund, ein Fenster offen, eine Störung aktiv oder 60 Sekunden ohne Eingabe. Nach der Rückkehr bleiben mindestens 15 Sekunden. Beim Neuladen beginnen alle Fristen von vorn.
- Jeder **Jahresabschluss** zählt als abgeschlossenes Geschäftsjahr: +5 % Produktion.
- Der Filter «Nur fällige» blendet alles aus, was gerade nicht erledigt werden kann.

---

## Spesen

Ab CHF 150 Gesamtumsatz reichen Mitarbeitende alle 20 bis 40 Sekunden einen Spesenantrag ein, höchstens fünf warten gleichzeitig. Du entscheidest:

- **OR und Swiss GAAP FER:** Freigeben oder Ablehnen.
- **CFO:** Freigeben, Kürzen oder Ablehnen. Manche Anträge, die sonst klar sind, verlangen jetzt eine Kürzung (zum Beispiel 1. Klasse statt 2. Klasse oder falsch gerechnete Kilometer). Richtige Antworten bringen hier 50 % mehr.

Richtig entschieden bringt das ungefähr 12 Sekunden Produktion. Jede richtige Antwort in Folge erhöht die Belohnung um 10 %, bis höchstens +100 %. Falsch entschieden kostet ungefähr 30 Sekunden Produktion (mal den Fehlerfaktor des Standards) und setzt die Serie zurück. Die Meldung erklärt jeweils, warum.

---

## Posteingang

Ab CHF 600 Gesamtumsatz kommen alle 45 bis 90 Sekunden Entscheide in den Posteingang, höchstens drei gleichzeitig: E-Mails, Anrufe, Rechnungen und, nach CFO, Wünsche des Chefs. Jeder Entscheid hat zwei Knöpfe. Richtig bringt etwa 15 Sekunden Produktion, falsch kostet etwa 40 Sekunden (mal den Fehlerfaktor).

---

## Betrug

Betrug steckt in den Spesen, im Posteingang und in einem eigenen Minispiel:

- **Spesen:** geänderte Quittungen, doppelt eingereichte Belege, «Kundenessen» mit Kindermenüs, erfundene Kilometer und mehr. Dazwischen liegen Anträge, die verdächtig aussehen, aber sauber sind.
- **Posteingang:** CEO-Fraud, gefälschte IBAN-Änderungen, Registerschwindel, Geschenkkarten-Betrug, Phantom-Mitarbeitende auf der Lohnliste, doppelte Rechnungen und falsche Bankanrufe.
- **Minispiel «Betrugsradar»:** siehe [Minispiele](#minispiele).

Wer einen Betrug richtig erkennt, sieht «Betrug aufgedeckt». Wer ihn durchwinkt, sieht «Reingefallen». Beides zählt in der Statistik («Betrug aufgedeckt / reingefallen») und in eigenen Erfolgen.

---

## Minispiele

Neun Minispiele, jedes mit mehreren Runden und einem Zeitlimit pro Runde. Wer nicht rechtzeitig antwortet, hat die Runde verloren.

| Minispiel | Aufgabe | frei ab |
|---|---|---|
| Kontoabstimmung | die Zeile mit dem Zahlendreher finden | CHF 300 |
| Soll oder Haben? | die richtige Seite für eine Buchung wählen | CHF 1’500 |
| Drei-Weg-Abgleich | Bestellung, Lieferschein und Rechnung vergleichen | CHF 2’500 |
| Zahlungslauf-Kontrolle | die ungültige IBAN finden (echte Prüfziffer) | CHF 4’000 |
| MWST im Kopf | Brutto aus Netto rechnen | CHF 6’000 |
| Belege kontieren | das richtige Konto im Kontenrahmen KMU wählen | CHF 12’000 |
| Betrugsradar | entscheiden, ob ein Fall sauber oder Betrug ist | CHF 20’000 |
| Lohnabzüge | AHV/IV/EO- und ALV-Abzug berechnen | CHF 30’000 |
| Paragrafenreiter | Fragen zu OR, MWSTG und Co. | CHF 80’000 |

- Belohnung: einige Minuten Produktion (mindestens ein fester Betrag), anteilig nach richtigen Antworten.
- Danach ist das Minispiel drei Minuten gesperrt.
- Ein Spiel lässt sich jederzeit abbrechen, ausser es geht um den Ertrag aus der [Abwesenheit](#abwesenheit).

---

## Störungen

Ab CHF 3’000 Gesamtumsatz kommt alle 2 bis 4 Minuten (mal den Faktor des Standards) eine Störung: Papierstau, Excel reagiert nicht, der Chef erzählt vom Wochenende und anderes.

- Während einer Störung steht **alles** still: keine Produktion, kein Knopf, keine Fristen. Die Seite wird grau und lässt sich nicht bedienen.
- Behoben wird sie, indem man den Knopf der Störung mehrmals drückt (4 bis 12 Mal, mit Zubehör weniger).
- Störungen kommen nur, wenn du am Platz bist und kein Fenster offen ist. Während der Abwesenheit gibt es keine, und eine offene Störung ist nach mehr als einer Minute Abwesenheit weg.

---

## Zwischenfragen

Ab CHF 500 Gesamtumsatz steht alle 4 bis 8 Minuten jemand am Pult und fragt, was die Buchhaltung eigentlich macht. Es gibt 30 solcher Fragen, jede mit zwei Antworten. Beide sind richtig. Wer antwortet, bekommt eine **Geduldsprämie** in Prozent des aktuellen Kontostands (20 %, 10 % oder 5 % je nach Standard). Zwischenfragen kommen nur, wenn du am Platz bist und nichts anderes offen ist.

---

## Die 5-Rappen-Differenz

Alle 1.5 bis 3 Minuten erscheint irgendwo auf der Seite ein Knopf **«5 Rp. Differenz»**, für 12 Sekunden. Wer ihn findet und anklickt, bekommt **30 Sekunden lang alles ×3**. Ein Zubehör lässt Differenzen häufiger auftauchen.

---

## Kalender und Saisons

Ein Spielmonat dauert eine Minute. Oben steht der aktuelle Monat und das Spieljahr. Einige Monate wirken auf die Produktion:

| Monat | Saison | Produktion |
|---|---|---|
| Januar | Retourenwelle | −20 % |
| Juli | Sommerferien | −10 % |
| November | Black-Friday-Wochen | +50 % |
| Dezember | Weihnachtsgeschäft | +30 % |

---

## Abwesenheit

Wer länger als eine Minute weg war, kommt zu einem Ertrag zurück: das Team hat ohne dich weitergearbeitet, höchstens **8 Stunden** lang (Arbeitsgesetz). Verbucht ist dieser Ertrag aber noch nicht.

- Nach der Rückkehr startet ein **zufälliges Minispiel**. Mit mindestens zwei Dritteln richtiger Antworten gehört der ganze Betrag dir.
- Sonst bleibt nur der Anteil des Standards (20 %, 10 % oder 5 %). Der Rest geht als «ungeklärte Differenz» verloren.
- Dieses Minispiel lässt sich nicht abbrechen.

---

## Erfolge, Level und Rang

- **54 Erfolge** für Klicks, Personal, Zubehör, Fristen, Spesen, Betrug, Minispiele, Zwischenfragen, Umsatzschwellen, die Standards und ein paar Kuriositäten (etwa Freitag ab 16:55 Uhr oder nachts den Knopf drücken). Neue Erfolge werden mit Banner und Konfetti gefeiert und leuchten kurz oben in der Liste.
- **Level:** 1 plus ein Level pro drei Erfolge.
- **Rang** nach Gesamtumsatz, von «Praktikantin Knopfdruck» bis «Ehrenpräsidentin der Knopfdruck-Kammer».

---

## Spielstand

- Der Spielstand liegt im Browser (`localStorage`) und wird alle fünf Sekunden sowie beim Verlassen gespeichert.
- **Exportieren** in der Fusszeile zeigt den Spielstand als Text zum Kopieren, **Importieren** liest ihn wieder ein.
- **Zurücksetzen** löscht alles nach einer Rückfrage.

---

## Cheats

Die Suchleiste oben sucht nichts. Wer dort Enter drückt, wird daran erinnert, dass man hier ist, um Knöpfe zu drücken. Zwei Wörter wirken aber sofort beim Tippen:

| Eingabe | Wirkung |
|---|---|
| `differenz` | lässt sofort eine 5-Rappen-Differenz erscheinen |
| `devmode` | schaltet den Entwicklermodus ein und aus |

Der **Entwicklermodus** öffnet ein Panel mit diesen Knöpfen:

| Knopf | Wirkung |
|---|---|
| + CHF 1’000 | bucht CHF 1’000 |
| + CHF 1 Mio. | bucht CHF 1 Mio. |
| Geld ×10 | verzehnfacht den Kontostand |
| Alles freischalten | setzt den Gesamtumsatz auf CHF 10 Bio., damit alles sichtbar ist |
| Fristen & Minispiele bereit | macht alle Fristen und Minispiele sofort verfügbar |
| Fristen laufen gleich ab | fällige Fristen verfallen in 5 Sekunden |
| Spesenantrag | legt einen Spesenantrag in die Warteschlange |
| Entscheid | legt einen Entscheid in den Posteingang |
| Störung | löst eine Störung aus |
| Zwischenfrage | stellt eine Zwischenfrage |
| 5-Rappen-Differenz | lässt eine Differenz erscheinen |
| +1 Geschäftsjahr | zählt ein Geschäftsjahr dazu (+5 % Produktion) |
| Nächster Monat | springt einen Spielmonat weiter |
| Ausschalten | schliesst das Panel |

Der Entwicklermodus wird im Spielstand gespeichert und bleibt nach dem Neuladen eingeschaltet.

---

## Technik

Eine statische Seite ohne Build und ohne Abhängigkeiten:

| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst der Seite |
| `style.css` | Aussehen; unter 1600 px eine lange Seite, ab 1600 px ein Dashboard ohne Scrollen, ab 2200 px alle Spalten nebeneinander |
| `data.js` | alle Inhalte: Standards, Personal, Zubehör, Fristen, Spesen, Entscheide, Minispiel-Daten, Fragen, News, Erfolge |
| `game.js` | Spiellogik |

Jeder Push auf `main` veröffentlicht die vier Dateien über GitHub Actions auf GitHub Pages.

---

## Lizenz

Niemand darf dieses Projekt verwenden. Siehe [LICENSE](LICENSE).
