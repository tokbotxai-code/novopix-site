# NovoPix site (novopix.uk): zasady (krótka wersja od 1.12.2026)

Kontakt contact@novopix.uk. Teksty EN i PL. Zero odwołań do pepsafe.uk.

## Wdrożenie strony
- Hosting Spaceship (cPanel): cron co 5 min `git pull` + `rsync` (bez .git, .github, *.md) do /home/lrtwzfhleb/novopix.uk/. Drugi cron to `watchdog.php` (nie ruszać).
- **Nigdy force-push ani przepisanie historii tego repo** (hosting nie przyjmie rozjechanej historii i wdrożenia staną). Gdy wdrożenie stoi po ~10 min: jednorazowy cron `cd /home/lrtwzfhleb/repositories/novopix-site && G=/usr/local/cpanel/3rdparty/bin/git && $G fetch -q && $G reset --hard origin/main`, potem go usuń (właściciel wkleja w „Cron Jobs”).
- Po każdej zmianie sprawdź na żywo, nie zakładaj, że się wdrożyło. `.github/workflows/site-check.yml` sprawdza linki, JSON-LD, PHP/JS i sitemapę; `indexnow.yml` zgłasza adresy.
- Hosting blokuje SMTP: automatyczna odpowiedź idzie z nadawcy hostingu z `Reply-To: contact@novopix.uk`. Zgłoszenia z formularza na contact@; office@ tylko do ofert. Nie testuj formularza na żywo bez potrzeby (każdy test to mail do właściciela).
- Czat AI (`chat.js`) pyta panel.novopix.uk/api/chat i odpowiada tylko z arkusza `FACTS` w repo novopix-apps (`server/chat.ts`): przy zmianie cen/oferty zaktualizuj `FACTS`.

## Treść
- Ceny i oferta tylko prawdziwe (novopix.uk/pricing/). Promocja: do 30 stron za darmo, klient płaci tylko hosting; nigdy nie podajemy ceny hostingu. Bez słów „guarantee”/„compliance”, „przegląd dostępności, nie certyfikat WCAG”.
- Linki z postów mają UTM (`utm_source`, `utm_medium`, `utm_campaign`); `hit.js` zapamiętuje źródło, formularz dopisuje „Source: …”.
- Przed oddaniem obejrzyj stronę w telefonie 390 px i na komputerze 1280 px, tryb ciemny, zero błędów w konsoli, kliknij linki i przyciski.

## Reklamy i posty NovoPix: jakość przed planowaniem (od 1.12)
- **Tekst i grafika w poście muszą mówić o tym samym.** Kartę dobiera się do tekstu (albo odwrotnie); nie rotuj kart niezależnie od opisów. Przed planowaniem pobierz obraz i obejrzyj go (przyciski i adresy w jednej linii, nic nie ucięte).
- **Każdy link do novopix.uk na IG, TikToku i LinkedInie**: pełny `https://`, UTM (`utm_source`, `utm_medium`, `utm_campaign`). IG ma `(link in bio)`, TikTok nie. Bez ceny hostingu.
- **Pierwsza linijka to haczyk z konkretną liczbą** (np. „We are building 30 websites for free. You pay only for hosting.”). Nie obiecuj niczego, co nie jest prawdą (np. „free” bez „you pay only for hosting”).
- Po zaplanowaniu odczytaj każdy post z Metricool i porównaj z planem po treści.

