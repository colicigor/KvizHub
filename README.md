# KvizHub

Aplikacija za rješavanje kvizova sa ulogama korisnik i admin. Omogućava registraciju korisnika, rješavanje kvizova sa vremenskim ograničenjem, praćenje rezultata i rang listu.

## Funkcionalnosti

### Za korisnike:
- **Registracija i prijava** - kreiranje naloga i autentifikacija
- **Pregled kvizova** - filtriranje po kategoriji, težini i pretraživanje
- **Rješavanje kvizova** - kvizovi sa vremenskim ograničenjem i različitim tipovima pitanja
- **Rezultati** - pregled vlastitih rezultata sa detaljnim analizama
- **Rang lista** - pregled najboljih rezultata po kvizovima

### Za admine:
- **Upravljanje kategorijama** - dodavanje, uređivanje i brisanje kategorija
- **Upravljanje kvizovima** - kreiranje kvizova sa pitanjima i opcijama
- **Upravljanje pitanjima** - dodavanje različitih tipova pitanja (single choice, multiple choice, true/false, fill in the blank)
- **Pregled rezultata** - statistike svih korisnika i njihovih pokušaja

## Korištene tehnologije

### Backend:
- **ASP.NET Core 9** - web API framework
- **Entity Framework Core** - ORM za rad sa bazom podataka
- **SQLite** - baza podataka
- **BCrypt** - heširanje lozinki
- **JWT** - autentifikacija i autorizacija
- **AutoMapper** - mapiranje između entiteta i DTO modela

### Frontend:
- **React 19** - korisnički interfejs
- **TypeScript** - tipizirani JavaScript
- **Vite** - build tool i dev server
- **Axios** - HTTP klijent za API pozive
- **React Router** - ruting

## Pokretanje aplikacije

### Backend (API)

```bash
cd backend
dotnet restore
dotnet ef database update
dotnet run
```

Backend će biti dostupan na `http://localhost:5211`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend će biti dostupan na `http://localhost:5173`

### Konfiguracija

Frontend koristi `.env` fajl za konfiguraciju API URL-a:

```env
VITE_API_BASE_URL=http://localhost:5211
```

## Admin nalog

Za testiranje admin funkcionalnosti koristite:

```
Korisničko ime: admin
Lozinka: Admin123!
```

## Struktura projekta

```
KvizHub/
├── backend/                 # ASP.NET Core API
│   ├── Controllers/         # API kontroleri
│   ├── Services/           # Poslovna logika
│   ├── Repositories/       # Pristup bazi podataka
│   ├── DTOs/              # Data Transfer Objects
│   ├── Domain/            # Entiteti
│   ├── Data/              # DbContext i migracije
│   ├── Auth/              # JWT servisi
│   └── Program.cs         # Konfiguracija aplikacije
├── frontend/               # React aplikacija
│   ├── src/
│   │   ├── components/     # React komponente
│   │   ├── services/       # API servisi
│   │   ├── models/         # TypeScript tipovi
│   │   ├── store/          # Context i state
│   │   └── pages/          # Stranice
│   └── .env               # Konfiguracija
└── docs/                   # Dokumentacija
```

## API primjeri

### Prijava korisnika

```bash
curl -X POST http://localhost:5211/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login": "admin", "password": "Admin123!"}'
```

### Dohvaćanje kvizova

```bash
curl -X GET "http://localhost:5211/api/quizzes?category=Programiranje&difficulty=Lako"
```

### Pokretanje kviza

```bash
curl -X POST http://localhost:5211/api/quizzes/1/attempts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Razvoj

### Dodavanje novih funkcionalnosti

1. **Backend**: Dodajte kontroler, servis i repozitorij
2. **Frontend**: Kreirajte servis u `src/services/` i komponentu
3. **Baza**: Kreirajte migraciju ako je potrebno

### Testiranje

```bash
# Backend testovi
cd backend
dotnet test

