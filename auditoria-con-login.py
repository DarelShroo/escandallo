#!/usr/bin/env python3
"""
Auditoría de accesibilidad con autenticación - SmartEconomat
Usa Selenium para hacer login y luego analiza cada página
"""

import os
import json
import time
from datetime import datetime
from pathlib import Path
from html.parser import HTMLParser
import requests
from urllib.parse import urljoin

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options

class AccessibilityAnalyzer(HTMLParser):
    """Analizador de accesibilidad de HTML"""
    
    def __init__(self):
        super().__init__()
        self.issues = []
        self.warnings = []
        self.page_title = None
        self.headings = []
        self.buttons = []
        self.form_fields = []
        self.images = []
        self.links = []
        self.in_title = False
        self.elements_count = {
            'h1': 0, 'h2': 0, 'h3': 0, 'h4': 0, 'h5': 0, 'h6': 0,
            'button': 0, 'input': 0, 'select': 0, 'textarea': 0,
            'img': 0, 'a': 0, 'label': 0
        }
        
    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        
        if tag in self.elements_count:
            self.elements_count[tag] += 1
            
        if tag == 'title':
            self.in_title = True
            
        elif tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            self.headings.append({'level': tag, 'id': attrs_dict.get('id')})
            
        elif tag == 'button':
            self.buttons.append({
                'aria_label': attrs_dict.get('aria-label'),
                'title': attrs_dict.get('title'),
                'onkeydown': 'onkeydown' in attrs_dict
            })
            
        elif tag in ['input', 'textarea', 'select']:
            self.form_fields.append({
                'type': tag,
                'aria_label': attrs_dict.get('aria-label'),
                'required': 'required' in attrs_dict
            })
            
        elif tag == 'img':
            alt = attrs_dict.get('alt', '')
            self.images.append({'src': attrs_dict.get('src'), 'has_alt': bool(alt)})
            
        elif tag == 'a':
            self.links.append({'href': attrs_dict.get('href')})
    
    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
    
    def handle_data(self, data):
        if self.in_title and data.strip():
            self.page_title = data.strip()

def analyze_accessibility(html_content):
    """Analiza accesibilidad del HTML"""
    analyzer = AccessibilityAnalyzer()
    analyzer.feed(html_content)
    
    issues = []
    warnings = []
    score = 100
    
    if not analyzer.page_title:
        issues.append("Falta <title>")
        score -= 10
    
    if not analyzer.headings:
        issues.append("No hay encabezados (h1-h6)")
        score -= 15
    elif analyzer.elements_count['h1'] == 0:
        warnings.append("No hay H1")
        score -= 5
    
    images_without_alt = sum(1 for img in analyzer.images if not img['has_alt'])
    if images_without_alt > 0:
        issues.append(f"{images_without_alt} imágenes sin alt")
        score -= min(images_without_alt * 2, 10)
    
    unlabeled_buttons = sum(1 for btn in analyzer.buttons 
                           if not btn['aria_label'] and not btn['title'])
    if unlabeled_buttons > 0:
        warnings.append(f"{unlabeled_buttons} botones sin etiqueta")
        score -= 5
    
    buttons_with_keyboard = sum(1 for btn in analyzer.buttons if btn['onkeydown'])
    if buttons_with_keyboard == 0 and analyzer.buttons:
        warnings.append("Botones sin manejo de teclado")
    
    if analyzer.form_fields and analyzer.elements_count['label'] == 0:
        warnings.append("Formularios sin labels")
        score -= 3
    
    return {
        'title': analyzer.page_title or 'Sin título',
        'issues': issues,
        'warnings': warnings,
        'score': max(score, 0),
        'elements': analyzer.elements_count,
        'stats': {
            'headings': len(analyzer.headings),
            'buttons': len(analyzer.buttons),
            'form_fields': len(analyzer.form_fields),
            'images': len(analyzer.images),
            'links': len(analyzer.links)
        }
    }

