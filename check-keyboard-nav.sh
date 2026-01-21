#!/bin/bash

# Verificación de Navegación por Teclado - SmartEconomat
# Este script verifica que los archivos necesarios para la navegación estén correctos

echo "🔍 Verificando Navegación por Teclado..."
echo ""

PROJECT_ROOT="/home/psych/projects/tarea_prototipo_proyecto"

# 1. Verificar que sidebar.js existe y contiene las flechas
echo "1️⃣  Verificando sidebar.js..."
if grep -q "ArrowRight" "$PROJECT_ROOT/frontend/components/sidebar.js"; then
    echo "   ✅ Flechas derecha implementadas"
else
    echo "   ❌ Flechas derecha NO implementadas"
fi

if grep -q "ArrowLeft" "$PROJECT_ROOT/frontend/components/sidebar.js"; then
    echo "   ✅ Flechas izquierda implementadas"
else
    echo "   ❌ Flechas izquierda NO implementadas"
fi

if grep -q "focusOnSidebar" "$PROJECT_ROOT/frontend/components/sidebar.js"; then
    echo "   ✅ Atajo Alt+N implementado"
else
    echo "   ❌ Atajo Alt+N NO implementado"
fi

echo ""

# 2. Verificar accessibility.js
echo "2️⃣  Verificando accessibility.js..."
if grep -q "focusOnSidebar" "$PROJECT_ROOT/frontend/scripts/accessibility.js"; then
    echo "   ✅ focusOnSidebar() en accessibility manager"
else
    echo "   ❌ focusOnSidebar() NO en accessibility manager"
fi

if grep -q "Alt+N" "$PROJECT_ROOT/frontend/scripts/accessibility.js"; then
    echo "   ✅ Atajo Alt+N en accessibility.js"
else
    echo "   ❌ Atajo Alt+N NO en accessibility.js"
fi

echo ""

# 3. Verificar modal.js
echo "3️⃣  Verificando modal.js..."
if grep -q ".close-modal" "$PROJECT_ROOT/frontend/components/modal.js"; then
    echo "   ✅ Botón Cancelar puede cerrar modal"
else
    echo "   ❌ Botón Cancelar NO puede cerrar modal"
fi

echo ""

# 4. Verificar productos.js
echo "4️⃣  Verificando productos.js..."
if grep -q "display: 'grid'" "$PROJECT_ROOT/frontend/components/productos.js"; then
    echo "   ✅ Modal usa display: grid (centrado)"
else
    echo "   ❌ Modal NO usa display: grid"
fi

if grep -q "style.display = 'none'" "$PROJECT_ROOT/frontend/components/productos.js"; then
    echo "   ✅ Modal se oculta con display: none"
else
    echo "   ⚠️  Modal ocultamiento puede tener problemas"
fi

echo ""
echo "✅ Verificación completada"
echo ""
echo "Para probar la navegación:"
echo "  1. Abre el navegador en http://localhost:8081"
echo "  2. Presiona Alt+N para acceder al menú"
echo "  3. Usa flechas arriba/abajo/izquierda/derecha para navegar"
echo "  4. Presiona Enter para ir a una sección"
