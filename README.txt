# Match Legends — početni projekat

Ovaj ZIP sadrži:
- `index.html` — interfejs igre
- `app.js` — prijava, direktni realtime chat signalizacija video poziva i lokalni match-3 prototip
- `supabase/setup.sql` — osnovne tabele i RLS pravila

## Objavljivanje na GitHub Pages
1. Napravi novi javni GitHub repo `match-legends`.
2. Otpakuj ZIP i otpremi `index.html`, `app.js` i folder `supabase` (ne otpremi ZIP kao jedini fajl).
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

## Uključivanje online funkcija
1. Napravi projekat na https://supabase.com/
2. U SQL Editor pokreni `supabase/setup.sql`.
3. U Project Settings → API kopiraj Project URL i anon/public key.
4. U `app.js` zameni `PASTE_YOUR_SUPABASE_PROJECT_URL` i `PASTE_YOUR_SUPABASE_ANON_KEY`.
5. Ponovo otpremi izmenjeni `app.js` na GitHub.

Nikada ne stavljaj `service_role` ključ u javni kod.

## Važna ograničenja ove početne verzije
- Chat u ovom starteru koristi Realtime broadcast i nije trajno sačuvan; SQL tabela je pripremljena za narednu fazu istorije poruka.
- Video poziv je WebRTC demo signalizacija. Za stabilan rad preko mobilnih mreža i NAT-a potreban je TURN servis, a za pozivanje kada je primalac offline potreban je sistem obaveštenja.
- Match-3 tabla je lokalna; pravi sinhronizovani multiplayer mečevi, klanovi, turniri, moderacija, prijavljivanje/blokiranje korisnika i bezbednosne kontrole tek treba da se izgrade.
- Pre javnog lansiranja potrebni su testiranje, pravila privatnosti, uslovi korišćenja, zaštita dece i moderacija. Video/čet ne smeju biti dostupni deci bez ozbiljnih zaštitnih mera.
- GitHub Pages je hosting sajta, nije Android AAB builder. Za Google Play treba Android wrapper/build, potpisivanje AAB paketa i Play Console nalog.
- Ne obećava se zarada; reklame se dodaju tek nakon Android build-a i usklađivanja sa pravilima platforme.
