from django.db import models

class Product(models.Model):
    CATEGORY_CHOICES = [
        ('frutta', 'Frutta'),
        ('verdura', 'Verdura'),
        ('latticini', 'Latticini'),
        ('carne', 'Carne'),
        ('pesce', 'Pesce'),
        ('bevande', 'Bevande'),
        ('pasta', 'Pasta e Riso'),
        ('dolci', 'Dolci'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    unit = models.CharField(max_length=20, default='kg')  # kg, pz, lt
    image_url = models.URLField(blank=True)
    in_stock = models.BooleanField(default=True)
    
    def __str__(self):
        return f"{self.name} - €{self.price}/{self.unit}"


class Order(models.Model):
    STATUS_CHOICES = [
        ('cart', 'Carrello'),
        ('pending', 'In Attesa'),
        ('confirmed', 'Confermato'),
        ('delivering', 'In Consegna'),
        ('delivered', 'Consegnato'),
        ('cancelled', 'Annullato'),
    ]
    
    customer_name = models.CharField(max_length=200)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20)
    delivery_address = models.TextField()
    delivery_notes = models.TextField(blank=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='cart')
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def calculate_total(self):
        total = sum(item.subtotal for item in self.items.all())
        self.total = total
        self.save()
        return total
    
    def __str__(self):
        return f"Ordine #{self.id} - {self.customer_name} - €{self.total}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # Prezzo al momento dell'ordine
    
    @property
    def subtotal(self):
        return self.quantity * self.price
    
    def save(self, *args, **kwargs):
        if not self.price:
            self.price = self.product.price
        super().save(*args, **kwargs)
        self.order.calculate_total()
    
    def __str__(self):
        return f"{self.product.name} x {self.quantity}"