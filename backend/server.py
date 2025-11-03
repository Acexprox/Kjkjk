from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
from typing import List, Optional
from bson import ObjectId
import os
from dotenv import load_dotenv
import base64
import requests
from io import BytesIO

load_dotenv()

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.ecommerce_db

# Models
class Product(BaseModel):
    name_ar: str
    name_en: str
    description_ar: str
    price: float
    original_price: Optional[float] = None
    category: str
    subcategory: str
    brand: str
    rating: float
    reviews_count: int
    stock: int
    images: List[str]  # base64 images
    colors: Optional[List[str]] = []
    sizes: Optional[List[str]] = []
    is_new: bool = False
    is_featured: bool = False

class CartItem(BaseModel):
    product_id: str
    quantity: int
    color: Optional[str] = None
    size: Optional[str] = None

class WishlistItem(BaseModel):
    product_id: str

class Order(BaseModel):
    items: List[CartItem]
    total: float
    shipping_address: dict
    payment_method: str
    status: str = "pending"

# Helper function to convert image URL to base64
def url_to_base64(url: str) -> str:
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            image_data = base64.b64encode(response.content).decode('utf-8')
            # Determine image format
            content_type = response.headers.get('content-type', '')
            if 'jpeg' in content_type or 'jpg' in content_type:
                return f"data:image/jpeg;base64,{image_data}"
            elif 'png' in content_type:
                return f"data:image/png;base64,{image_data}"
            else:
                return f"data:image/jpeg;base64,{image_data}"
    except Exception as e:
        print(f"Error converting image: {e}")
        return ""
    return ""

