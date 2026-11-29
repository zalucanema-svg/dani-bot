#!/bin/bash

# Script de actualización automática del bot
# Autor: Dev Gui
# Versión: 1.0.0
# Compatible con: VPS, WSL2 y Termux

set -e 

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

detect_environment() {
    if [ -d "/data/data/com.termux" ]; then
        echo "termux"
    elif grep -qi microsoft /proc/version 2>/dev/null; then
        echo "wsl"
    else
        echo "vps"
    fi
}

ENV_TYPE=$(detect_environment)

if [ "$ENV_TYPE" = "termux" ]; then
    TEMP_DIR="$HOME/.cache/takeshi-bot-update"
    mkdir -p "$TEMP_DIR"
else
    TEMP_DIR="/tmp"
fi

print_color() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

print_header() {
    echo
    print_color $CYAN "=================================="
    print_color $CYAN "$1"
    print_color $CYAN "=================================="
    echo
}

ask_yes_no() {
    local question=$1
    while true; do
        read -p "$(echo -e "${YELLOW}${question} (s/n): ${NC}")" yn
        case $yn in
            [SsYy]* ) return 0;;
            [NnNn]* ) return 1;;
            * ) echo "Por favor, responde s (sí) o n (no).";;
        esac
    done
}

check_dependencies() {
    local missing_deps=()
    
    if ! command -v git &> /dev/null; then
        missing_deps+=("git")
    fi
    
    if ! command -v node &> /dev/null && ! command -v nodejs &> /dev/null; then
        missing_deps+=("nodejs")
    fi
    
    if [ ${#missing_deps[@]} -gt 0 ]; then
        print_color $RED "❌ Dependencias faltantes: ${missing_deps[*]}"
        
        if [ "$ENV_TYPE" = "termux" ]; then
            print_color $YELLOW "💡 Instala con: pkg install ${missing_deps[*]}"
        else
            print_color $YELLOW "💡 Instala primero las dependencias necesarias."
        fi
        exit 1
    fi
}

check_git_repo() {
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        print_color $RED "❌ Error: ¡Este directorio no es un repositorio Git!"
        print_color $YELLOW "💡 Consejo: Ejecuta este script en la carpeta raíz de tu proyecto."
        exit 1
    fi
}

check_package_json() {
    if [ ! -f "package.json" ]; then
        print_color $RED "❌ Error: ¡package.json no encontrado!"
        print_color $YELLOW "💡 Consejo: Ejecuta este script en la carpeta raíz del proyecto donde está el package.json."
        exit 1
    fi
}

get_version() {
    local file=$1
    if [ -f "$file" ]; then
        local node_cmd="node"
        if ! command -v node &> /dev/null && command -v nodejs &> /dev/null; then
            node_cmd="nodejs"
        fi
        
        $node_cmd -pe "JSON.parse(require('fs').readFileSync('$file', 'utf8')).version" 2>/dev/null || echo "no encontrada"
    else
        echo "no encontrada"
    fi
}

check_remote() {
    if ! git remote get-url origin > /dev/null 2>&1; then
        print_color $RED "❌ Error: ¡El remote 'origin' no está configurado!"
        print_color $YELLOW "💡 Configura el remote con: git remote add origin <URL_DEL_REPOSITORIO>"
        exit 1
    fi
}

create_backup() {
    local backup_dir="backup_$(date +%Y%m%d_%H%M%S)"
    print_color $BLUE "📦 Creando copia de seguridad de los cambios locales en: $backup_dir"
    
    mkdir -p "$backup_dir"
    
    git status --porcelain | while read status file; do
        if [[ "$status" == " M" ]] || [[ "$status" == "M " ]] || [[ "$status" == "MM" ]]; then
            mkdir -p "$backup_dir/$(dirname "$file")" 2>/dev/null || true
            cp "$file" "$backup_dir/$file" 2>/dev/null || true
            print_color $GREEN "  ✅ Copia de seguridad creada para: $file"
        fi
    done
    
    echo "backup_dir=$backup_dir" > .update_backup_info
    print_color $GREEN "✅ ¡Copia de seguridad completada!"
}

show_file_differences() {
    print_color $BLUE "🔍 Verificando las diferencias entre tu bot y el oficial..."
    
    git fetch origin
    
    local current_branch=$(git branch --show-current)
    local remote_branch="origin/$current_branch"
    
    if ! git show-ref --verify --quiet refs/remotes/$remote_branch; then
        print_color $YELLOW "⚠️  No se encontró la rama remota '$remote_branch'. Usando origin/main u origin/master..."
        if git show-ref --verify --quiet refs/remotes/origin/main; then
            remote_branch="origin/main"
        elif git show-ref --verify --quiet refs/remotes/origin/master; then
            remote_branch="origin/master"
        else
            print_color $RED "❌ ¡No se pudo encontrar una rama remota válida!"
            exit 1
        fi
    fi
    
    echo "remote_branch=$remote_branch" >> .update_backup_info
    
    local new_files=$(git diff --name-only HEAD..$remote_branch --diff-filter=A)
    if [ ! -z "$new_files" ]; then
        print_color $GREEN "📁 Archivos NUEVOS que se descargarán:"
        echo "$new_files" | while read file; do
            print_color $GREEN "  + $file"
        done
        echo
    fi
    
    local deleted_files=$(git diff --name-only HEAD..$remote_branch --diff-filter=D)
    if [ ! -z "$deleted_files" ]; then
        print_color $RED "🗑️ Archivos que fueron ELIMINADOS en el bot oficial:"
        echo "$deleted_files" | while read file; do
            print_color $RED "  - $file"
        done
        echo
        if ask_yes_no "⚠️  ¿Deseas ELIMINAR también estos archivos localmente?"; then
            echo "delete_files=yes" >> .update_backup_info
        else
            echo "delete_files=no" >> .update_backup_info
        fi
        echo
    fi
    
    local modified_files=$(git diff --name-only HEAD..$remote_branch --diff-filter=M)
    if [ ! -z "$modified_files" ]; then
        print_color $YELLOW "✏️ Archivos MODIFICADOS que se actualizarán:"
        echo "$modified_files" | while read file; do
            print_color $YELLOW "  ~ $file"
        done
        echo
    fi
    
    local conflicted_files=""
    if [ ! -z "$modified_files" ]; then
        echo "$modified_files" | while read file; do
            if git diff --quiet HEAD "$file" 2>/dev/null; then
                continue
            else
                echo "$file" >> .potential_conflicts
            fi
        done
        
        if [ -f .potential_conflicts ]; then
            conflicted_files=$(cat .potential_conflicts)
            rm .potential_conflicts
        fi
    fi
    
    if [ ! -z "$conflicted_files" ]; then
        print_color $PURPLE "⚠️  ATENCIÓN: Los siguientes archivos fueron modificados TANTO localmente COMO remotamente:"
        echo "$conflicted_files" | while read file; do
            print_color $PURPLE "  ⚠️  $file"
        done
        print_color $YELLOW "🔧 Se usará la estrategia de merge para intentar fusionar automáticamente."
        echo
    fi
}

apply_updates() {
    source .update_backup_info
    
    print_color $BLUE "🔄 Aplicando actualizaciones..."
    
    git config pull.rebase false 2>/dev/null || true
    
    local merge_strategy="ort"
    if ! git merge -s ort --help &> /dev/null; then
        merge_strategy="recursive"
        print_color $YELLOW "ℹ️  Usando la estrategia 'recursive' (versión antigua de Git)"
    fi
    
    print_color $YELLOW "🔧 Usando la estrategia de merge '$merge_strategy' para fusionar los cambios..."
    
    if git merge -X $merge_strategy $remote_branch --no-commit --no-ff 2>/dev/null; then
        print_color $GREEN "✅ ¡Fusión automática realizada correctamente!"
        
        if [[ "${delete_files:-no}" == "yes" ]]; then
            git diff --name-only HEAD..$remote_branch --diff-filter=D | while read file; do
                if [ -f "$file" ]; then
                    rm "$file"
                    git add "$file"
                    print_color $GREEN "  🗑️ Archivo eliminado: $file"
                fi
            done
        fi
        
        git commit -m "🤖 Actualización automática mediante el script update.sh" 2>/dev/null || {
            print_color $YELLOW "ℹ️ No hay cambios para confirmar (ya estaba actualizado)"
        }
        
    else
        print_color $RED "❌ ¡No se pudo realizar la fusión automática!"
        
        git merge --abort 2>/dev/null || true
        
        print_color $YELLOW "🔍 Verificando archivos con conflictos..."
        
        local conflicted=$(git diff --name-only HEAD $remote_branch)
        
        print_color $RED "⚠️  Los siguientes archivos tienen conflictos que deben resolverse manualmente:"
        echo "$conflicted" | while read file; do
            print_color $RED "  ⚠️  $file"
        done
        
        echo
        print_color $YELLOW "💡 Qué hacer ahora:"
        print_color $YELLOW "  1. Aceptar TODOS los cambios del repositorio oficial (sobrescribir lo local)"
        print_color $YELLOW "  2. Mantener TODOS los cambios locales (ignorar el repositorio oficial)" 
        print_color $YELLOW "  3. Resolver los conflictos manualmente después"
        echo
        
        echo "Elige una opción:"
        echo "1) Aceptar todo del bot oficial (CUIDADO: ¡sobrescribirá tus cambios!)"
        echo "2) Mantener todo lo local (no se actualizará)"
        echo "3) Cancelar y resolver manualmente"
        
        read -p "Opción (1-3): " choice
        
        case $choice in
            1)
                print_color $YELLOW "⚠️  ATENCIÓN: ¡Tus cambios locales se PERDERÁN!"
                if ask_yes_no "¿Estás SEGURO de que quieres continuar?"; then
                    git reset --hard $remote_branch
                    print_color $GREEN "✅ ¡Repositorio actualizado con la versión remota!"
                else
                    print_color $BLUE "ℹ️ Operación cancelada."
                    return 1
                fi
                ;;
            2)
                print_color $BLUE "ℹ️ Manteniendo los cambios locales. El repositorio no se actualizó."
                return 1
                ;;
            3)
                print_color $BLUE "ℹ️ Operación cancelada. Resuelve los conflictos manualmente."
                print_color $YELLOW "💡 Usa: git merge $remote_branch"
                return 1
                ;;
            *)
                print_color $RED "❌ ¡Opción inválida!"
                return 1
                ;;
        esac
    fi
}

