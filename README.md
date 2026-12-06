# OKN’T Studio

## Jak otworzyć

1. Rozpakuj cały ZIP.
2. Otwórz dwuklikiem plik `index.html`.
3. Kliknij logo lub **Wejdź do studia**. W menu są gry, bot, Discord, blog, animacje, sklep i kontakt.

Przyciski muzyki pozwalają włączyć dźwięk. Na telefonie w grach możesz używać przycisków na ekranie. Formularz kontaktu przygotowuje treść do skopiowania na Discord. Sklep udostępnia bezpłatne pliki.

## Gdzie edytować

| Co | Plik |
| --- | --- |
| Ekran wejściowy z logo | `index.html` |
| Strona studia i galeria | `home/home.html` |
| Styl studia i podstron | `home/assets/studio.css` |
| Strona główna bloga | `home/blog/blog.html` |
| Styl bloga | `home/blog/assets/style.css` |
| Artykuły na blogu | `tresci/wpisy/` |
| Instalacja oraz konfiguracja bota | `home/botoknt/invite/addbot.html` i `home/botoknt/dash/index.html` |
| Sklep i jego pliki | `home/shop/sklep.html` i `home/shop/pliki/` |
| Kontakt | `home/contact/kontakt.html` |

Otwórz HTML w edytorze, zapisz i odśwież przeglądarkę. Fragmenty między komentarzami `<!-- CMS: ... -->` w pliku bloga GitHub zastępuje wpisami z panelu. Możesz usunąć parę komentarzy w wybranej sekcji, by zachować w niej własny HTML. Blog po dwukliku pokazuje wpisy dołączone do ZIP-a.

## Podgląd nowych artykułów

Zainstaluj [Node.js LTS](https://nodejs.org/en/download) w wersji 22 lub nowszej. Uruchom w katalogu, w którym jest plik `package.json`:

```sh
npm ci
npm start
```

Otwórz [http://localhost:3000](http://localhost:3000). Aby zobaczyć zmiany w artykułach, zatrzymaj podgląd klawiszami **Ctrl+C** i uruchom ponownie `npm start`.

## Publikacja na GitHub Pages

1. Dodaj pliki z paczki do repozytorium na gałęzi `main`, razem z ukrytymi `.pages.yml` i `.github/workflows/pages.yml`. GitHub Pages na GitHub Free wymaga publicznego repozytorium.
2. W **Settings → Pages → Build and deployment** ustaw **Source** na **GitHub Actions**. W **Actions** wybierz **Publikuj OKN’T Studio → Run workflow**. Workflow przygotuje cały serwis w katalogu `dist/`.
3. Podłącz własną domenę w **Settings → Pages → Custom domain** i ustaw DNS według instrukcji GitHuba. Po wystawieniu certyfikatu włącz **Enforce HTTPS**.

[Konfiguracja domeny w dokumentacji GitHuba](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Podłączenie panelu redakcji

1. Zaloguj się do [Pages CMS](https://app.pagescms.org/) przez GitHub, zainstaluj aplikację dla tego repozytorium i otwórz gałąź `main`. Formularz **Artykuły** odczyta się z pliku `.pages.yml`.
2. W **Collaborators** zaproś redaktorów po adresie e-mail. Do edytora można przejść przez przycisk **Redakcja** na blogu.
3. Wpis tworzy się i edytuje w **Artykuły**. Aby opublikować wpis, wyłącz **Szkic** i zapisz formularz. GitHub automatycznie przebuduje stronę. Pole **Na pierwszym planie** pozwala przypiąć artykuł u góry bloga.

Szkic zapisany do publicznego repozytorium pozostaje widoczny w jego plikach. Dostęp do bota i poleceń jest obsługiwany przez Discord, a panel konfiguracji na stronie zapisuje odhaczone kroki w przeglądarce.

[Dodawanie redaktorów w Pages CMS](https://pagescms.org/docs/guides/collaborators/)
