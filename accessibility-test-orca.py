#!/usr/bin/env python3
"""
Script de prueba de accesibilidad para SmartEconomat
Utiliza análisis estático del HTML y validación de WCAG 2.1
"""

import subprocess
import re
import requests
from urllib.parse import urljoin
from html.parser import HTMLParser
import json

class AccessibilityChecker(HTMLParser):
    """Analizador de accesibilidad de HTML"""
    
    def __init__(self):
        super().__init__()
        self.issues = []
        self.page_title = None
        self.headings = []
        self.buttons = []
        self.form_fields = []
        self.images = []
        self.links = []
        self.aria_labels = []
        self.focus_visible = []
        self.lang_attribute = None
        self.in_title = False
        
    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        
        if tag == 'html':
            self.lang_attribute = attrs_dict.get('lang')
            
        elif tag == 'title':
            self.in_title = True
            
        elif tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            self.headings.append({
                'level': tag,
                'id': attrs_dict.get('id'),
                'aria_label': attrs_dict.get('aria-label')
            })
            
        elif tag == 'button':
            self.buttons.append({
                'type': attrs_dict.get('type', 'button'),
                'aria_label': attrs_dict.get('aria-label'),
                'aria_labelledby': attrs_dict.get('aria-labelledby'),
                'title': attrs_dict.get('title'),
                'tabindex': attrs_dict.get('tabindex'),
                'onkeydown': attrs_dict.get('onkeydown')
            })
            
        elif tag in ['input', 'textarea', 'select']:
            self.form_fields.append({
                'type': tag,
                'input_type': attrs_dict.get('type'),
                'id': attrs_dict.get('id'),
                'aria_label': attrs_dict.get('aria-label'),
                'aria_labelledby': attrs_dict.get('aria-labelledby'),
                'required': 'required' in attrs_dict,
                'placeholder': attrs_dict.get('placeholder')
            })
            
        elif tag == 'img':
            self.images.append({
                'src': attrs_dict.get('src'),
                'alt': attrs_dict.get('alt', ''),
                'aria_label': attrs_dict.get('aria-label')
            })
            
        elif tag == 'a':
            self.links.append({
                'href': attrs_dict.get('href'),
                'aria_label': attrs_dict.get('aria-label'),
                'title': attrs_dict.get('title')
            })
            
        elif tag in ['input', 'button', 'a', 'textarea']:
            if 'focus' in str(attrs_dict.get('class', '')):
                self.focus_visible.append(tag)
    
    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
    
    def handle_data(self, data):
        if self.in_title and data.strip():
            self.page_title = data.strip()

def test_url(url):
    """Prueba accesibilidad de una URL"""
    print(f"\n🔍 Analizando: {url}")
    print("=" * 60)
    
    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        
        checker = AccessibilityChecker()
        checker.feed(response.text)
        
        # Reporte
        report = {
            'url': url,
            'status': response.status_code,
            'title': checker.page_title,
            'lang': checker.lang_attribute,
            'accessibility_issues': [],
            'recommendations': [],
            'score': 100
        }
        
        # Validaciones
        if not checker.lang_attribute:
            report['accessibility_issues'].append("❌ Falta atributo 'lang' en <html>")
            report['score'] -= 10
        else:
            print(f"✅ Idioma especificado: {checker.lang_attribute}")
        
        if not checker.page_title:
            report['accessibility_issues'].append("❌ Falta <title> en la página")
            report['score'] -= 15
        else:
            print(f"✅ Página tiene título: '{checker.page_title}'")
        
        if not checker.headings:
            report['accessibility_issues'].append("⚠️  No hay encabezados (headings)")
            report['score'] -= 5
        else:
            print(f"✅ Encabezados encontrados: {len(checker.headings)}")
        
        if checker.images:
            missing_alt = sum(1 for img in checker.images if not img['alt'] and not img['aria_label'])
            if missing_alt > 0:
                report['accessibility_issues'].append(f"❌ {missing_alt} imágenes sin atributo 'alt'")
                report['score'] -= min(missing_alt * 2, 10)
            else:
                print(f"✅ Todas las {len(checker.images)} imágenes tienen texto alternativo")
        
        if checker.buttons:
            unlabeled_buttons = sum(1 for btn in checker.buttons 
                                   if not btn['aria_label'] and not btn['title'])
            if unlabeled_buttons > 0:
                report['accessibility_issues'].append(f"⚠️  {unlabeled_buttons} botones sin etiqueta accesible")
                report['score'] -= 5
            
            keyboard_support = sum(1 for btn in checker.buttons if btn['onkeydown'])
            if keyboard_support > 0:
                print(f"✅ {keyboard_support} botones con soporte de teclado")
        
        if checker.form_fields:
            print(f"✅ Campos de formulario encontrados: {len(checker.form_fields)}")
            for field in checker.form_fields:
                if not (field['aria_label'] or field['aria_labelledby']) and field['type'] != 'input':
                    report['recommendations'].append(f"Considera agregar etiqueta accesible al campo {field['type']}")
        
        if not checker.focus_visible:
            report['recommendations'].append("Verifica que los estilos de :focus sean visibles")
        
        # Mostrar reporte
        print(f"\n📊 PUNTUACIÓN DE ACCESIBILIDAD: {report['score']}/100")
        
        if report['accessibility_issues']:
            print("\n⚠️  PROBLEMAS ENCONTRADOS:")
            for issue in report['accessibility_issues']:
                print(f"  {issue}")
        
        if report['recommendations']:
            print("\n💡 RECOMENDACIONES:")
            for rec in report['recommendations']:
                print(f"  • {rec}")
        
        print("\n📈 ESTADÍSTICAS:")
        print(f"  • Encabezados: {len(checker.headings)}")
        print(f"  • Imágenes: {len(checker.images)}")
        print(f"  • Botones: {len(checker.buttons)}")
        print(f"  • Campos de formulario: {len(checker.form_fields)}")
        print(f"  • Enlaces: {len(checker.links)}")
        
        return report
        
    except Exception as e:
        print(f"❌ Error al acceder a {url}: {e}")
        return None

def main():
    """Ejecuta pruebas de accesibilidad"""
    print("\n" + "=" * 60)
    print("🎯 PRUEBAS DE ACCESIBILIDAD - SmartEconomat")
    print("=" * 60)
    
    base_url = "http://localhost:8081"
    pages = [
        "/",  # Dashboard/Login
        "/login",
        "/dashboard",
        "/productos",
        "/recepcion",
        "/inventario",
        "/pedidos",
        "/recetas",
        "/proveedores",
        "/usuarios",
        "/incidencias"
    ]
    
    results = []
    for page in pages:
        url = urljoin(base_url, page)
        result = test_url(url)
        if result:
            results.append(result)
        print()
    
    # Resumen final
    if results:
        avg_score = sum(r['score'] for r in results) / len(results)
        print("=" * 60)
        print(f"📋 RESUMEN GENERAL")
        print("=" * 60)
        print(f"Páginas analizadas: {len(results)}")
        print(f"Puntuación promedio: {avg_score:.1f}/100")
        
        if avg_score >= 80:
            print("✅ La aplicación tiene buen nivel de accesibilidad")
        elif avg_score >= 60:
            print("⚠️  La aplicación necesita mejoras de accesibilidad")
        else:
            print("❌ La aplicación requiere revisión significativa de accesibilidad")
        
        # Guardar reporte
        with open('/home/psych/projects/tarea_prototipo_proyecto/accessibility-report.json', 'w') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        print(f"\n💾 Reporte guardado en: accessibility-report.json")

if __name__ == "__main__":
    main()
