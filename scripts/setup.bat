@echo off
echo 🚀 Configuration de l'application UDM Mutuelle Vote
echo ==================================================

REM Vérifier si Node.js est installé
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installé. Veuillez l'installer d'abord.
    pause
    exit /b 1
)

REM Vérifier si npm est installé
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm n'est pas installé. Veuillez l'installer d'abord.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo ✅ Node.js %NODE_VERSION% détecté
echo ✅ npm %NPM_VERSION% détecté

REM Installer les dépendances
echo.
echo 📦 Installation des dépendances...
call npm install

if %errorlevel% neq 0 (
    echo ❌ Erreur lors de l'installation des dépendances
    pause
    exit /b 1
)

REM Vérifier si le fichier .env existe
if not exist .env (
    echo.
    echo ⚙️  Création du fichier .env...
    copy .env.example .env >nul
    echo ✅ Fichier .env créé à partir de .env.example
    echo ⚠️  IMPORTANT: Modifiez le fichier .env avec vos paramètres
) else (
    echo ✅ Fichier .env existant
)

REM Générer le client Prisma
echo.
echo 🔧 Génération du client Prisma...
call npx prisma generate

if %errorlevel% neq 0 (
    echo ❌ Erreur lors de la génération du client Prisma
    pause
    exit /b 1
)

REM Proposer de créer la base de données
echo.
set /p MIGRATE="🗄️  Voulez-vous créer/migrer la base de données maintenant? (y/N): "
if /i "%MIGRATE%"=="y" (
    echo 📊 Création des migrations...
    call npx prisma migrate dev --name init
    
    if %errorlevel% equ 0 (
        echo ✅ Base de données migrée avec succès
        
        REM Proposer le seeding
        echo.
        set /p SEED="🌱 Voulez-vous ajouter des données d'exemple? (y/N): "
        if /i "%SEED%"=="y" (
            call npm run db:seed
            if %errorlevel% equ 0 (
                echo ✅ Données d'exemple ajoutées
            ) else (
                echo ⚠️  Erreur lors du seeding (non critique)
            )
        )
    ) else (
        echo ❌ Erreur lors de la migration
        echo    Vérifiez votre DATABASE_URL et que PostgreSQL est accessible
    )
)

echo.
echo 🎉 Configuration terminée!
echo.
echo 📋 Prochaines étapes:
echo    1. Modifiez le fichier .env avec vos paramètres
echo    2. Lancez l'application: npm run dev
echo    3. Ouvrez http://localhost:3000
echo    4. Admin: http://localhost:3000/admin (admin / [ADMIN_PASSWORD])
echo.
echo 📚 Documentation:
echo    - README.md : Guide complet
echo    - docs/api-examples.md : Exemples d'API
echo    - docs/security-monitoring.md : Sécurité
echo.
echo 🐳 Alternative Docker:
echo    docker-compose up -d
echo.

pause