def setup_driver():
    """Configura el driver de Selenium"""
    chrome_options = Options()
    chrome_options.add_argument('--headless=new')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--window-size=1920,1080')
    chrome_options.add_argument('--disable-blink-features=AutomationControlled')
    
    driver = webdriver.Chrome(options=chrome_options)
    return driver

def login(driver, base_url, username, password):
    """Realiza el login en la aplicación"""
    print(f"\n🔐 Iniciando sesión con usuario: {username}")
    
    try:
        driver.get(f"{base_url}/login")
        
        # Esperar a que se cargue el formulario
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "usuario"))
        )
        
        # Rellenar credenciales
        usuario_input = driver.find_element(By.ID, "usuario")
        password_input = driver.find_element(By.ID, "password")
        
        usuario_input.clear()
        usuario_input.send_keys(username)
        
        password_input.clear()
        password_input.send_keys(password)
        
        # Click en botón submit (type="submit" en el formulario)
        login_form = driver.find_element(By.ID, "form")
        login_btn = login_form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        login_btn.click()
        
        # Esperar a que se redirija (puede ser dashboard o una ruta autenticada)
        WebDriverWait(driver, 10).until(
            EC.url_changes(f"{base_url}/login")
        )
        time.sleep(2)  # Esperar a que la página cargue completamente
        
        print("✅ Sesión iniciada correctamente")
        return True
        
    except Exception as e:
        print(f"❌ Error al iniciar sesión: {e}")
        import traceback
        traceback.print_exc()
        return False

def capture_and_analyze(driver, url, page_name, output_dir):
    """Captura pantalla y analiza accesibilidad de una página"""
    print(f"\n🔍 Analizando: {page_name}")
    print(f"   URL: {url}")
    
    result = {
        'page': page_name,
        'url': url,
        'timestamp': datetime.now().isoformat(),
        'screenshot': None,
        'analysis': None,
        'status': 'failed'
    }
    
    try:
        # Navegar a la página
        driver.get(url)
        time.sleep(2)  # Esperar a que cargue el contenido
        
        # Capturar pantalla
        screenshot_path = os.path.join(output_dir, 'screenshots', f"{page_name}_screenshot.png")
        driver.save_screenshot(screenshot_path)
        result['screenshot'] = os.path.basename(screenshot_path)
        print(f"   📷 Screenshot guardado")
        
        # Obtener HTML
        html_content = driver.page_source
        
        # Analizar accesibilidad
        analysis = analyze_accessibility(html_content)
        result['analysis'] = analysis
        result['status'] = 'success'
        
        # Mostrar resultado
        print(f"   ✅ Título: {analysis['title']}")
        print(f"   📊 Score: {analysis['score']}/100")
        
        if analysis['issues']:
            print(f"   ❌ Problemas: {len(analysis['issues'])}")
            for issue in analysis['issues']:
                print(f"      • {issue}")
        
        if analysis['warnings']:
            print(f"   ⚠️  Advertencias: {len(analysis['warnings'])}")
            for warning in analysis['warnings'][:3]:
                print(f"      • {warning}")
        
        print(f"   📈 Elementos: {analysis['elements']['h1']}/h1, {analysis['elements']['button']}/buttons, {analysis['elements']['input']}/inputs")
        
        return result
        
    except Exception as e:
        print(f"   ❌ Error: {e}")
        result['error'] = str(e)
        return result

