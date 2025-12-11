import json
import urllib.request
import urllib.parse
import urllib.error
import time
import random
from datetime import datetime, timedelta

BACKEND_URL = "http://localhost:3000"
OFF_SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl"

# --- Constants & Data ---

PROVIDERS = [
    {"nombre": "Distribuciones Garcia", "contacto": "Juan Garcia", "telefono": "600111222"},
    {"nombre": "Alimentos del Sur", "contacto": "Maria Lopez", "telefono": "600333444"},
    {"nombre": "Logistica Norte", "contacto": "Pedro Martinez", "telefono": "600555666"},
    {"nombre": "Importaciones Globales", "contacto": "Ana Rodriguez", "telefono": "600777888"},
    {"nombre": "Suministros Central", "contacto": "Luis Sanchez", "telefono": "600999000"}
]

USERS = [
    {"nombre": "Admin User", "username": "admin", "email": "admin@example.com", "password": "123456", "rol": "admin"},
    {"nombre": "Chef User", "username": "chef", "email": "chef@example.com", "password": "123456", "rol": "profesor"},
    {"nombre": "Darel", "username": "darel", "email": "darel@example.com", "password": "123456", "rol": "alumno"},
    {"nombre": "Root User", "username": "root", "email": "root@example.com", "password": "123456", "rol": "admin"}
]

TYPE_MAPPING = {
    "en:plant-based-foods-and-beverages": "verdura",
    "en:fruits-and-vegetables-based-foods": "verdura",
    "en:vegetables-based-foods": "verdura",
    "en:fruits-based-foods": "fruta",
    "en:meats": "carne",
    "en:seafood": "pescado",
    "en:fishes": "pescado",
    "en:dairies": "lacteo",
    "en:cheeses": "lacteo",
    "en:milks": "lacteo",
    "en:eggs": "huevo",
    "en:cereals-and-potatoes": "cereal",
    "en:legumes": "legumbre",
    "en:nuts": "fruto_seco",
    "en:fats": "aceite",
    "en:beverages": "bebida",
    "en:water": "bebida",
    "en:sugary-snacks": "azucar",
    "en:snacks": "otro",
    "en:condiments": "condimento"
}

SEARCH_TERMS = [
    "milk", "cheese", "yogurt", "bread", "pasta", "rice", "tomato", "chicken", 
    "beef", "fish", "apple", "banana", "orange", "chocolate", "biscuit", 
    "juice", "water", "soda", "oil", "sauce", "coffee", "tea", "sugar", "salt", "pepper"
]


# --- Global State ---
AUTH_TOKEN = None

# --- Helper Functions ---

def login(username, password):
    global AUTH_TOKEN
    print(f"Logging in as {username}...")
    url = f"{BACKEND_URL}/auth/login"
    data = {"username": username, "password": password}
    headers = {'Content-Type': 'application/json'}
    
    try:
        json_data = json.dumps(data).encode('utf-8')
        req = urllib.request.Request(url, data=json_data, headers=headers, method="POST")
        with urllib.request.urlopen(req) as response:
            if response.status == 200 or response.status == 201:
                body = json.loads(response.read().decode())
                AUTH_TOKEN = body.get("access_token")
                if AUTH_TOKEN:
                    print("Login successful.")
                    return True
    except Exception as e:
        print(f"Login failed: {e}")
    return False

def request(method, endpoint, data=None):
    url = f"{BACKEND_URL}{endpoint}"
    headers = {'Content-Type': 'application/json'}
    if AUTH_TOKEN:
        headers['Authorization'] = f"Bearer {AUTH_TOKEN}"
    
    try:
        if data:
            json_data = json.dumps(data).encode('utf-8')
            req = urllib.request.Request(url, data=json_data, headers=headers, method=method)
        else:
            req = urllib.request.Request(url, headers=headers, method=method)
            
        with urllib.request.urlopen(req) as response:
            if response.status == 204:
                return None
            response_body = response.read().decode()
            if response_body:
                return json.loads(response_body)
            return None
    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code} on {method} {endpoint}: {e.read().decode()}")
        return None
    except Exception as e:
        print(f"Error on {method} {endpoint}: {e}")
        return None

def delete_all():
    print("Deleting all data...")
    # Order matters for foreign keys
    endpoints = [
        "/albaranes",
        "/movimientos",
        "/inventario",
        "/recepciones",
        "/pedidos",
        "/recetas",
        "/producto-proveedores",
        "/productos",
        "/proveedores",
        "/usuarios"
    ]
    
    for endpoint in endpoints:
        items = request("GET", endpoint)
        if items:
            for item in items:
                # Handle different ID fields
                item_id = item.get('id') or item.get('id_proveedor') or item.get('id_recepcion')
                if item_id:
                    request("DELETE", f"{endpoint}/{item_id}")
    
    # Delete images
    delete_images()
    print("Data and images deleted.")

