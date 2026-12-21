@echo off
rem Geraeteverwaltung starten (Testbetrieb im Firmennetz)
cd /d "%~dp0"
pocketbase.exe serve --http=0.0.0.0:8090
