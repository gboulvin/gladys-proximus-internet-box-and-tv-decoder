# Proximus

Überwachen Sie Ihre Proximus Internet Box und Ihren TV-Decoder (Belgien) mit Gladys.

## Was die Integration tut

Sie prüft in Ihrem Heimnetz, ob die **Internet Box** und der **TV-Decoder** antworten. Nichts verlässt Ihr Zuhause: kein Konto, keine Cloud. Zu jedem Gerät wird eine TCP-Verbindung geöffnet und die Antwortzeit gemessen. Proximus bietet keine öffentliche API für diese Geräte; die Fernsteuerung des Decoders (Sender, Lautstärke) wird **nicht** unterstützt.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Proximus** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

- **Adresse / Port der Internet Box**: standardmäßig `192.168.1.1` und `80`.
- **Adresse / Port des TV-Decoders**: die IP des Decoders (siehe Geräteliste der Box; reservieren Sie sie in der Box). Port `6466` ist der Android-TV-Fernbedienungsdienst. Ein Decoder im Tiefschlaf kann offline erscheinen.
- **Zeitlimit** und **Prüfintervall** (mindestens eine Minute).

Mit **Verbindung testen** prüfen Sie Ihre Einstellungen.

## Geräte

Jedes überwachte Gerät hat einen **Online**-Sensor und einen **Latenz**-Sensor (ms) mit Verlauf.

## Szenen und Dashboards

- Auslöser: **Gerät offline** und **Gerät wieder online** (Filter nach Gerät; Variablen `name` und `device`). Beim Start wird nichts ausgelöst.
- Aktion: **Verbindung jetzt prüfen** (Ausgaben `online` und `latency_ms`).
- Widget **Proximus-Status**: Status, Latenz und Schaltfläche _Jetzt prüfen_.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/issues).