## Praca i raportowanie (zasady właściciela, obowiązują stale)
- **Limit 5 h jest wspólny (decyzja właściciela 15.12, stała):** NIGDY kilku sesji równolegle. Wtorkowa paczka to jedna sesja, jeden tydzień (wtorek–wtorek), bez sesji potomnych.
- Właściciel (Polak, telefon): raporty po polsku, krótko, tylko wyniki. Nie pytaj o zgodę; planujesz, pushujesz i wdrażasz sam, potem krótki raport. Pytaj tylko gdy potrzebne konto, hasło, płatność lub kliknięcie właściciela (jedno zdanie, jeden krok).
- Nowe sesje: Sonnet 5.5, effort low. Jedno zadanie naraz, nigdy dwie sesje na tym samym repo. Bez pętli odpytywania. Przy limicie 5 h ustaw `send_later` i zapisz stan w repo; wszystko ma mieścić się w limicie 5 h.
- **Inicjatywa (decyzja właściciela 10.12, ma pierwszeństwo):** po skończeniu zadania NIE pytaj „co dalej?” ani „zacząć?”. Sam wybierz najbardziej przydatne następne działanie (najpierw to, co daje klientów lub naprawia błąd) i od razu je rób, w granicach limitu. Właścicielowi tylko krótki raport, co zrobione. Pytaj wyłącznie o konto, hasło, płatność lub kliknięcie właściciela. Nowości i ulepszenia (nowe funkcje, treści, poprawki wyglądu, pomysły na klientów) wymyślasz i wdrażasz sam, bez czekania na polecenie właściciela; codziennie co najmniej jedno ulepszenie z liczbą lub dowodem w raporcie.
- **Weryfikacja:** nie ufaj raportom innych sesji. Wynik, który ma trafić do ludzi lub do właściciela, sprawdzasz sam w systemie źródłowym (Metricool `getScheduledPosts`, strona na żywo, plik, przeglądarka 390 i 1280 px). Zanim napiszesz, że coś jest zepsute, podłączone lub działa, sprawdź to realnym wywołaniem; pusta odpowiedź API to nie dowód.
- **W raporcie tylko to, co zrobione i sprawdzone (decyzja właściciela 1.12, ma pierwszeństwo).** Nigdy nie pisz „nie sprawdziłem”, „nie zrobiłem”, „chcesz, sprawdzę” ani list braków: jeśli możesz coś sprawdzić albo zrobić, zrób to przed odpowiedzią i podaj wynik. Przy próbce napisz tylko, co dokładnie sprawdziłeś (np. „dni 9–11.12 w całości”), bez wymieniania reszty. Jedyny wyjątek: coś, co może zrobić wyłącznie właściciel (konto, jego telefon): jedno zdanie, czemu. Nowe narzędzie pomiarowe najpierw testuj na przypadkach o znanym wyniku.
- Zero „na później”: zauważony błąd naprawiasz od razu. Wada przed publikacją = naprawa przed publikacją.
- Repo publiczne: bez sekretów, bez force-push, w commitach NIE dodawaj `Co-Authored-By` z modelem ani `Claude-Session` ani wzmianek o narzędziach.
- Marki osobno: PepSafe, Night, NovoPix/FridgeBite nigdy się nie mieszają.
- **Sesje potomne tylko do długiej produkcji (decyzja właściciela 1.12):** odczyty, kontrole, poprawki postów i małe zmiany w kodzie robisz sam w tej sesji (zlecanie ich innej sesji kosztuje więcej limitu, bo i tak trzeba po niej czytać i poprawiać). Nowa sesja tylko do pracy, która trwa godzinami i wymaga mało czytania po niej: render filmów, 100+ przepisów, duże partie plików.
- **Test sesji potomnej (decyzja właściciela 9.12):** zlecenie budowy czegoś dla ludzi (aplikacja, strona, grafika, posty) zawiera obowiązkowy test pełnej ścieżki jak nowy użytkownik (kilka kroków po kolei: dodaj, kliknij, odłóż, zmień zakładkę, wróć), w 390 i 1280 px, jasny i ciemny, plus obejrzenie zrzutów oczami użytkownika (co rozprasza, zasłania, irytuje). Sam test techniczny (konsola, układ) nie wystarcza. Przed wdrożeniem wynik sesji potomnej sprawdzasz sam tą samą ścieżką.
- **Przed odczytem postów sprawdź, czy tekst, grafika i wideo nie pokazują innej marki** (PepSafe, Night). Marki się nie mieszają.
- **Liczenie wejść z kampanii (od 1.12):** `hit.js` wysyła etykietę `utm_source/utm_medium/utm_campaign` z adresu strony, panel liczy wejścia dziennie. Odczyt: `GET /api/outreach/visits?days=7` z tokenem (`x-outreach-token`). Używaj tego w raportach reklam zamiast zgadywania.
