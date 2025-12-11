import json
import urllib.request
import urllib.parse
import urllib.error
import time
import random

BACKEND_URL = "http://localhost:3000"
OFF_SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl"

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
    "snack", "dessert", "candy", "cookie", "cake", "pie", "tart", "brownie", 
    "muffin", "donut", "croissant", "bagel", "toast", "sandwich", "burger", 
    "pizza", "pasta", "salad", "soup", "stew", "curry", "sushi", "sashimi"
]

AUTH_TOKEN = None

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

def search_off_products(term):
    params = {
        "search_terms": term,
        "search_simple": 1,
        "action": "process",
        "json": 1,
        "page_size": 20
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

def main():
    print("Starting insertion of 10 products...")
    
    # Try login as admin or root
    if not login("admin", "123456"):
        if not login("root", "123456"):
            print("Could not login. Exiting.")
            return

    inserted_count = 0
    seen_codes = set()
    
    # First, get existing products to avoid duplicates if possible (optional, but good practice)
    # For simplicity, we'll just rely on the backend or probability.
    
    random.shuffle(SEARCH_TERMS)
    
    for term in SEARCH_TERMS:
        if inserted_count >= 10:
            break
            
        print(f"Searching for '{term}'...")
        products = search_off_products(term)
        
        for p in products:
            if inserted_count >= 10:
                break
                
            code = p.get("code")
            if code in seen_codes: continue
            
            data = map_product(p)
            if data:
                # Check if product already exists by code (optional, but let's just try insert)
                # The backend might not enforce unique code, but let's try.
                
                res = request("POST", "/productos", data)
                if res:
                    print(f"Inserted [{inserted_count+1}/10]: {data['nombre']}")
                    inserted_count += 1
                    seen_codes.add(code)
                else:
                    # Maybe duplicate or error
                    pass
                    
    print(f"Finished. Inserted {inserted_count} products.")

if __name__ == "__main__":
    main()
