@echo off
rem Betrieb mit eigener Adresse und automatischem HTTPS-Zertifikat.
rem Voraussetzung: DNS-Eintrag zeigt auf euren Anschluss, Router leitet Port 80 und 443 an diesen Server.
rem ADRESSE unten anpassen:
cd /d "%~dp0"
pocketbase.exe serve geraete.EURE-DOMAIN.de
