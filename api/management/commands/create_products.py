
from django.core.management.base import BaseCommand
from api.models import Product

class Command(BaseCommand):
    help = 'Crea prodotti di esempio nel database'

    def handle(self, *args, **kwargs):
        products = [
            {
                'name': 'Mele Golden',
                'description': 'Mele Golden fresche e croccanti, perfette per uno spuntino sano',
                'price': 2.50,
                'category': 'frutta',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400',
            },
            {
                'name': 'Pomodori San Marzano',
                'description': 'Pomodori San Marzano DOP, ideali per sughi e insalate',
                'price': 3.20,
                'category': 'verdura',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400',
            },
            {
                'name': 'Latte Fresco Intero',
                'description': 'Latte fresco italiano 100% alta qualità',
                'price': 1.80,
                'category': 'latticini',
                'unit': 'lt',
                'image_url': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400',
            },
            {
                'name': 'Petto di Pollo',
                'description': 'Petto di pollo fresco, allevato a terra',
                'price': 9.90,
                'category': 'carne',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400',
            },
            {
                'name': 'Salmone Fresco',
                'description': 'Filetti di salmone norvegese fresco',
                'price': 18.50,
                'category': 'pesce',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=400',
            },
            {
                'name': 'Acqua Minerale',
                'description': 'Acqua minerale naturale in bottiglia da 1.5L',
                'price': 0.50,
                'category': 'bevande',
                'unit': 'pz',
                'image_url': 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400',
            },
            {
                'name': 'Pasta di Gragnano IGP',
                'description': 'Pasta artigianale di Gragnano, trafilata al bronzo',
                'price': 2.80,
                'category': 'pasta',
                'unit': 'pz',
                'image_url': 'https://images.unsplash.com/photo-1551462147-37950d258d04?w=400',
            },
            {
                'name': 'Parmigiano Reggiano DOP',
                'description': 'Parmigiano Reggiano stagionato 24 mesi',
                'price': 22.00,
                'category': 'latticini',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400',
            },
            {
                'name': 'Banane Bio',
                'description': 'Banane biologiche dal commercio equo e solidale',
                'price': 2.20,
                'category': 'frutta',
                'unit': 'kg',
                'image_url': 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400',
            },
            {
                'name': 'Nutella',
                'description': 'Crema spalmabile alla nocciola e cacao 400g',
                'price': 4.50,
                'category': 'dolci',
                'unit': 'pz',
                'image_url': 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=400',
            },
        ]
        
        for product_data in products:
            product, created = Product.objects.get_or_create(
                name=product_data['name'],
                defaults=product_data
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'✓ Creato: {product.name}'))
            else:
                self.stdout.write(self.style.WARNING(f'- Già esistente: {product.name}'))
        
        self.stdout.write(self.style.SUCCESS(f'\n✓ Operazione completata! {Product.objects.count()} prodotti totali.'))