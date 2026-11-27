# sweetleaf.pl

Strona zespołu sweetleaf. Cloudflare Worker `sweetleaf-site`, domeny sweetleaf.pl i www.sweetleaf.pl (www przekierowuje na sweetleaf.pl).

## Zmiana treści

Cała treść jest w `src/content.js`: album, linki, koncerty, bio, skład, mail, social media. Puste pole (`''`) oznacza, że dany element się nie pokazuje.

Koncerty: sekcja jest ukryta, dopóki `concerts.show` nie jest `true`. Daty wpisuje się jako `RRRR-MM-DD`. Koncerty z przeszłości znikają ze strony same, bo strona jest generowana przy każdym wejściu.

Zdjęcia, czcionki i style są w `site/static/`. Po podmianie pliku wystarczy go nadpisać pod tą samą nazwą.

## Uruchomienie

```bash
npm install
npm run dev      # podgląd na http://localhost:8787
npm run deploy   # build i wrzucenie na Cloudflare
```

`npm run build` generuje `build/assets.js`: listę plików z `site/static` z hashami, żeby przeglądarki mogły je trzymać w cache na zawsze, a i tak dostawały nową wersję po zmianie. Worker (`src/worker.js`) serwuje te pliki sam i renderuje stronę z `src/page.js`.