cleanup() {
    rm -f .update_backup_info .potential_conflicts
}

main() {
    print_header "🤖 SCRIPT DE ACTUALIZACIÓN TAKESHI BOT"
    
    case $ENV_TYPE in
        termux)
            print_color $CYAN "📱 Entorno: Termux (Android)"
            ;;
        wsl)
            print_color $CYAN "🐧 Entorno: WSL2 (Windows Subsystem for Linux)"
            ;;
        vps)
            print_color $CYAN "🖥️  Entorno: VPS/Linux"
            ;;
    esac
    echo
    
    print_color $BLUE "🔍 Verificando dependencias..."
    check_dependencies
    
    print_color $BLUE "🔍 Verificando entorno..."
    check_git_repo
    check_package_json
    check_remote
    
    print_color $CYAN "📊 INFORMACIÓN DE VERSIÓN:"
    local local_version=$(get_version "package.json")
    
    git fetch origin 2>/dev/null || {
        print_color $RED "❌ ¡Error al conectar con el repositorio oficial!"
        print_color $YELLOW "💡 Verifica tu conexión a internet y los permisos del repositorio."
        exit 1
    }
    
    local current_branch=$(git branch --show-current)
    local remote_branch="origin/$current_branch"
    
    if ! git show-ref --verify --quiet refs/remotes/$remote_branch; then
        if git show-ref --verify --quiet refs/remotes/origin/main; then
            remote_branch="origin/main"
        elif git show-ref --verify --quiet refs/remotes/origin/master; then
            remote_branch="origin/master"
        fi
    fi
    
    local remote_version="no encontrada"
    local remote_package="$TEMP_DIR/remote_package_$$.json"
    if git show $remote_branch:package.json > "$remote_package" 2>/dev/null; then
        remote_version=$(get_version "$remote_package")
        rm -f "$remote_package"
    fi
    
    print_color $([ "$local_version" = "$remote_version" ] && echo $GREEN || echo $RED) "  📦 Tu versión:     $local_version"
    print_color $GREEN "  🌐 Versión oficial: $remote_version"
    echo
    
    if ! git diff-index --quiet HEAD --; then
        print_color $YELLOW "⚠️   ¡Tienes cambios locales sin guardar!"
        if ask_yes_no "¿Deseas crear una copia de seguridad de tus cambios antes de continuar?"; then
            create_backup
        fi
        echo
    fi
    
    if git diff --quiet HEAD $remote_branch 2>/dev/null; then
        print_color $GREEN "✅ ¡Tu bot ya está ACTUALIZADO!"
        print_color $BLUE "ℹ️  No hay nada que descargar."
        cleanup
        exit 0
    fi
    
    show_file_differences
    
    if ask_yes_no "🚀 ¿Deseas APLICAR todas estas actualizaciones?"; then
        apply_updates
        
        if [ $? -eq 0 ]; then
            print_color $GREEN "✅ ¡ACTUALIZACIÓN COMPLETADA CORRECTAMENTE!"
            
            local new_version=$(get_version "package.json")
            if [ "$new_version" != "$local_version" ]; then
                print_color $CYAN "🎉 Versión actualizada: $local_version → $new_version"
            fi
            
            print_color $YELLOW "💡 PRÓXIMOS PASOS:"
            print_color $YELLOW "  1. Verifica que todo esté funcionando correctamente"
            if [ "$ENV_TYPE" = "termux" ]; then
                print_color $YELLOW "  2. Ejecuta 'npm install' si hay nuevas dependencias"
            else
                print_color $YELLOW "  2. Ejecuta 'npm install' si hay nuevas dependencias"
            fi
            print_color $YELLOW "  3. Reinicia el bot si es necesario"
            
            if [ -f .update_backup_info ]; then
                source .update_backup_info
                if [ ! -z "${backup_dir:-}" ] && [ -d "$backup_dir" ]; then
                    print_color $BLUE "📦 Copia de seguridad de tus cambios guardada en: $backup_dir"
                fi
            fi
        else
            print_color $RED "❌ La actualización no se completó."
            print_color $YELLOW "💡 Revisa los errores anteriores e inténtalo de nuevo."
        fi
    else
        print_color $BLUE "ℹ️  Actualización cancelada por el usuario."
    fi
    
    cleanup
    print_color $CYAN "🏁 ¡Script finalizado!"
}

trap cleanup EXIT INT TERM

main "$@"
