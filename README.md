# Polaris Klimatyzacja

Statyczna strona internetowa firmy P.H.U. POLARIS — klimatyzacja i pompy ciepła (Zgorzelec, Lubań, Bogatynia, Bolesławiec).

## Funkcje

- Responsywny layout (mobile-first, iOS/Android)
- Wersje językowe: PL, DE, CZ (`?lang=de`, `?lang=cs`)
- Formularz kontaktowy (FormSubmit.co)
- Galeria realizacji z lightboxem
- Animacje scroll reveal

## Podgląd lokalny

```bash
python3 -m http.server 8877
```

Otwórz: http://localhost:8877/index.html

## Struktura

```
index.html          — strona główna (PL)
polaris-de.html     — przekierowanie na ?lang=de
assets/css/         — style
assets/js/          — skrypty (i18n, galeria, formularz)
assets/data/i18n/   — tłumaczenia PL/DE/CZ
assets/img/         — zdjęcia, ikony, logotypy
scripts/            — pobieranie zdjęć ze źródła
```

## Wdrożenie

Wgraj całą zawartość katalogu na hosting (np. FTP) domeny `polarisklimatyzacja.pl`.

Po pierwszym wysłaniu formularza aktywuj e-mail w FormSubmit.co.