# Seed products
@app.on_event("startup")
async def seed_database():
    count = await db.products.count_documents({})
    if count == 0:
        print("Seeding database with products...")
        
        # Product images from vision expert
        image_urls = {
            "smartphones": [
                "https://images.unsplash.com/photo-1518117946207-d26b51185902",
                "https://images.unsplash.com/photo-1650580809796-39361e4d77f6",
                "https://images.unsplash.com/photo-1554672408-17407e0322ce",
                "https://images.unsplash.com/photo-1605188378873-3ddf764e6fff",
                "https://images.pexels.com/photos/914912/pexels-photo-914912.jpeg",
            ],
            "laptops": [
                "https://images.unsplash.com/photo-1597673030062-0a0f1a801a31",
                "https://images.unsplash.com/photo-1575909812264-6902b55846ad",
                "https://images.unsplash.com/photo-1502945015378-0e284ca1a5be",
                "https://images.pexels.com/photos/7172774/pexels-photo-7172774.jpeg",
            ],
            "headphones": [
                "https://images.unsplash.com/photo-1491927570842-0261e477d937",
                "https://images.unsplash.com/photo-1580236176063-bea7f16aec30",
                "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b",
                "https://images.pexels.com/photos/14272792/pexels-photo-14272792.jpeg",
            ],
            "smartwatches": [
                "https://images.unsplash.com/photo-1579721840641-7d0e67f1204e",
                "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6",
                "https://images.pexels.com/photos/4482936/pexels-photo-4482936.jpeg",
            ],
            "cameras": [
                "https://images.unsplash.com/photo-1516961642265-531546e84af2",
                "https://images.unsplash.com/photo-1616088886430-ccd86fef0713",
            ],
            "tablets": [
                "https://images.unsplash.com/photo-1464380573004-8ca85a08751a",
                "https://images.unsplash.com/photo-1660100970784-a1cc183a91b7",
            ],
            "fashion": [
                "https://images.unsplash.com/photo-1589270216117-7972b3082c7d",
                "https://images.unsplash.com/photo-1568252748074-f9c8d964e834",
                "https://images.pexels.com/photos/1108193/pexels-photo-1108193.jpeg",
            ],
            "bags": [
                "https://images.unsplash.com/photo-1618274181513-c5b7e595a2e7",
                "https://images.unsplash.com/photo-1603504567672-bc39a18c3371",
            ],
            "shoes": [
                "https://images.unsplash.com/photo-1491553895911-0055eca6402d",
                "https://images.unsplash.com/photo-1596703263926-eb0762ee17e4",
            ],
        }
        
        products = []
        
        # Electronics - Smartphones (12 products)
        smartphone_names = [
            ("آيفون 15 برو ماكس", "iPhone 15 Pro Max", "سامسونج"),
            ("سامسونج جالكسي S24 الترا", "Samsung Galaxy S24 Ultra", "سامسونج"),
            ("شاومي 14 برو", "Xiaomi 14 Pro", "شاومي"),
            ("أوبو فايند X7 برو", "Oppo Find X7 Pro", "أوبو"),
            ("جوجل بكسل 9 برو", "Google Pixel 9 Pro", "جوجل"),
            ("ون بلس 12 برو", "OnePlus 12 Pro", "ون بلس"),
            ("هواوي P60 برو", "Huawei P60 Pro", "هواوي"),
            ("آيفون 14 برو", "iPhone 14 Pro", "أبل"),
            ("سامسونج جالكسي Z فولد 6", "Samsung Galaxy Z Fold 6", "سامسونج"),
            ("ريلمي GT 5 برو", "Realme GT 5 Pro", "ريلمي"),
            ("فيفو X100 برو", "Vivo X100 Pro", "فيفو"),
            ("نوكيا G60", "Nokia G60", "نوكيا"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(smartphone_names):
            img_url = image_urls["smartphones"][i % len(image_urls["smartphones"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "هاتف ذكي متطور بكاميرا عالية الدقة وشاشة AMOLED رائعة، أداء سريع وبطارية تدوم طويلاً",
                "price": 3500.0 + (i * 200),
                "original_price": 4000.0 + (i * 200),
                "category": "إلكترونيات",
                "subcategory": "هواتف ذكية",
                "brand": brand,
                "rating": 4.5 + (i % 5) * 0.1,
                "reviews_count": 150 + (i * 30),
                "stock": 50 - i,
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "ذهبي", "فضي", "أزرق"],
                "sizes": ["128GB", "256GB", "512GB"],
                "is_new": i < 3,
                "is_featured": i % 3 == 0,
            })
        
        # Laptops (10 products)
        laptop_names = [
            ("ماك بوك برو 16 إنش M3", "MacBook Pro 16 M3", "أبل"),
            ("ديل XPS 15", "Dell XPS 15", "ديل"),
            ("إتش بي سبيكتر x360", "HP Spectre x360", "إتش بي"),
            ("لينوفو ثينك باد X1 كاربون", "Lenovo ThinkPad X1 Carbon", "لينوفو"),
            ("أسوس زن بوك برو 15", "Asus ZenBook Pro 15", "أسوس"),
            ("مايكروسوفت سيرفس لابتوب 5", "Microsoft Surface Laptop 5", "مايكروسوفت"),
            ("أيسر سويفت 5", "Acer Swift 5", "أيسر"),
            ("إم إس آي بريستيج 15", "MSI Prestige 15", "إم إس آي"),
            ("هواوي ميت بوك 16", "Huawei MateBook 16", "هواوي"),
            ("سامسونج جالكسي بوك 3 برو", "Samsung Galaxy Book 3 Pro", "سامسونج"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(laptop_names):
            img_url = image_urls["laptops"][i % len(image_urls["laptops"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "لابتوب قوي مثالي للعمل والترفيه، معالج سريع وذاكرة كبيرة وشاشة عالية الدقة",
                "price": 4500.0 + (i * 300),
                "original_price": 5200.0 + (i * 300),
                "category": "إلكترونيات",
                "subcategory": "أجهزة كمبيوتر محمولة",
                "brand": brand,
                "rating": 4.3 + (i % 6) * 0.1,
                "reviews_count": 80 + (i * 15),
                "stock": 30 - i,
                "images": [base64_img] if base64_img else [],
                "colors": ["فضي", "رمادي", "أسود"],
                "sizes": ["8GB RAM", "16GB RAM", "32GB RAM"],
                "is_new": i < 2,
                "is_featured": i % 4 == 0,
            })
        
        # Headphones (10 products)
        headphone_names = [
            ("سوني WH-1000XM5", "Sony WH-1000XM5", "سوني"),
            ("إيربودز برو 2", "AirPods Pro 2", "أبل"),
            ("بوز كوايت كومفورت 45", "Bose QuietComfort 45", "بوز"),
            ("سينهايزر مومنتوم 4", "Sennheiser Momentum 4", "سينهايزر"),
            ("جي بي إل توون 770", "JBL Tune 770", "جي بي إل"),
            ("سامسونج جالكسي بادز 3 برو", "Samsung Galaxy Buds 3 Pro", "سامسونج"),
            ("بيتس ستوديو برو", "Beats Studio Pro", "بيتس"),
            ("أنكر ساوند كور Q30", "Anker Soundcore Q30", "أنكر"),
            ("جابرا إيليت 85h", "Jabra Elite 85h", "جابرا"),
            ("شاومي بادز 5 برو", "Xiaomi Buds 5 Pro", "شاومي"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(headphone_names):
            img_url = image_urls["headphones"][i % len(image_urls["headphones"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "سماعات لاسلكية بتقنية إلغاء الضوضاء النشط، صوت نقي وبطارية تدوم طويلاً",
                "price": 450.0 + (i * 50),
                "original_price": 600.0 + (i * 50),
                "category": "إلكترونيات",
                "subcategory": "سماعات",
                "brand": brand,
                "rating": 4.4 + (i % 5) * 0.1,
                "reviews_count": 200 + (i * 25),
                "stock": 100 - (i * 5),
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "أبيض", "فضي"],
                "sizes": [],
                "is_new": i < 4,
                "is_featured": i % 3 == 0,
            })
        
        # Smartwatches (8 products)
        watch_names = [
            ("آبل ووتش سيريز 10", "Apple Watch Series 10", "أبل"),
            ("سامسونج جالكسي ووتش 7", "Samsung Galaxy Watch 7", "سامسونج"),
            ("فيتبت سينس 2", "Fitbit Sense 2", "فيتبت"),
            ("جارمن فينكس 8", "Garmin Fenix 8", "جارمن"),
            ("هواوي ووتش GT 4", "Huawei Watch GT 4", "هواوي"),
            ("أمازفيت GTR 4", "Amazfit GTR 4", "أمازفيت"),
            ("شاومي ووتش S3", "Xiaomi Watch S3", "شاومي"),
            ("أوبو ووتش 3 برو", "Oppo Watch 3 Pro", "أوبو"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(watch_names):
            img_url = image_urls["smartwatches"][i % len(image_urls["smartwatches"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "ساعة ذكية متطورة لتتبع الصحة واللياقة، شاشة AMOLED ومقاومة للماء",
                "price": 1200.0 + (i * 100),
                "original_price": 1500.0 + (i * 100),
                "category": "إلكترونيات",
                "subcategory": "ساعات ذكية",
                "brand": brand,
                "rating": 4.3 + (i % 6) * 0.1,
                "reviews_count": 120 + (i * 20),
                "stock": 60 - (i * 4),
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "فضي", "ذهبي"],
                "sizes": ["40mm", "44mm"],
                "is_new": i < 2,
                "is_featured": i % 4 == 0,
            })
        
        # Cameras (6 products)
        camera_names = [
            ("كانون EOS R5", "Canon EOS R5", "كانون"),
            ("نيكون Z9", "Nikon Z9", "نيكون"),
            ("سوني ألفا 7 IV", "Sony Alpha 7 IV", "سوني"),
            ("فوجي فيلم X-T5", "Fujifilm X-T5", "فوجي فيلم"),
            ("باناسونيك لوميكس GH6", "Panasonic Lumix GH6", "باناسونيك"),
            ("أوليمبوس OM-1", "Olympus OM-1", "أوليمبوس"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(camera_names):
            img_url = image_urls["cameras"][i % len(image_urls["cameras"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "كاميرا احترافية بدقة عالية، مثالية للتصوير الفوتوغرافي والفيديو",
                "price": 8000.0 + (i * 500),
                "original_price": 9500.0 + (i * 500),
                "category": "إلكترونيات",
                "subcategory": "كاميرات",
                "brand": brand,
                "rating": 4.7 + (i % 3) * 0.1,
                "reviews_count": 60 + (i * 10),
                "stock": 20 - i,
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود"],
                "sizes": ["Body Only", "With 24-70mm Lens"],
                "is_new": i < 2,
                "is_featured": i % 2 == 0,
            })
        
        # Tablets (6 products)
        tablet_names = [
            ("آيباد برو 12.9 إنش M4", "iPad Pro 12.9 M4", "أبل"),
            ("سامسونج جالكسي تاب S9 الترا", "Samsung Galaxy Tab S9 Ultra", "سامسونج"),
            ("مايكروسوفت سيرفس برو 10", "Microsoft Surface Pro 10", "مايكروسوفت"),
            ("هواوي ميت باد برو 13", "Huawei MatePad Pro 13", "هواوي"),
            ("شاومي باد 6 برو", "Xiaomi Pad 6 Pro", "شاومي"),
            ("لينوفو تاب P12", "Lenovo Tab P12", "لينوفو"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(tablet_names):
            img_url = image_urls["tablets"][i % len(image_urls["tablets"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "تابلت قوي بشاشة كبيرة، مثالي للعمل والترفيه ومشاهدة المحتوى",
                "price": 2800.0 + (i * 200),
                "original_price": 3200.0 + (i * 200),
                "category": "إلكترونيات",
                "subcategory": "أجهزة لوحية",
                "brand": brand,
                "rating": 4.5 + (i % 4) * 0.1,
                "reviews_count": 90 + (i * 15),
                "stock": 40 - (i * 3),
                "images": [base64_img] if base64_img else [],
                "colors": ["فضي", "رمادي", "ذهبي"],
                "sizes": ["128GB", "256GB", "512GB", "1TB"],
                "is_new": i < 2,
                "is_featured": i % 3 == 0,
            })
        
        # Fashion - Clothing (15 products)
        clothing_names = [
            ("قميص رجالي أنيق", "Men's Elegant Shirt", "زارا", "ملابس رجالية"),
            ("فستان سهرة فاخر", "Luxury Evening Dress", "شانيل", "ملابس نسائية"),
            ("بدلة رجالية كلاسيكية", "Classic Men's Suit", "أرماني", "ملابس رجالية"),
            ("جاكيت جلد نسائي", "Women's Leather Jacket", "جيفنشي", "ملابس نسائية"),
            ("تي شيرت قطني", "Cotton T-Shirt", "نايكي", "ملابس رياضية"),
            ("فستان صيفي خفيف", "Light Summer Dress", "مانجو", "ملابس نسائية"),
            ("بنطلون جينز رجالي", "Men's Jeans", "ليفايز", "ملابس رجالية"),
            ("بلوزة حريرية أنيقة", "Elegant Silk Blouse", "غوتشي", "ملابس نسائية"),
            ("معطف شتوي طويل", "Long Winter Coat", "بربري", "ملابس شتوية"),
            ("تنورة قصيرة عصرية", "Trendy Mini Skirt", "إتش آند إم", "ملابس نسائية"),
            ("هودي رياضي مريح", "Comfortable Sports Hoodie", "أديداس", "ملابس رياضية"),
            ("فستان سهرة طويل", "Long Evening Gown", "فالنتينو", "ملابس نسائية"),
            ("بنطلون رياضي", "Sports Pants", "بوما", "ملابس رياضية"),
            ("قميص بولو كلاسيكي", "Classic Polo Shirt", "تومي هيلفيغر", "ملابس رجالية"),
            ("كارديجان صوفي دافئ", "Warm Wool Cardigan", "ماسيمو دوتي", "ملابس شتوية"),
        ]
        
        for i, (name_ar, name_en, brand, subcat) in enumerate(clothing_names):
            img_url = image_urls["fashion"][i % len(image_urls["fashion"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "قطعة ملابس عصرية بجودة عالية وتصميم أنيق، مناسبة لجميع المناسبات",
                "price": 250.0 + (i * 30),
                "original_price": 350.0 + (i * 30),
                "category": "أزياء",
                "subcategory": subcat,
                "brand": brand,
                "rating": 4.2 + (i % 7) * 0.1,
                "reviews_count": 180 + (i * 20),
                "stock": 80 - (i * 3),
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "أبيض", "أحمر", "أزرق", "بيج"],
                "sizes": ["S", "M", "L", "XL", "XXL"],
                "is_new": i < 5,
                "is_featured": i % 4 == 0,
            })
        
        # Bags (10 products)
        bag_names = [
            ("حقيبة يد جلدية فاخرة", "Luxury Leather Handbag", "لويس فيتون"),
            ("حقيبة ظهر عصرية", "Trendy Backpack", "مايكل كورس"),
            ("حقيبة كروس صغيرة", "Small Crossbody Bag", "كوتش"),
            ("حقيبة سفر كبيرة", "Large Travel Bag", "سامسونايت"),
            ("حقيبة كلاتش أنيقة", "Elegant Clutch", "برادا"),
            ("حقيبة رياضية", "Sports Bag", "نايكي"),
            ("حقيبة كتف واسعة", "Wide Shoulder Bag", "غوتشي"),
            ("محفظة جلدية", "Leather Wallet", "ديور"),
            ("حقيبة لابتوب", "Laptop Bag", "هيرشل"),
            ("حقيبة شاطئ", "Beach Bag", "زارا"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(bag_names):
            img_url = image_urls["bags"][i % len(image_urls["bags"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "حقيبة أنيقة بجودة ممتازة وتصميم عصري، عملية ومناسبة لجميع الأوقات",
                "price": 450.0 + (i * 100),
                "original_price": 600.0 + (i * 100),
                "category": "أزياء",
                "subcategory": "حقائب",
                "brand": brand,
                "rating": 4.4 + (i % 5) * 0.1,
                "reviews_count": 140 + (i * 18),
                "stock": 50 - (i * 3),
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "بني", "بيج", "أحمر"],
                "sizes": [],
                "is_new": i < 3,
                "is_featured": i % 3 == 0,
            })
        
        # Shoes (10 products)
        shoe_names = [
            ("حذاء رياضي للجري", "Running Sports Shoes", "نايكي"),
            ("حذاء كاجوال رجالي", "Men's Casual Shoes", "أديداس"),
            ("حذاء نسائي بكعب عالي", "Women's High Heels", "جيمي تشو"),
            ("صندل صيفي مريح", "Comfortable Summer Sandals", "كلاركس"),
            ("حذاء جلدي رسمي", "Formal Leather Shoes", "كلارك"),
            ("حذاء رياضي للمشي", "Walking Sports Shoes", "نيو بالانس"),
            ("حذاء سنيكرز عصري", "Trendy Sneakers", "كونفرس"),
            ("بوت شتوي دافئ", "Warm Winter Boots", "تيمبرلاند"),
            ("حذاء باليه مسطح", "Flat Ballet Shoes", "توري بورش"),
            ("حذاء رياضي للتنس", "Tennis Sports Shoes", "ريبوك"),
        ]
        
        for i, (name_ar, name_en, brand) in enumerate(shoe_names):
            img_url = image_urls["shoes"][i % len(image_urls["shoes"])]
            base64_img = url_to_base64(img_url)
            products.append({
                "name_ar": name_ar,
                "name_en": name_en,
                "description_ar": "حذاء مريح وعصري بجودة عالية، مناسب للاستخدام اليومي",
                "price": 280.0 + (i * 40),
                "original_price": 380.0 + (i * 40),
                "category": "أزياء",
                "subcategory": "أحذية",
                "brand": brand,
                "rating": 4.3 + (i % 6) * 0.1,
                "reviews_count": 160 + (i * 22),
                "stock": 70 - (i * 4),
                "images": [base64_img] if base64_img else [],
                "colors": ["أسود", "أبيض", "رمادي", "أزرق"],
                "sizes": ["36", "37", "38", "39", "40", "41", "42", "43", "44"],
                "is_new": i < 3,
                "is_featured": i % 4 == 0,
            })
        
        # Insert all products
        if products:
            await db.products.insert_many(products)
            print(f"Seeded {len(products)} products successfully!")

# API Endpoints
@app.get("/api/health")
async def health():
    return {"status": "healthy"}

@app.get("/api/products")
async def get_products(
    category: Optional[str] = None,
    subcategory: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    brand: Optional[str] = None,
    sort_by: Optional[str] = "featured",
    limit: int = 20,
    skip: int = 0
):
    query = {}
    
    if category:
        query["category"] = category
    if subcategory:
        query["subcategory"] = subcategory
    if search:
        query["$or"] = [
            {"name_ar": {"$regex": search, "$options": "i"}},
            {"name_en": {"$regex": search, "$options": "i"}},
            {"description_ar": {"$regex": search, "$options": "i"}}
        ]
    if brand:
        query["brand"] = brand
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        if "price" in query:
            query["price"]["$lte"] = max_price
        else:
            query["price"] = {"$lte": max_price}
    
    # Sorting
    sort = []
    if sort_by == "featured":
        sort = [("is_featured", -1), ("rating", -1)]
    elif sort_by == "price_low":
        sort = [("price", 1)]
    elif sort_by == "price_high":
        sort = [("price", -1)]
    elif sort_by == "rating":
        sort = [("rating", -1)]
    elif sort_by == "new":
        sort = [("is_new", -1)]
    
    products = await db.products.find(query).sort(sort).skip(skip).limit(limit).to_list(length=limit)
    total = await db.products.count_documents(query)
    
    for product in products:
        product["_id"] = str(product["_id"])
    
    return {
        "products": products,
        "total": total,
        "has_more": (skip + limit) < total
    }

@app.get("/api/products/{product_id}")
async def get_product(product_id: str):
    try:
        product = await db.products.find_one({"_id": ObjectId(product_id)})
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        product["_id"] = str(product["_id"])
        return product
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/categories")
async def get_categories():
    categories = await db.products.distinct("category")
    result = []
    for cat in categories:
        subcats = await db.products.distinct("subcategory", {"category": cat})
        result.append({
            "name": cat,
            "subcategories": subcats
        })
    return result

@app.get("/api/brands")
async def get_brands():
    brands = await db.products.distinct("brand")
    return brands

@app.post("/api/cart")
async def add_to_cart(item: CartItem):
    # For guest checkout, we'll just return success
    # In a real app, you'd store this in a session or database
    return {"success": True, "message": "تمت إضافة المنتج إلى السلة"}

@app.post("/api/wishlist")
async def add_to_wishlist(item: WishlistItem):
    return {"success": True, "message": "تمت إضافة المنتج إلى المفضلة"}

@app.post("/api/orders")
async def create_order(order: Order):
    order_dict = order.dict()
    result = await db.orders.insert_one(order_dict)
    return {
        "success": True,
        "order_id": str(result.inserted_id),
        "message": "تم تأكيد طلبك بنجاح"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)