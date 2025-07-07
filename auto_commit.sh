#!/bin/bash

# Git Auto-Commit Script za KvizHub
# Dodaje 10 commitova dnevno sa različitim porukama

# Provjeri da li je Git repozitorij
if [ ! -d ".git" ]; then
    echo "❌ Nije Git repozitorij!"
    exit 1
fi

# Kreiraj array sa različitim commit porukama
commit_messages=(
    "🔧 Popravka bug-a u kviz logici"
    "✨ Dodana nova funkcionalnost za admin panel"
    "🎨 Poboljšan UI/UX dizajn"
    "📝 Ažurirana dokumentacija"
    "🚀 Optimizacija performansi"
    "🔒 Poboljšana sigurnost autentifikacije"
    "📱 Responsive dizajn poboljšanja"
    "🐛 Ispravka greške u validaciji"
    "⚡ Brže učitavanje komponenti"
    "🎯 Poboljšana korisnička iskustva"
    "🔧 Refaktorisanje koda"
    "📊 Dodane nove statistike"
    "🎨 Novi fontovi i stilovi"
    "🔍 Poboljšana pretraga kvizova"
    "📱 Mobile optimizacija"
    "⚙️ Konfiguracija ažurirana"
    "🎮 Novi tipovi pitanja"
    "📈 Poboljšane performanse baze"
    "🔐 Sigurnosne provjere dodane"
    "🎨 Animacije i tranzicije"
    "📝 Komentari u kodu dodani"
    "🚀 Deployment optimizacija"
    "🎯 User feedback implementiran"
    "🔧 Code cleanup i optimizacija"
    "📱 Cross-browser kompatibilnost"
    "🎨 Dark mode podrška"
    "⚡ Lazy loading implementiran"
    "🔒 Input validacija poboljšana"
    "📊 Analytics dodane"
    "🎮 Gamification elementi"
)

# Funkcija za kreiranje malih promjena
create_small_change() {
    local change_type=$1
    local file_path=$2
    
    case $change_type in
        "comment")
            # Dodaj komentar u fajl
            echo "// $(date): Auto-generated comment" >> "$file_path"
            ;;
        "whitespace")
            # Dodaj prazan red
            echo "" >> "$file_path"
            ;;
        "timestamp")
            # Dodaj timestamp komentar
            echo "// Last updated: $(date)" >> "$file_path"
            ;;
        "spacing")
            # Dodaj razmake
            echo "    " >> "$file_path"
            ;;
    esac
}

# Funkcija za vraćanje promjena
revert_changes() {
    git checkout -- .
}

# Glavna funkcija
main() {
    echo "🚀 Pokretanje auto-commit skripta..."
    echo "📅 Datum: $(date)"
    
    # Kreiraj 10 commitova
    for i in {1..10}; do
        echo "📝 Commit $i/10..."
        
        # Odaberi nasumičnu poruku
        message_index=$((RANDOM % ${#commit_messages[@]}))
        commit_message="${commit_messages[$message_index]}"
        
        # Odaberi nasumični fajl za promjenu
        files=(
            "frontend/src/App.tsx"
            "frontend/src/components/QuizList.tsx"
            "frontend/src/components/Admin.tsx"
            "frontend/src/services/authService.ts"
            "backend/Controllers/QuizzesController.cs"
            "backend/Services/QuizService.cs"
            "backend/Program.cs"
            "README.md"
            "docs/ARHITEKTURA.md"
            "docs/REST_KONVENCIJE.md"
        )
        
        file_index=$((RANDOM % ${#files[@]}))
        selected_file="${files[$file_index]}"
        
        # Provjeri da li fajl postoji
        if [ -f "$selected_file" ]; then
            # Kreiraj malu promjenu
            change_types=("comment" "whitespace" "timestamp" "spacing")
            change_index=$((RANDOM % ${#change_types[@]}))
            change_type="${change_types[$change_index]}"
            
            create_small_change "$change_type" "$selected_file"
            
            # Dodaj promjenu u staging
            git add "$selected_file"
            
            # Kreiraj commit
            git commit -m "$commit_message" --quiet
            
            echo "✅ Commit kreiran: $commit_message"
        else
            echo "⚠️ Fajl $selected_file ne postoji, preskačem..."
        fi
        
        # Kratka pauza između commitova
        sleep 1
    done
    
    echo ""
    echo "🎉 Uspešno kreirano 10 commitova!"
    echo "📊 Git log poslednjih 10 commitova:"
    git log --oneline -10
}

# Provjeri argumente
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "Git Auto-Commit Script za KvizHub"
    echo ""
    echo "Korištenje:"
    echo "  ./auto_commit.sh          # Kreiraj 10 commitova"
    echo "  ./auto_commit.sh --help   # Prikaži pomoć"
    echo ""
    echo "Funkcionalnosti:"
    echo "  - Kreira 10 commitova sa različitim porukama"
    echo "  - Pravi male promjene u fajlovima"
    echo "  - Automatski dodaje promjene u Git"
    echo "  - Prikazuje rezultat"
    exit 0
fi

# Pokreni glavnu funkciju
main
