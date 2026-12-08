#!/usr/bin/env python3
"""Lädt Historama von GitHub auf den Webserver bei Infomaniak (FTP mit TLS-Verschlüsselung).

Ablauf:
  1. Anmelden und den Zielordner suchen. Hochgeladen wird nur in einen Ordner, dessen index.html schon «Historama» enthält.
     So landet nie etwas in einer anderen Website desselben Hostings.
  2. Die Datei upload-stand.txt im Zielordner lesen. Darin steht, welcher Stand (Commit) auf dem Server liegt.
  3. Nur hochladen, was sich seither geändert hat. Dateien, die im Projekt gelöscht wurden, auch auf dem Server löschen.
     Alles andere auf dem Server bleibt unberührt. Fehlt die Stand-Datei, werden einmal alle Dateien hochgeladen.
  4. Den neuen Stand in upload-stand.txt schreiben.

Zugangsdaten kommen aus der Umgebung (bei GitHub: Settings → Secrets and variables → Actions):
  FTP_SERVER    z. B. xxxx.ftp.infomaniak.com
  FTP_BENUTZER  Benutzername des FTP-Zugangs
  FTP_PASSWORT  Passwort des FTP-Zugangs
  FTP_ORDNER    (freiwillig) Zielordner, vom Startordner des FTP-Zugangs aus gesehen
Schalter: PROBELAUF=true zeigt nur an, was geschehen würde. ALLES=true lädt alle Dateien neu hoch.

Dateien und Ordner, deren Name mit einem Punkt beginnt (.github, .nojekyll …), bleiben auf GitHub.
"""
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse

STAND = 'upload-stand.txt'
KENNWORT = b'historama'
ORDNER_VORSCHLAEGE = ['sites/historama.fabulousteaching.ch', '']
CURL_FEHLER = {
    6: 'Der Servername wurde nicht gefunden. Prüfe das Secret FTP_SERVER (zum Beispiel xxxx.ftp.infomaniak.com).',
    7: 'Der Server nimmt keine Verbindung an. Prüfe das Secret FTP_SERVER.',
    28: 'Der Server antwortet nicht (Zeitüberschreitung).',
    60: 'Das Sicherheitszertifikat des Servers passt nicht zum Servernamen. Trage in FTP_SERVER genau den Namen aus dem Infomaniak Manager ein.',
    64: 'Der Server bietet keine verschlüsselte Verbindung (TLS) an. Ohne Verschlüsselung wird nichts übertragen.',
    67: 'Die Anmeldung wurde abgelehnt. Prüfe die Secrets FTP_BENUTZER und FTP_PASSWORT.',
}


GEHEIM = []   # Werte, die nie in einer Meldung stehen dürfen (das Protokoll bei GitHub ist öffentlich)


class Abbruch(Exception):
    pass


def ohne_geheimes(text):
    for wert in GEHEIM:
        text = text.replace(wert, '***')
    return text


def sag(text=''):
    print(text, flush=True)


def umgebung(name):
    return (os.environ.get(name) or '').strip()


def dateien(n):
    return str(n) + (' Datei' if n == 1 else ' Dateien')


def ja(name):
    return umgebung(name).lower() in ('true', '1', 'ja', 'yes')


def git(*teile, pruefen=True):
    lauf = subprocess.run(['git', *teile], capture_output=True)
    if pruefen and lauf.returncode:
        raise Abbruch('git ' + ' '.join(teile[:2]) + ' ist gescheitert: ' + lauf.stderr.decode('utf-8', 'replace').strip())
    return lauf


def in_anfuehrung(text):
    """Wert für die Einstellungsdatei von curl."""
    return '"' + text.replace('\\', '\\\\').replace('"', '\\"') + '"'


def sichtbar(pfad):
    """Nur gewöhnliche Dateien gehören auf den Webserver: nichts, was mit einem Punkt beginnt, keine Steuerzeichen im Namen."""
    if not pfad or re.search(r'[\x00-\x1f\x7f]', pfad):
        return False
    return not any(teil.startswith('.') for teil in pfad.split('/'))