def delete_images():
    print("Deleting product images...")
    import os
    import glob
    
    # Path relative to this script
    image_dir = os.path.join(os.path.dirname(__file__), "backend/smart-economat-backend/uploads/productos")
    
    if os.path.exists(image_dir):
        files = glob.glob(os.path.join(image_dir, "*"))
        for f in files:
            # Keep .gitkeep, default.jpg and undefined.jpg
            if os.path.isfile(f) and not f.endswith('.gitkeep') and not f.endswith('default.jpg') and not f.endswith('undefined.jpg'):
                try:
                    os.remove(f)
                except Exception as e:
                    print(f"Error deleting {f}: {e}")
    print("Images deleted.")

# --- Seeding Functions ---

def seed_users():
    print("Seeding users...")
    created_users = []
    for user in USERS:
        # Try register first
        res = request("POST", "/auth/register", user)
        if res:
            # Login to get full user object or just use response
            # Assuming register returns user or we can fetch it
            # Actually, let's just fetch all users after seeding
            pass
    
    # Login as root to get token for subsequent requests
    login("root", "123456")

    users = request("GET", "/usuarios")
    return users

def seed_providers():
    print("Seeding providers...")
    created_providers = []
    for prov in PROVIDERS:
        res = request("POST", "/proveedores", prov)
        if res:
            created_providers.append(res)
    return created_providers

def search_off_products(term):
    params = {
        "search_terms": term,
        "search_simple": 1,
        "action": "process",
        "json": 1,
        "page_size": 10 
    }
    query_string = urllib.parse.urlencode(params)
    url = f"{OFF_SEARCH_URL}?{query_string}"
    try:
        with urllib.request.urlopen(url) as response:
            data = json.loads(response.read().decode())
            return data.get("products", [])
    except:
        return []

def map_product(off_product):
    nombre = off_product.get("product_name", "") or off_product.get("product_name_en", "")
    if not nombre: return None
    code = off_product.get("code", "")
    if not code: return None
    image_url = off_product.get("image_url", "")
    marca = off_product.get("brands", "").split(",")[0] if off_product.get("brands") else "Generic"
    descripcion = off_product.get("generic_name", "") or off_product.get("categories", "")
    if len(descripcion) > 200: descripcion = descripcion[:197] + "..."
    
    quantity = off_product.get("quantity", "").lower()
    unidad = "unidad"
    if "kg" in quantity: unidad = "kg"
    elif "ml" in quantity: unidad = "ml"
    elif " l" in quantity or quantity.endswith("l"): unidad = "l"
    elif "g" in quantity and "kg" not in quantity: unidad = "g"
    
    tipo = "otro"
    for tag in off_product.get("categories_tags", []):
        if tag in TYPE_MAPPING:
            tipo = TYPE_MAPPING[tag]
            break
            
    cantidad = None
    # Extract numeric part from quantity string (e.g. "500 g" -> 500)
    import re
    match = re.search(r"(\d+(\.\d+)?)", quantity)
    if match:
        try:
            cantidad = float(match.group(1))
        except:
            pass

    return {
        "nombre": nombre,
        "marca": marca,
        "descripcion": descripcion,
        "unidad": unidad,
        "cantidad": cantidad,
        "imageUrl": image_url,
        "tipo": tipo,
        "codigo": code
    }

def seed_products():
    print("Seeding products from Open Food Facts...")
    created_products = []
    seen_codes = set()
    count = 0
    
    for term in SEARCH_TERMS:
        if count >= 50: break # Limit to 50 for speed
        products = search_off_products(term)
        for p in products:
            if count >= 50: break
            code = p.get("code")
            if code in seen_codes: continue
            
            data = map_product(p)
            if data:
                res = request("POST", "/productos", data)
                if res:
                    created_products.append(res)
                    seen_codes.add(code)
                    count += 1
                    print(f"Inserted {data['nombre']}")
    return created_products

def seed_product_providers(products, providers):
    print("Linking products to providers...")
    created_pps = []
    for prod in products:
        # Link to 1 or 2 random providers
        selected_providers = random.sample(providers, k=random.randint(1, 2))
        for prov in selected_providers:
            data = {
                "productoId": prod["id"],
                "proveedorId": prov["id"], # Note: id property in entity
                "marca": prod["marca"],
                "codigoBarras": prod["codigo"],
                "precioUnitario": round(random.uniform(1.0, 50.0), 2)
            }
            res = request("POST", "/producto-proveedores", data)
            if res:
                created_pps.append(res)
    return created_pps

