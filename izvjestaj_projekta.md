# Izvještaj o stanju projekta KvizHub

## Tabela provjere specifikacije

| Stavka | Status | Objašnjenje |
|--------|--------|-------------|
| **1. Git verzionisanje** | ❌ NEMA | Nema `.git` foldera u korijenu projekta |
| **2. .gitignore** | ❌ NEMA | Nema `.gitignore` u korijenu projekta (samo u frontend/) |
| **3. README.md** | ✅ IMA | Postoji `frontend/README.md` sa osnovnim opisom |
| **4. Dokumentacija arhitekture** | ❌ NEMA | Nema `docs/ARHITEKTURA.md` |
| **5. UML dijagrami** | ❌ NEMA | Nema UML dijagrama u `docs/` |
| **6. SQL migracije** | ✅ IMA | Postoje migracije u `backend/Migrations/` (2 migracije) |
| **7. Troslojna arhitektura** | ✅ IMA | Kontroleri → Servisi → Repozitorijumi/DbContext |
| **8. Dependency Injection** | ✅ IMA | Konfigurisan u `Program.cs` (linije 49-56) |
| **9. DTO odvojen od entiteta** | ✅ IMA | `DTOs/` i `Domain/` folderi odvojeni |
| **10. AutoMapper** | ✅ IMA | Registriran u `Program.cs` (linija 46) |
| **11. BCrypt heširanje** | ✅ IMA | Korišten u `AuthService.cs` (linije 46, 66) |
| **12. JWT validacija** | ✅ IMA | `ValidateLifetime=true`, `ValidateIssuerSigningKey=true` u `Program.cs` |
| **13. appsettings.json** | ✅ IMA | Sadrži JWT i ConnectionStrings konfiguracije |
| **14. Frontend .env** | ✅ IMA | Postoji `frontend/.env` sa `VITE_API_BASE_URL` |
| **15. Frontend struktura** | ✅ IMA | `pages/`, `components/`, `services/`, `models/` |
| **16. HTTP pozivi u servisima** | ✅ IMA | Svi pozivi u `src/services/` |
| **17. REST konvencije** | ✅ IMA | `/api/quizzes/{id}/attempts` format |
| **18. Heširane lozinke** | ✅ IMA | Lozinke su BCrypt heširane ($2a$11$...) |

## Detaljna analiza

### ✅ Pozitivne stvari:
- **Arhitektura**: Projekat koristi troslojnu arhitekturu sa jasnim odvajanjem odgovornosti
- **Sigurnost**: BCrypt heširanje, JWT validacija, CORS konfiguracija
- **Struktura**: Jasna organizacija koda u backend i frontend
- **Migracije**: Postoje EF Core migracije za upravljanje bazom
- **Servisi**: Frontend koristi servise za API pozive
- **REST**: Backend rute prate REST konvencije

### ❌ Nedostaci:
- **Git verzionisanje**: Projekat nije verzionisan
- **Dokumentacija**: Nedostaje dokumentacija o arhitekturi
- **UML dijagrami**: Nema vizuelnih dijagrama sistema
- **README**: Postoji samo frontend README, nedostaje glavni README
- **Gitignore**: Nedostaje glavni .gitignore fajl

### 📊 Ukupan rezultat:
- **Pokriveno**: 13/18 stavki (72%)
- **Nedostaje**: 5/18 stavki (28%)