class Server:
    def __init__(self, host, benutzer, passwort):
        self.host = host
        self.kopf = '\n'.join([
            'user = ' + in_anfuehrung(benutzer + ':' + passwort),
            'ssl-reqd', 'silent', 'show-error', 'globoff',
            'connect-timeout = 30', 'max-time = 900', 'speed-limit = 1', 'speed-time = 90',
            'retry = 2', 'retry-delay = 5',
        ]) + '\n'
        self.ordner = ''

    def adresse(self, pfad):
        teile = [t for t in (self.ordner, pfad) if t]
        return 'ftp://' + self.host + '/' + urllib.parse.quote('/'.join(teile), safe='/')

    def curl(self, zeilen):
        """Ruft curl auf. Die Zugangsdaten gehen über die Standardeingabe, nie über die Befehlszeile."""
        lauf = subprocess.run(['curl', '--config', '-'], input=(self.kopf + '\n'.join(zeilen) + '\n').encode('utf-8'), capture_output=True)
        return lauf.returncode, lauf.stderr.decode('utf-8', 'replace').strip(), lauf.stdout.decode('utf-8', 'replace')

    def fehler(self, code, meldung):
        text = CURL_FEHLER.get(code) or 'Die Übertragung ist gescheitert (curl-Fehler ' + str(code) + ').'
        return Abbruch(text + ((' Meldung: ' + meldung.splitlines()[-1].rstrip('.') + '.') if meldung else ''))

    def lesen(self, pfad):
        """Inhalt einer Datei auf dem Server; None, wenn es die Datei oder ihren Ordner nicht gibt."""
        with tempfile.TemporaryDirectory() as tmp:
            ziel = os.path.join(tmp, 'datei')
            code, meldung, _ = self.curl(['output = ' + in_anfuehrung(ziel), 'url = ' + in_anfuehrung(self.adresse(pfad))])
            if code in (9, 19, 78):
                return None
            if code:
                raise self.fehler(code, meldung)
            with open(ziel, 'rb') as f:
                return f.read()

    def hochladen(self, paare):
        """paare: Liste (Datei hier, Pfad auf dem Server). Eine Anmeldung für alle Dateien; fehlende Ordner werden angelegt."""
        zeilen = ['ftp-create-dirs', 'fail-early', 'write-out = "%{exitcode}\\n"']
        for hier, dort in paare:
            zeilen += ['upload-file = ' + in_anfuehrung(hier), 'url = ' + in_anfuehrung(self.adresse(dort))]
        code, meldung, ausgabe = self.curl(zeilen)
        if code:
            fertig = sum(1 for z in ausgabe.splitlines() if z.strip() == '0')
            bei = paare[fertig][1] if fertig < len(paare) else ''
            raise Abbruch(str(self.fehler(code, meldung)) + (' Gescheitert bei: ' + bei + ' (' + str(fertig) + ' von ' + dateien(len(paare)) + ' waren schon oben).' if bei else ''))

    def loeschen(self, pfade):
        """Löscht Dateien im Zielordner. Ist eine Datei schon weg, gilt das nicht als Fehler."""
        vor = (self.ordner + '/') if self.ordner else ''
        zeilen = ['quote = ' + in_anfuehrung('*DELE ' + vor + p) for p in pfade]
        code, meldung, _ = self.curl(zeilen + ['head', 'output = "/dev/null"', 'url = ' + in_anfuehrung(self.adresse('index.html'))])
        if code:
            raise self.fehler(code, meldung)


def zielordner(server):
    """Sucht den Ordner der Website und prüft, dass dort wirklich Historama liegt."""
    wunsch = umgebung('FTP_ORDNER').strip('/')
    kandidaten = [wunsch] if umgebung('FTP_ORDNER') else ORDNER_VORSCHLAEGE
    for ordner in kandidaten:
        server.ordner = ordner
        seite = server.lesen('index.html')
        if seite is not None and KENNWORT in seite.lower():
            return ordner
    if umgebung('FTP_ORDNER'):
        raise Abbruch('Im Ordner aus FTP_ORDNER liegt keine index.html von Historama. Es wurde nichts verändert. Prüfe die Variable FTP_ORDNER.')
    raise Abbruch('Der Ordner der Website wurde nicht gefunden (gesucht: ' + ', '.join(o or 'Startordner des FTP-Zugangs' for o in kandidaten)
                  + '). Es wurde nichts verändert. Lege bei GitHub unter Settings → Secrets and variables → Actions → Variables die Variable FTP_ORDNER an.')


def aenderungen(alt, neu, alles):
    """Gibt (hochladen, loeschen, hinweis) zurück."""
    alle = sorted(p for p in git('ls-files', '-z').stdout.decode('utf-8', 'surrogateescape').split('\0') if sichtbar(p))
    if alles:
        return alle, [], 'Alle Dateien werden neu hochgeladen (so gewünscht).'
    if not alt:
        return alle, [], 'Auf dem Server liegt noch keine Stand-Datei: Alle Dateien werden einmal hochgeladen.'
    if git('cat-file', '-e', alt + '^{commit}', pruefen=False).returncode:
        return alle, [], 'Der Stand auf dem Server ist im Projekt nicht bekannt: Alle Dateien werden neu hochgeladen.'
    if alt != neu and git('merge-base', '--is-ancestor', neu, alt, pruefen=False).returncode == 0:
        return None, None, 'Auf dem Server liegt schon ein neuerer Stand. Es wird nichts hochgeladen.'
    roh = git('diff', '--name-status', '--no-renames', '-z', alt, neu).stdout.decode('utf-8', 'surrogateescape').split('\0')
    hoch, weg = [], []
    for art, pfad in zip(roh[0::2], roh[1::2]):
        if not sichtbar(pfad):
            continue
        (weg if art.startswith('D') else hoch).append(pfad)
    return sorted(hoch), sorted(weg), ''


def zusammenfassung(zeilen):
    datei = os.environ.get('GITHUB_STEP_SUMMARY')
    if datei:
        with open(datei, 'a', encoding='utf-8') as f:
            f.write('\n'.join(zeilen) + '\n')