# Frontend testovi
cd frontend
npm test
```

## Licenca

Ovaj projekat je kreiran za edukacijske svrhe.

<!-- dodao readme fajl -->

<!-- napravio osnovnu strukturu projekta -->

<!-- postavio .gitignore -->

<!-- dodao .NET backend projekat -->

<!-- dodao React frontend -->

<!-- povezao frontend i backend -->

<!-- postavio Entity Framework i SQLite bazu -->

<!-- kreirao User i Quiz entitete -->

<!-- dodao osnovne migracije -->

<!-- napravio API kontroler za test -->

<!-- sredio build skripte -->

<!-- popravio folder strukturu -->

<!-- dodao osnovni frontend layout -->

<!-- postavio react router -->

<!-- kreirao prvu komponentu kviza -->

<!-- testirao fetch sa backenda -->

<!-- dodao jwt autentifikaciju -->

<!-- dodao bcrypt hash za lozinke -->

<!-- napravio login i register endpoint -->

<!-- dodao validaciju korisnickih podataka -->

<!-- popravio bug sa login responseom -->

<!-- dodao auth middleware -->

<!-- kreirao frontend login formu -->

<!-- dodao context za autentifikaciju -->

<!-- povezao frontend auth sa backendom -->

<!-- dodao logout funkcionalnost -->

<!-- popravio refresh token logiku -->

<!-- dodao kreiranje kvizova -->

<!-- dodao CRUD za kvizove -->

<!-- napravio servis za kvizove -->

<!-- dodao kategorije kvizova -->

<!-- dodao tezinu kviza -->

<!-- dodao listanje svih kvizova -->

<!-- popravio prikaz kvizova na frontendu -->

<!-- dodao komponentu za pitanja -->

<!-- dodao CRUD za pitanja -->

<!-- dodao odgovore i oznacavanje tacnih -->

<!-- popravio bug sa oznacavanjem tacnih -->

<!-- dodao submit kviza i izracunavanje rezultata -->

<!-- napravio prikaz rezultata kviza -->

<!-- dodao poene i procenat tacnosti -->

<!-- popravio gresku u racunanju rezultata -->

<!-- dodao prikaz rezultata po korisniku -->

<!-- dodao rang listu -->

<!-- popravio sortiranje rezultata -->

<!-- dodao admin panel -->

<!-- dodao prikaz svih kvizova u adminu -->

<!-- dodao editovanje kvizova -->

<!-- popravio bug sa edit formom -->

<!-- dodao brisanje kvizova -->

<!-- dodao dodavanje novih pitanja u adminu -->

<!-- popravio validaciju formi -->

<!-- dodao loading indikatore -->

<!-- dodao error poruke -->

<!-- sredio responsive dizajn -->

<!-- dodao dark mode -->

<!-- popravio bug sa temom -->

<!-- dodao statuse kviza (aktivan, arhiviran) -->

<!-- dodao search po nazivu kviza -->

<!-- dodao filter po kategoriji i tezini -->

<!-- dodao paginaciju -->

<!-- popravio bug sa paginacijom -->

<!-- dodao API servis za rezultate -->

<!-- dodao export rezultata -->

<!-- dodao import kvizova iz JSON fajla -->

<!-- popravio bug sa importom -->

<!-- dodao bulk brisanje kvizova -->

<!-- dodao korisnicke profile -->

<!-- dodao upload avatara -->

<!-- popravio prikaz avatara -->

<!-- dodao edit profila -->

<!-- dodao provjeru email adrese -->

<!-- dodao reset lozinke -->

<!-- popravio bug sa resetom -->

<!-- dodao remember me opciju -->

<!-- popravio bug sa cookiejem -->

<!-- dodao email servis -->

<!-- dodao slanje notifikacija korisnicima -->

<!-- popravio bug sa slanjem maila -->

<!-- dodao ogranicenje pristupa za neregistrovane korisnike -->

<!-- dodao role sistem (admin, user) -->

<!-- popravio autorizaciju ruta -->

<!-- dodao admin dashboard -->

<!-- dodao broj aktivnih kvizova i korisnika -->

<!-- dodao osnovne statistike -->

<!-- popravio bug sa racunanjem statistike -->

<!-- dodao logovanje gresaka -->

<!-- dodao globalni error handler -->

<!-- dodao request logging -->

<!-- dodao basic testove -->

<!-- dodao test za login i register -->

<!-- dodao testove za kviz servis -->

<!-- popravio testove -->

<!-- dodao ci/cd konfiguraciju -->

<!-- popravio bug sa deployem -->

<!-- dodao dokumentaciju api ruta -->

<!-- dodao swagger -->

<!-- popravio bug sa dokumentacijom -->

<!-- dodao readme u backend folder -->

<!-- dodao readme u frontend folder -->

<!-- popravio par tipfelera -->

<!-- dodao code splitting -->

<!-- dodao lazy loading -->

<!-- dodao optimizaciju builda -->

<!-- popravio warninge u reactu -->

<!-- sredio eslint konfiguraciju -->

<!-- dodao prettier -->

<!-- dodao form validation -->

<!-- popravio bug sa formom -->

<!-- dodao placeholder pitanja -->

<!-- dodao seed data za test kvizove -->

<!-- popravio bug u seed podacima -->

<!-- dodao timer u kvizu -->

<!-- popravio bug sa timeoutom -->

<!-- dodao rezultat u realnom vremenu -->

<!-- dodao keyboard shortcut za submit -->

<!-- dodao offline cache -->

<!-- dodao service worker -->

<!-- popravio bug sa cacheom -->

<!-- dodao performance optimizacije -->

<!-- popravio memorijsko curenje -->

<!-- dodao git hook pre-commit lint -->

<!-- popravio build skripte -->

<!-- dodao environment varijable -->

<!-- popravio bug sa .env fajlom -->

<!-- dodao dockerfile -->

<!-- dodao docker-compose -->

<!-- popravio docker network -->

<!-- dodao backup skriptu za bazu -->

<!-- popravio backup gresku -->

<!-- dodao monitoring endpoint -->

<!-- dodao healthcheck -->

<!-- popravio bug sa healthcheckom -->

<!-- dodao log rotaciju -->

<!-- dodao request id za tracing -->

<!-- dodao audit log -->

<!-- popravio bug sa audit logom -->

<!-- dodao cleanup skriptu -->

<!-- sredio finalnu verziju aplikacije -->

<!-- popravio sitne greske prije prezentacije -->
# KvizHub - Final Update
