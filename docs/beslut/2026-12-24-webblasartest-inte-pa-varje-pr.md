# Webbläsartestet körs inte på varje pull request (2026-12-24)

DasKrokodil: "Webbläsartest behöver inte köras för varje PR. Bara de obligatoriska testerna."

1. Pull requests mot `main` kör inte längre webbläsartestet. Den krävda kontrollen "Bygg och validera dist/" gäller som förut.
2. Webbläsartestet körs varje natt på `main`, på begäran (Actions, "Run workflow") och på release-PR mot `production`, där Chromium fortfarande är ett krav.
3. Den som ändrar något som syns kör berörda kontroller lokalt (`ENDAST="…" node tests/webblasare.mjs <port>`).

Följd: ett fel i gränssnittet kan nå `main` och dev.historiagloben.se och upptäcks då i nattens körning.