def seed_orders(users, product_providers):
    print("Seeding orders...")
    created_orders = []
    if not users or not product_providers:
        print("No users or product providers available for orders.")
        return []
        
    # Create 20 orders with different users and dates
    for i in range(20):
        user = random.choice(users)
        
        # Random date between 30 days ago and 7 days in future
        days_offset = random.randint(-30, 7)
        fecha_entrega = (datetime.now() + timedelta(days=days_offset)).isoformat()
        
        items = random.sample(product_providers, k=random.randint(1, 5))
        pedido_productos = []
        total_cost = 0
        
        for item in items:
            qty = random.randint(1, 20)
            price = float(item["precioUnitario"])
            total_cost += qty * price
            pedido_productos.append({
                "productoProveedorId": item["id"],
                "cantidad": qty,
                "precio_unitario": price,
                "observaciones": f"Item {i}-{qty}"
            })
            
        data = {
            "usuarioId": user["id"],
            "fecha_entrega": fecha_entrega,
            "coste_total": round(total_cost, 2),
            "estado": "pendiente", # Initial state, will be updated by receptions
            "pedidoProductos": pedido_productos
        }
        
        res = request("POST", "/pedidos", data)
        if res:
            created_orders.append(res)
            print(f"Created order {res['id']} for {user['nombre']}")
            
    return created_orders

def seed_receptions(orders, users):
    print("Seeding receptions and incidences...")
    created_receptions = []
    if not orders: return []
    
    # Receive 15 of the 20 orders
    orders_to_receive = orders[:15]
    
    for i, order in enumerate(orders_to_receive):
        user = random.choice(users)
        
        # Fetch full order to get PedidoProducto IDs
        order_full = request("GET", f"/pedidos/{order['id']}")
        if not order_full or 'pedidoProductos' not in order_full:
            continue
            
        received_products = []
        has_incidence = False
        
        # Logic for different outcomes:
        # 0: Perfect
        # 1: Missing items (Incidence)
        # 2: Excess items (Incidence)
        outcome = i % 3
        
        for pp in order_full['pedidoProductos']:
            qty_ordered = int(float(pp['cantidad']))
            qty_received = qty_ordered
            
            if outcome == 1: # Missing
                if random.random() > 0.5: # 50% chance to be wrong
                    qty_received = max(0, qty_ordered - random.randint(1, 5))
            elif outcome == 2: # Excess
                if random.random() > 0.5:
                    qty_received = qty_ordered + random.randint(1, 5)
            
            received_products.append({
                "idPedidoProducto": pp['id'],
                "cantidadRecibida": qty_received,
                "observaciones": "Checked by seed script"
            })
            
        data = {
            "idUsuarioReceptor": user["id"],
            "idPedido": order["id"],
            "fechaRecepcion": datetime.now().isoformat(),
            "observaciones": f"Reception for order {order['id']}",
            "productos": received_products
        }
        
        res = request("POST", "/recepciones", data)
        if res:
            created_receptions.append(res)
            status = "Perfect" if outcome == 0 else "Incidence"
            print(f"Created reception {res['id']} ({status})")
            
    return created_receptions