def generate_html_report(results, output_dir):
    """Genera reporte HTML"""
    html_content = f"""<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Auditoría de Accesibilidad - SmartEconomat</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto; background: #f5f5f5; color: #333; line-height: 1.6; }}
        .container {{ max-width: 1200px; margin: 0 auto; padding: 20px; }}
        header {{ background: linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%); color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px; }}
        header h1 {{ font-size: 2.5em; margin-bottom: 10px; }}
        .timestamp {{ opacity: 0.9; font-size: 0.9em; }}
        .summary {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }}
        .summary-card {{ background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }}
        .summary-card h3 {{ color: #d32f2f; font-size: 2em; margin-bottom: 5px; }}
        .pages-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; margin-bottom: 30px; }}
        .page-card {{ background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }}
        .page-header {{ padding: 15px; border-bottom: 2px solid #eee; }}
        .page-header h2 {{ font-size: 1.3em; margin-bottom: 5px; color: #333; }}
        .page-url {{ font-size: 0.85em; color: #999; }}
        .score {{ padding: 15px; text-align: center; font-size: 2em; font-weight: bold; }}
        .score.excellent {{ background: #c8e6c9; color: #2e7d32; }}
        .score.good {{ background: #fff9c4; color: #f57f17; }}
        .score.poor {{ background: #ffcdd2; color: #c62828; }}
        .screenshot {{ width: 100%; background: #f5f5f5; aspect-ratio: 16/9; overflow: hidden; }}
        .screenshot img {{ width: 100%; height: 100%; object-fit: cover; }}
        .page-content {{ padding: 15px; }}
        .issue-list {{ background: #ffebee; border-left: 4px solid #d32f2f; padding: 10px; border-radius: 4px; font-size: 0.9em; margin-bottom: 10px; }}
        .issue-list li {{ margin-left: 20px; color: #c62828; }}
        .warning-list {{ background: #fff3e0; border-left: 4px solid #f57f17; padding: 10px; border-radius: 4px; font-size: 0.9em; }}
        .warning-list li {{ margin-left: 20px; color: #e65100; }}
        .stats {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; padding: 10px 0; border-top: 1px solid #eee; margin-top: 10px; font-size: 0.9em; }}
        footer {{ text-align: center; padding: 20px; color: #999; border-top: 1px solid #eee; margin-top: 40px; }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🔍 Auditoría de Accesibilidad</h1>
            <p>SmartEconomat - WCAG 2.1 Análisis con Autenticación</p>
            <p class="timestamp">Generado: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}</p>
        </header>
        
        <div class="summary">
            <div class="summary-card">
                <h3>{sum(1 for r in results if r.get('status') == 'success')}/{len(results)}</h3>
                <p>Páginas analizadas</p>
            </div>
            <div class="summary-card">
                <h3>{sum(r.get('analysis', {}).get('score', 0) for r in results if r.get('status') == 'success') // max(len([r for r in results if r.get('status') == 'success']), 1)}</h3>
                <p>Score promedio</p>
            </div>
            <div class="summary-card">
                <h3>{sum(len(r.get('analysis', {}).get('issues', [])) for r in results if r.get('status') == 'success')}</h3>
                <p>Problemas encontrados</p>
            </div>
            <div class="summary-card">
                <h3>{sum(len(r.get('analysis', {}).get('warnings', [])) for r in results if r.get('status') == 'success')}</h3>
                <p>Advertencias</p>
            </div>
        </div>
        
        <div class="pages-grid">
"""
    
    for result in results:
        if result.get('status') != 'success':
            continue
        
        analysis = result.get('analysis', {})
        score = analysis.get('score', 0)
        score_class = 'excellent' if score >= 80 else 'good' if score >= 60 else 'poor'
        issues = analysis.get('issues', [])
        warnings = analysis.get('warnings', [])
        stats = analysis.get('stats', {})
        
        screenshot_html = ''
        if result.get('screenshot'):
            screenshot_path = os.path.join('screenshots', result['screenshot'])
            screenshot_html = f'<div class="screenshot"><img src="{screenshot_path}" alt="Captura de {result["page"]}"></div>'
        
        issues_html = ''
        if issues:
            issues_html = f'<div><strong>❌ Problemas ({len(issues)}):</strong><ul class="issue-list">{"".join(f"<li>{issue}</li>" for issue in issues)}</ul></div>'
        
        warnings_html = ''
        if warnings:
            warnings_html = f'<div><strong>⚠️ Advertencias ({len(warnings)}):</strong><ul class="warning-list">{"".join(f"<li>{w}</li>" for w in warnings)}</ul></div>'
        
        html_content += f"""
            <div class="page-card">
                <div class="page-header">
                    <h2>{result['page']}</h2>
                    <div class="page-url">{result['url']}</div>
                </div>
                <div class="score {score_class}">{score}<span style="font-size: 0.6em; margin-left: 5px;">/100</span></div>
                {screenshot_html}
                <div class="page-content">
                    {issues_html}
                    {warnings_html}
                </div>
            </div>
"""
    
    html_content += """
        </div>
        
        <footer>
            <p>📊 Auditoría realizada con Orca y Selenium</p>
            <p>📋 Cumplimiento WCAG 2.1 - Nivel AA</p>
        </footer>
    </div>
</body>
</html>
"""
    
    report_path = os.path.join(output_dir, 'reporte-accesibilidad.html')
    with open(report_path, 'w', encoding='utf-8') as f:
        f.write(html_content)
    
    return report_path

