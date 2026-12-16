WITH mit_diff AS ( -- Beginnt eine benannte Zwischenergebnismenge.
  SELECT -- Beginnt die Abfrage der gewünschten Spalten.
    CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
    ROUND((julianday(zeitstempel) - julianday(LAG(zeitstempel) OVER ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        PARTITION BY CAST(json_extract(parameter, '$[0]') AS INTEGER) -- Teilt die Fensterberechnung in Schwimmergruppen.
        ORDER BY zeitstempel))) * 86400, 1) AS diff_in_sek -- Sortiert die Ergebnisse nach der angegebenen Spalte.
  FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
  WHERE kommando = "ADD" -- Filtert Datensätze anhand der angegebenen Bedingung.
) -- Schließt den aktuellen Unterausdruck.
SELECT -- Beginnt die Abfrage der gewünschten Spalten.
  s.nummer AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
  s.vorname, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  s.nachname, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  s.istKind, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  s.gruppe, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  COUNT(*) AS anzahl_intervall, -- Benennt das berechnete Ergebnis für die Ausgabe.
  ROUND(AVG(diff_in_sek), 1) AS avg_diff_sek -- Benennt das berechnete Ergebnis für die Ausgabe.
FROM mit_diff d -- Gibt die Quelle der abgefragten Datensätze an.
JOIN schwimmer s ON s.nummer = d.schwimmerID -- Verknüpft die Datensätze mit der zweiten Tabelle.
WHERE diff_in_sek BETWEEN 60 AND 400 -- Filtert Datensätze anhand der angegebenen Bedingung.
GROUP BY s.nummer, s.vorname, s.nachname, s.istKind, s.gruppe -- Fasst Datensätze nach den angegebenen Spalten zusammen.
ORDER BY s.nummer; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