def seed_resolutions(receptions):
    print("Resolving some incidences...")
    # Find receptions that resulted in incidence (we can check the order status or just try to resolve)
    # Actually, let's fetch incidences endpoint
    incidencias = request("GET", "/recepciones/incidencias")
    if not incidencias:
        print("No incidences found to resolve.")
        return

    # Resolve half of them
    to_resolve = incidencias[:len(incidencias)//2]
    
    for inc in to_resolve:
        print(f"Resolving incidence for reception {inc['id']}...")
        
        # Prepare resolution data
        # We need to send ALL products, correcting the quantities to match ordered (or accepting the difference)
        # Let's assume we accept the received quantity as the final one (updating stock) or correct it.
        # The prompt says "some resolved".
        
        productos_res = []
        for prod in inc['productos']: # This is the structure from /recepciones/incidencias
             # prod has: producto (obj), cantidadPedida, cantidadRecibida, diferencia, etc.
             # We need idPedidoProducto.
             # The structure of /recepciones/incidencias might not have idPedidoProducto directly at top level?
             # Let's check incidencias.js... it uses inc.productos.
             # But wait, the resolution endpoint needs idPedidoProducto.
             # The /recepciones/incidencias endpoint returns a custom DTO.
             # Let's fetch the reception details to be sure.
             pass
        
        # Fetch full reception to get proper IDs
        recep_full = request("GET", f"/recepciones/{inc['id']}")
        if not recep_full: continue
        
        resolution_products = []
        for rp in recep_full['recepcionesProducto']:
            # Resolve by setting received = ordered (fixing the issue)
            # OR just confirming the received amount.
            # Let's fix it to match ordered to "close" the incident cleanly.
            qty_ordered = int(float(rp['pedidoProducto']['cantidad']))
            
            resolution_products.append({
                "idPedidoProducto": rp['pedidoProducto']['id'],
                "cantidadRecibida": qty_ordered, # Fix: set to ordered amount
                "observaciones": "Resolved by seed script (corrected)"
            })
            
        data = {
            "productos": resolution_products,
            "observacionesResolucion": "Auto resolved"
        }
        
        request("POST", f"/recepciones/{inc['id']}/resolver-incidencia", data)
        print(f"Resolved incidence {inc['id']}")

def seed_recipes(products):
    print("Seeding recipes...")
    if not products: return
    
    recipes_data = [
        {"nombre": "Ensalada de la Casa", "dificultad": "Fácil", "tiempo": "15 Minutos"},
        {"nombre": "Pollo al Horno con Patatas", "dificultad": "Media", "tiempo": "60 Minutos"},
        {"nombre": "Pasta Carbonara", "dificultad": "Media", "tiempo": "30 Minutos"},
        {"nombre": "Macedonia de Frutas", "dificultad": "Fácil", "tiempo": "20 Minutos"},
        {"nombre": "Estofado de Ternera", "dificultad": "Difícil", "tiempo": "120 Minutos"}
    ]
    
    for r in recipes_data:
        # Pick 3-6 random products
        ingredients_prods = random.sample(products, k=random.randint(3, 6))
        ingredients = []
        for p in ingredients_prods:
            ingredients.append({
                "productoId": p["id"],
                "cantidad": random.randint(1, 500),
                "unidad": p["unidad"]
            })
            
        data = {
            "nombre": r["nombre"],
            "instrucciones": "1. Preparar ingredientes. 2. Cocinar. 3. Servir.",
            "tiempo": r["tiempo"],
            "dificultad": r["dificultad"],
            "ingredientes": ingredients
        }
        
        res = request("POST", "/recetas", data)
        if res:
            print(f"Created recipe {res['nombre']}")

def seed_inventory(receptions):
    print("Seeding inventory...")
    # Fetch all receptions to ensure we get everything
    all_receptions = request("GET", "/recepciones")
    if not all_receptions: return

    for recep in all_receptions:
        for rp in recep.get('recepcionesProducto', []):
            pp = rp.get('pedidoProducto')
            if pp:
                prod_prov = pp.get('productoProveedor')
                prod_prov_id = prod_prov.get('id') if isinstance(prod_prov, dict) else prod_prov
                
                if prod_prov_id:
                    data = {
                        "productoProveedorId": prod_prov_id,
                        "cantidad_actual": rp['cantidadRecibida'],
                        "cantidad_minima": 10,
                        "cantidad_maxima": 100,
                        "ubicacion_almacen": random.choice(["Almacen A", "Almacen B", "Frigorifico"]),
                        "fecha_caducidad": (datetime.now() + timedelta(days=random.randint(10, 365))).isoformat()
                    }
                    request("POST", "/inventario", data)
    print("Inventory seeded.")

def seed_movements_simulation(products):
    print("Simulating extra movements...")
    # Update a few products to generate movements
    if not products: return
    
    for _ in range(5):
        prod = random.choice(products)
        new_name = prod["nombre"] + " (Updated)"
        request("PUT", f"/productos/{prod['id']}", {"nombre": new_name})
        print(f"Updated product {prod['id']}")

def main():
    print("Waiting for backend...")
    time.sleep(2)
    
    # Bootstrap Root
    root_user = {"nombre": "Root User", "username": "root", "email": "root@example.com", "password": "123456", "rol": "admin"}
    
    if not login("root", "123456"):
        print("Root user not found. Attempting to create...")
        request("POST", "/auth/register", root_user)
        if not login("root", "123456"):
            print("Error: Could not login as root. Exiting.")
            return

    delete_all()
    
    users = seed_users()
    if not users: return
        
    # Re-login as admin
    if not login("admin", "123456"): return

    providers = seed_providers()
    products = seed_products()
    
    if not products or not providers: return
        
    product_providers = seed_product_providers(products, providers)
    
    orders = seed_orders(users, product_providers)
    
    receptions = seed_receptions(orders, users)
    
    seed_resolutions(receptions)
    
    seed_inventory(receptions)
    
    seed_recipes(products)
    
    seed_movements_simulation(products)
    
    print("Seeding completed successfully!")

if __name__ == "__main__":
    main()
