from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Product, Order, OrderItem
from .serializers import ProductSerializer, OrderSerializer, OrderItemSerializer

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(in_stock=True)
    serializer_class = ProductSerializer


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    
    @action(detail=True, methods=['post'])
    def add_item(self, request, pk=None):
        order = self.get_object()
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)
        
        try:
            product = Product.objects.get(id=product_id)
            
            # Verifica se il prodotto è già nel carrello
            order_item, created = OrderItem.objects.get_or_create(
                order=order,
                product=product,
                defaults={'quantity': quantity, 'price': product.price}
            )
            
            if not created:
                order_item.quantity += float(quantity)
                order_item.save()
            
            return Response(OrderSerializer(order).data)
        except Product.DoesNotExist:
            return Response({'error': 'Prodotto non trovato'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def remove_item(self, request, pk=None):
        order = self.get_object()
        item_id = request.data.get('item_id')
        
        try:
            item = OrderItem.objects.get(id=item_id, order=order)
            item.delete()
            order.calculate_total()
            return Response(OrderSerializer(order).data)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Prodotto non trovato nel carrello'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def update_quantity(self, request, pk=None):
        order = self.get_object()
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity')
        
        try:
            item = OrderItem.objects.get(id=item_id, order=order)
            if float(quantity) <= 0:
                item.delete()
            else:
                item.quantity = quantity
                item.save()
            order.calculate_total()
            return Response(OrderSerializer(order).data)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Prodotto non trovato'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def checkout(self, request, pk=None):
        order = self.get_object()
        
        # Aggiorna i dati del cliente
        order.customer_name = request.data.get('customer_name', order.customer_name)
        order.customer_email = request.data.get('customer_email', order.customer_email)
        order.customer_phone = request.data.get('customer_phone', order.customer_phone)
        order.delivery_address = request.data.get('delivery_address', order.delivery_address)
        order.delivery_notes = request.data.get('delivery_notes', order.delivery_notes)
        order.status = 'confirmed'
        order.save()
        
        return Response({
            'message': 'Ordine confermato! Riceverai una email di conferma.',
            'order': OrderSerializer(order).data
        })