def liste(titel, pfade):
    sag('::group::' + titel + ' (' + str(len(pfade)) + ')')
    for p in pfade:
        sag('  ' + p)
    sag('::endgroup::')


def main():
    host = re.sub(r'^[a-z]+://', '', umgebung('FTP_SERVER'), flags=re.I).split('/')[0]
    benutzer, passwort = umgebung('FTP_BENUTZER'), umgebung('FTP_PASSWORT')
    if not (host and benutzer and passwort):
        fehlt = [n for n, w in (('FTP_SERVER', host), ('FTP_BENUTZER', benutzer), ('FTP_PASSWORT', passwort)) if not w]
        sag('::warning title=Upload zu Infomaniak ist noch nicht eingerichtet::Es fehlen die Secrets ' + ', '.join(fehlt)
            + '. Trage sie unter Settings → Secrets and variables → Actions ein. Es wurde nichts hochgeladen.')
        zusammenfassung(['### Upload zu Infomaniak: noch nicht eingerichtet', '', 'Es fehlen die Secrets ' + ', '.join(fehlt) + '. Es wurde nichts hochgeladen.'])
        return 0
    if re.search(r'[\s@]', host) or ':' in benutzer:
        raise Abbruch('FTP_SERVER oder FTP_BENUTZER enthält unerlaubte Zeichen. Trage nur den Servernamen und den Benutzernamen ein.')
    GEHEIM.extend(sorted({passwort, benutzer, host, host.split(':')[0]}, key=len, reverse=True))
    schon_verdeckt = [os.environ.get(n) for n in ('FTP_SERVER', 'FTP_BENUTZER', 'FTP_PASSWORT')]   # Secrets verdeckt GitHub im Protokoll selbst
    for geheim in GEHEIM:
        if geheim not in schon_verdeckt and geheim != passwort:
            sag('::add-mask::' + geheim)
    probe, alles = ja('PROBELAUF'), ja('ALLES')

    server = Server(host, benutzer, passwort)
    zielordner(server)
    sag('Angemeldet (verschlüsselt). Der Zielordner enthält Historama.')

    neu = git('rev-parse', 'HEAD').stdout.decode().strip()
    inhalt = server.lesen(STAND)
    alt = (inhalt or b'').decode('ascii', 'replace').strip()
    alt = alt if re.fullmatch(r'[0-9a-f]{40}', alt) else ''
    sag('Stand auf dem Server: ' + (alt[:7] or 'unbekannt') + ' · Stand im Projekt: ' + neu[:7])

    if alt == neu and not alles:
        sag('Der Server ist schon auf diesem Stand. Nichts zu tun.')
        zusammenfassung(['### Upload zu Infomaniak', '', 'Der Server ist schon auf dem Stand `' + neu[:7] + '`. Nichts zu tun.'])
        return 0
    hoch, weg, hinweis = aenderungen(alt, neu, alles)
    if hinweis:
        sag(hinweis)
    if hoch is None:
        zusammenfassung(['### Upload zu Infomaniak', '', hinweis])
        return 0
    fehlend = [p for p in hoch if not os.path.isfile(p)]
    if fehlend:
        raise Abbruch('Diese Dateien fehlen im ausgecheckten Projekt: ' + ', '.join(fehlend[:5]))
    hoch.sort(key=lambda p: (p.endswith('.html'), p))   # Seiten zuletzt: Bilder, Ton und Skripte liegen dann schon oben
    liste('Hochladen', hoch)
    liste('Auf dem Server löschen', weg)

    if probe:
        sag('Probelauf: Es wurde nichts verändert.')
        zusammenfassung(['### Upload zu Infomaniak: Probelauf', '', 'Anmeldung und Zielordner sind in Ordnung. Hochgeladen würden ' + dateien(len(hoch))
                         + ', gelöscht ' + str(len(weg)) + '. Es wurde nichts verändert.'])
        return 0

    if hoch:
        server.hochladen([(p, p) for p in hoch])
        sag(dateien(len(hoch)) + ' hochgeladen.')
    if weg:
        server.loeschen(weg)
        sag(dateien(len(weg)) + ' auf dem Server gelöscht.')
    with tempfile.TemporaryDirectory() as tmp:
        datei = os.path.join(tmp, STAND)
        with open(datei, 'w', encoding='ascii') as f:
            f.write(neu + '\n')
        server.hochladen([(datei, STAND)])
    sag('Fertig. Der Server ist auf dem Stand ' + neu[:7] + '.')
    zusammenfassung(['### Upload zu Infomaniak: fertig', '', 'Hochgeladen: ' + dateien(len(hoch)) + ' · gelöscht: ' + str(len(weg))
                     + ' · Stand auf dem Server: `' + neu[:7] + '`'] + ([''] + ['- `' + p + '`' for p in hoch[:40]] + (['- …'] if len(hoch) > 40 else []) if hoch else []))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Abbruch as e:
        grund = ohne_geheimes(str(e)).replace('\n', ' ')
        sag('::error title=Upload zu Infomaniak ist gescheitert::' + grund)
        zusammenfassung(['### Upload zu Infomaniak: gescheitert', '', grund])
        sys.exit(1)