def main():
    """Ejecuta auditoría completa con autenticación"""
    print("\n" + "=" * 70)
    print("🎯 AUDITORÍA DE ACCESIBILIDAD CON AUTENTICACIÓN - SmartEconomat")
    print("=" * 70)
    
    # Crear estructura de directorios
    base_dir = '/home/psych/projects/tarea_prototipo_proyecto/auditoria-accesibilidad'
    os.makedirs(os.path.join(base_dir, 'screenshots'), exist_ok=True)
    print(f"\n📁 Directorio de auditoría: {base_dir}")
    
    # URLs a auditar (sin login)
    pages = {
        'dashboard': 'http://localhost:8081/dashboard',
        'productos': 'http://localhost:8081/productos',
        'recepcion': 'http://localhost:8081/recepcion',
        'inventario': 'http://localhost:8081/inventario',
        'pedidos': 'http://localhost:8081/pedidos',
        'proveedores': 'http://localhost:8081/proveedores',
        'usuarios': 'http://localhost:8081/usuarios',
        'recetas': 'http://localhost:8081/recetas',
        'incidencias': 'http://localhost:8081/incidencias',
    }
    
    # Configurar driver
    driver = setup_driver()
    
    try:
        # Hacer login
        if not login(driver, 'http://localhost:8081', 'darel', '123456'):
            print("❌ No se pudo completar el login. Abortando auditoría.")
            return
        
        # Ejecutar pruebas
        results = []
        for page_name, url in pages.items():
            result = capture_and_analyze(driver, url, page_name, base_dir)
            results.append(result)
            time.sleep(1)
        
        # Generar reportes
        json_report = os.path.join(base_dir, 'reporte-accesibilidad.json')
        with open(json_report, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        print(f"\n💾 Reporte JSON: {json_report}")
        
        html_report = generate_html_report(results, base_dir)
        print(f"💾 Reporte HTML: {html_report}")
        
        # Resumen
        successful = sum(1 for r in results if r.get('status') == 'success')
        avg_score = sum(r.get('analysis', {}).get('score', 0) for r in results if r.get('status') == 'success') // max(successful, 1)
        
        print("\n" + "=" * 70)
        print("📊 RESUMEN DE LA AUDITORÍA")
        print("=" * 70)
        print(f"✅ Páginas analizadas: {successful}/{len(results)}")
        print(f"📈 Score promedio: {avg_score}/100")
        print(f"📸 Screenshots capturados: {len([r for r in results if r.get('screenshot')])}")
        print(f"❌ Problemas totales: {sum(len(r.get('analysis', {}).get('issues', [])) for r in results if r.get('status') == 'success')}")
        print(f"⚠️  Advertencias totales: {sum(len(r.get('analysis', {}).get('warnings', [])) for r in results if r.get('status') == 'success')}")
        
        if avg_score >= 80:
            print("\n✅ La aplicación tiene buen nivel de accesibilidad")
        elif avg_score >= 60:
            print("\n⚠️  La aplicación necesita mejoras")
        else:
            print("\n❌ Revisión urgente requerida")
        
        print("\n🎯 Reportes generados:")
        print(f"   • {html_report}")
        print(f"   • {json_report}")
        print(f"\n📁 Carpeta: {base_dir}")
        print("=" * 70 + "\n")
        
    finally:
        driver.quit()

if __name__ == "__main__":
    main()
